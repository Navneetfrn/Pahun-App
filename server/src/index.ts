/**
 * Pahun API starter.
 *
 * Money flow (Razorpay Route, held payments):
 *   POST /orders                     -> Razorpay order with a held transfer to the artisan's linked account
 *   (app runs Razorpay Checkout)
 *   POST /payments/verify            -> checks the checkout signature, marks the order paid
 *   POST /webhooks/razorpay          -> source of truth for payment.captured / refunds
 *   POST /artisan/orders/:id/packed  -> artisan packed it
 *   POST /artisan/orders/:id/ship    -> Shiprocket order + AWB + pickup
 *   POST /webhooks/shiprocket        -> courier status; DELIVERED starts the auto-release clock
 *   POST /orders/:id/confirm-delivery-> patron confirms; the held transfer is released to the artisan
 */
import express, { type Request, type Response } from 'express';
import { requireUser, sendOtp, sign, userOf } from './auth.js';
import { db, nextOrderId, uid, type Order, type Role } from './db.js';
import { env } from './env.js';
import { createHeldOrder, paymentTransfers, releaseTransfer, verifyCheckoutSignature, verifyWebhook } from './razorpay.js';
import { shipOrder, trackAwb } from './shiprocket.js';
import { sendPush } from './push.js';

const app = express();

// Webhooks need the raw body for signature checks, so they are mounted before express.json().
app.post('/webhooks/razorpay', express.raw({ type: 'application/json' }), (req, res) => {
  if (!verifyWebhook(req.body as Buffer, req.header('x-razorpay-signature') ?? '')) return res.status(400).end();
  const evt = JSON.parse((req.body as Buffer).toString('utf8'));
  if (evt.event === 'payment.captured') {
    const p = evt.payload.payment.entity;
    const order = [...db.orders.values()].find((o) => o.razorpayOrderId === p.order_id);
    if (order && order.status === 'created') {
      order.status = 'paid';
      order.razorpayPaymentId = p.id;
    }
  }
  res.json({ ok: true });
});

app.use(express.json({ limit: '1mb' }));

const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response) =>
  fn(req, res).catch((e: Error) => {
    console.error(e);
    res.status(500).json({ error: e.message });
  });

app.get('/health', (_req, res) => res.json({ ok: true }));

/* ---------- auth ---------- */
app.post('/auth/otp/request', wrap(async (req, res) => {
  const phone = String(req.body.phone ?? '').replace(/\D/g, '');
  if (phone.length !== 10) return res.status(400).json({ error: 'Enter a 10-digit mobile number' });
  const code = String(Math.floor(1000 + Math.random() * 9000));
  db.otps.set(phone, { code, expires: Date.now() + 5 * 60_000 });
  await sendOtp(phone, code);
  res.json({ ok: true });
}));

app.post('/auth/otp/verify', wrap(async (req, res) => {
  const phone = String(req.body.phone ?? '');
  const role: Role = req.body.role === 'artisan' ? 'artisan' : 'patron';
  const o = db.otps.get(phone);
  if (!o || o.expires < Date.now() || o.code !== String(req.body.code)) return res.status(400).json({ error: 'That code is wrong or expired' });
  db.otps.delete(phone);
  let u = [...db.users.values()].find((x) => x.phone === phone && !x.deletedAt);
  if (!u) {
    u = { id: uid(), phone, role, name: role === 'artisan' ? 'New artisan' : 'New patron' };
    db.users.set(u.id, u);
    // Artisans get a shop record straight away; it can sell once verified and a Razorpay linked account exists.
    if (role === 'artisan') db.artisans.set(u.id, { id: u.id, userId: u.id, name: u.name, razorpayAccountId: '', pickupLocation: '', verified: false });
  }
  res.json({ token: sign(u), role: u.role, name: u.name });
}));

app.delete('/me', requireUser, wrap(async (req, res) => {
  const u = userOf(req);
  u.deletedAt = Date.now(); // a scheduled job purges personal data after open orders settle
  res.json({ ok: true });
}));

/* ---------- follows & push ---------- */
app.post('/me/push-token', requireUser, (req, res) => {
  const u = userOf(req);
  const token = String(req.body.token ?? '');
  if (!/^Expo(nent)?PushToken\[.+\]$/.test(token)) return res.status(400).json({ error: 'Invalid push token' });
  if (!db.pushTokens.has(u.id)) db.pushTokens.set(u.id, new Set());
  db.pushTokens.get(u.id)!.add(token);
  res.json({ ok: true });
});

app.post('/artisans/:id/follow', requireUser, (req, res) => {
  const id = String(req.params.id);
  if (!db.artisans.has(id)) return res.status(404).json({ error: 'Artisan not found' });
  if (!db.follows.has(id)) db.follows.set(id, new Set());
  db.follows.get(id)!.add(userOf(req).id);
  res.json({ ok: true, followers: db.follows.get(id)!.size });
});

app.delete('/artisans/:id/follow', requireUser, (req, res) => {
  db.follows.get(String(req.params.id))?.delete(userOf(req).id);
  res.json({ ok: true });
});

app.get('/me/following', requireUser, (req, res) => {
  const uid = userOf(req).id;
  res.json({ artisans: [...db.follows.entries()].filter(([, s]) => s.has(uid)).map(([id]) => id) });
});

app.get('/artisan/followers', requireUser, (req, res) => {
  const artisan = [...db.artisans.values()].find((a) => a.userId === userOf(req).id);
  if (!artisan) return res.status(403).json({ error: 'Not an artisan account' });
  const ids = [...(db.follows.get(artisan.id) ?? [])];
  res.json({ count: ids.length, followers: ids.map((id) => ({ id, name: db.users.get(id)?.name })) });
});

/** Artisan -> push to all followers. Rate-limited to one update per artisan per 12 hours. */
const lastSent = new Map<string, number>();
app.post('/artisan/notify-followers', requireUser, wrap(async (req, res) => {
  const artisan = [...db.artisans.values()].find((a) => a.userId === userOf(req).id);
  if (!artisan) return res.status(403).json({ error: 'Not an artisan account' });
  if (Date.now() - (lastSent.get(artisan.id) ?? 0) < 12 * 3600_000) return res.status(429).json({ error: 'One update every 12 hours' });
  const title = String(req.body.title ?? artisan.name).slice(0, 60);
  const body = String(req.body.body ?? '').slice(0, 140);
  if (!body) return res.status(400).json({ error: 'Write a short update' });
  const url = req.body.askToShare ? `/share/${artisan.id}` : req.body.productId ? `/product/${req.body.productId}` : `/artisan/${artisan.id}`;
  const tokens = [...(db.follows.get(artisan.id) ?? [])].flatMap((uid) => [...(db.pushTokens.get(uid) ?? [])]);
  const sent = await sendPush(tokens.map((to) => ({ to, title, body, data: { url }, channelId: 'updates' })));
  lastSent.set(artisan.id, Date.now());
  res.json({ sent });
}));

/* ---------- orders & payments ---------- */
app.post('/orders', requireUser, wrap(async (req, res) => {
  const items: string[] = Array.isArray(req.body.items) ? req.body.items : [];
  const products = items.map((id) => db.products.get(id));
  if (!items.length || products.some((p) => !p)) return res.status(400).json({ error: 'Unknown product' });

  // One held transfer per artisan in the cart.
  const byArtisan = new Map<string, number>();
  for (const p of products) byArtisan.set(p!.artisanId, (byArtisan.get(p!.artisanId) ?? 0) + p!.inr * 100);
  const amountPaise = [...byArtisan.values()].reduce((a, b) => a + b, 0);
  const id = nextOrderId();
  const transfers = [...byArtisan.entries()].map(([artisanId, paise]) => ({
    account: db.artisans.get(artisanId)!.razorpayAccountId,
    amountPaise: Math.round(paise * env.artisanShare),
    notes: { pahun_order: id, artisan: artisanId },
  }));
  const rz = await createHeldOrder({ amountPaise, receipt: id, transfers });
  const order: Order = {
    id, patronId: userOf(req).id, items, amountPaise, artisanPaise: transfers.reduce((n, t) => n + t.amountPaise, 0),
    gift: req.body.gift ?? null, status: 'created', razorpayOrderId: rz.id, address: req.body.address,
  };
  db.orders.set(id, order);
  res.json({ orderId: rz.id, pahunOrderId: id, amount: rz.amount, currency: rz.currency, keyId: env.razorpay.keyId });
}));

app.post('/payments/verify', requireUser, wrap(async (req, res) => {
  const o = db.orders.get(req.body.pahunOrderId);
  if (!o || o.patronId !== userOf(req).id) return res.status(404).json({ error: 'Order not found' });
  if (o.razorpayOrderId !== req.body.razorpay_order_id || !verifyCheckoutSignature(req.body.razorpay_order_id, req.body.razorpay_payment_id, req.body.razorpay_signature)) {
    return res.status(400).json({ error: 'Payment could not be verified' });
  }
  o.status = 'paid';
  o.razorpayPaymentId = req.body.razorpay_payment_id;
  res.json({ ok: true });
}));

async function release(o: Order) {
  if (!o.razorpayPaymentId) throw new Error('Order has no payment');
  const { items } = await paymentTransfers(o.razorpayPaymentId);
  for (const t of items.filter((x) => x.on_hold)) await releaseTransfer(t.id);
  o.status = 'released';
}

app.post('/orders/:id/confirm-delivery', requireUser, wrap(async (req, res) => {
  const o = db.orders.get(String(req.params.id));
  if (!o || o.patronId !== userOf(req).id) return res.status(404).json({ error: 'Order not found' });
  if (!['shipped', 'delivered'].includes(o.status)) return res.status(409).json({ error: 'Order has not shipped yet' });
  await release(o);
  res.json({ released: true });
}));

/* ---------- artisan fulfilment & shipping ---------- */
app.post('/artisan/orders/:id/packed', requireUser, wrap(async (req, res) => {
  const o = db.orders.get(String(req.params.id));
  if (!o || o.status !== 'paid') return res.status(409).json({ error: 'Order is not ready to pack' });
  o.status = 'packed';
  res.json({ ok: true });
}));

app.post('/artisan/orders/:id/ship', requireUser, wrap(async (req, res) => {
  const o = db.orders.get(String(req.params.id));
  if (!o || !['paid', 'packed'].includes(o.status)) return res.status(409).json({ error: 'Order is not ready to ship' });
  if (!o.address) return res.status(400).json({ error: 'Order has no delivery address' });
  const products = o.items.map((i) => db.products.get(i)!);
  const artisan = db.artisans.get(products[0].artisanId)!;
  const r = await shipOrder(o, products, artisan.pickupLocation, o.address, req.body.courierId);
  Object.assign(o, { status: 'shipped', shipmentId: r.shipmentId, awb: r.awb });
  res.json({ awb: r.awb, courier: r.courier });
}));

app.get('/shipments/:awb/track', requireUser, wrap(async (req, res) => {
  const t = await trackAwb(String(req.params.awb));
  const acts = t.tracking_data.shipment_track_activities ?? [];
  res.json({ status: acts[0]?.activity ?? 'Booked', events: acts.map((a) => ({ at: a.date, status: a.activity, location: a.location })) });
}));

// Configure in Shiprocket: Settings > API > Webhooks, with the token in the x-api-key header.
app.post('/webhooks/shiprocket', (req, res) => {
  if (req.header('x-api-key') !== env.shiprocket.webhookToken) return res.status(401).end();
  const { awb, current_status } = req.body ?? {};
  const o = [...db.orders.values()].find((x) => x.awb === String(awb));
  if (o && String(current_status).toUpperCase() === 'DELIVERED' && o.status === 'shipped') {
    o.status = 'delivered';
    o.deliveredAt = Date.now();
  }
  res.json({ ok: true });
});

/** Auto-release: if the patron doesn't confirm, release N days after courier delivery. Run as a cron in production. */
setInterval(() => {
  const cutoff = Date.now() - env.autoReleaseDays * 86_400_000;
  for (const o of db.orders.values()) {
    if (o.status === 'delivered' && (o.deliveredAt ?? Infinity) < cutoff) release(o).catch((e) => console.error('auto-release', o.id, e));
  }
}, 3_600_000).unref();

app.listen(env.port, () => console.log(`Pahun API on :${env.port}`));
