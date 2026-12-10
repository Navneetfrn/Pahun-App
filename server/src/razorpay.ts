/**
 * Minimal Razorpay REST client for Route (marketplace split + hold).
 * Docs: https://razorpay.com/docs/api/payments/route/
 *  - Create order with transfers:      POST  /v1/orders  { transfers: [{ account, amount, currency, on_hold }] }
 *  - Transfers created for a payment:  GET   /v1/payments/:id/transfers
 *  - Release a held transfer:          PATCH /v1/transfers/:id  { on_hold: false }
 *  - Refund (patron dispute):          POST  /v1/payments/:id/refund  { reverse_all: 1 }
 */
import crypto from 'node:crypto';
import { env } from './env.js';

const BASE = 'https://api.razorpay.com/v1';

async function rzp<T>(method: string, path: string, body?: unknown): Promise<T> {
  const auth = Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64');
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T & { error?: { description?: string } };
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${data.error?.description ?? 'request failed'}`);
  return data;
}

export function createHeldOrder(opts: { amountPaise: number; receipt: string; transfers: { account: string; amountPaise: number; notes: Record<string, string> }[] }) {
  return rzp<{ id: string; amount: number; currency: 'INR' }>('POST', '/orders', {
    amount: opts.amountPaise,
    currency: 'INR',
    receipt: opts.receipt,
    transfers: opts.transfers.map((t) => ({
      account: t.account,
      amount: t.amountPaise,
      currency: 'INR',
      notes: t.notes,
      linked_account_notes: Object.keys(t.notes),
      on_hold: true, // escrow: held until the patron confirms delivery (or auto-release)
    })),
  });
}

export function paymentTransfers(paymentId: string) {
  return rzp<{ items: { id: string; recipient: string; amount: number; on_hold: boolean }[] }>('GET', `/payments/${paymentId}/transfers`);
}

export function releaseTransfer(transferId: string) {
  return rzp<{ id: string; on_hold: boolean }>('PATCH', `/transfers/${transferId}`, { on_hold: false });
}

export function refundPayment(paymentId: string) {
  return rzp<{ id: string }>('POST', `/payments/${paymentId}/refund`, { reverse_all: 1 });
}

/** Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac('sha256', env.razorpay.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret) in X-Razorpay-Signature. */
export function verifyWebhook(rawBody: Buffer, signature: string) {
  const expected = crypto.createHmac('sha256', env.razorpay.webhookSecret).update(rawBody).digest('hex');
  return safeEqual(expected, signature);
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b ?? '');
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
