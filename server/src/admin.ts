/**
 * Admin API: the craft catalogue editor, the review queue for artisan uploads, and AI helpers.
 * Mounted at /admin/api. The admin panel itself (admin/ at the repo root) is served at /admin.
 *
 * Staff sign in with an email and password listed in ADMIN_ACCOUNTS. Every change records
 * who made it.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { cleanSubmission, draftCraft } from './ai.js';
import { requireUser, userOf } from './auth.js';
import { CONTENT_DIR, DATA_DIR, getCraft, getSubmission, listCrafts, listSubmissions, putSubmission, safeId, saveCraft, savePhoto, setVisibility, type Submission } from './catalogue.js';
import { db, uid } from './db.js';
import { env } from './env.js';
import { sendPush } from './push.js';

const uploads = path.join(DATA_DIR, 'uploads');
const works = path.join(CONTENT_DIR, 'works');
for (const d of [uploads, works]) fs.mkdirSync(d, { recursive: true });

/** ADMIN_ACCOUNTS="Navneet <navneet@pahun.in>:long-password, Asha <asha@pahun.in>:another-password" */
const accounts = (process.env.ADMIN_ACCOUNTS ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => {
    const i = s.lastIndexOf(':');
    const who = s.slice(0, i).trim();
    const m = /^(.*)<(.+)>$/.exec(who);
    return { name: (m?.[1] ?? who.split('@')[0]).trim(), email: (m?.[2] ?? who).trim().toLowerCase(), password: s.slice(i + 1) };
  });

const same = (a: string, b: string) => {
  const x = crypto.createHash('sha256').update(a).digest();
  const y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
};

type Admin = { email: string; name: string };
const adminOf = (req: Request) => (req as unknown as { admin: Admin }).admin;
const token = (a: Admin) => jwt.sign({ sub: a.email, name: a.name, role: 'admin' }, env.jwtSecret, { expiresIn: '12h' });
const verify = (t: string): Admin | null => {
  try {
    const p = jwt.verify(t, env.jwtSecret) as { sub: string; name: string; role: string };
    return p.role === 'admin' && accounts.some((a) => a.email === p.sub) ? { email: p.sub, name: p.name } : null;
  } catch {
    return null;
  }
};
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const a = verify((req.header('authorization') ?? '').replace(/^Bearer /, ''));
  if (!a) return res.status(401).json({ error: 'Please sign in again' });
  (req as unknown as { admin: Admin }).admin = a;
  next();
}

const wrap = (fn: (req: Request, res: Response) => Promise<unknown> | unknown) => (req: Request, res: Response) =>
  Promise.resolve()
    .then(() => fn(req, res))
    .catch((e: Error) => {
      console.error(e);
      res.status(400).json({ error: e.message });
    });

export const admin = express.Router();

// The admin panel may be hosted on the website (pahun.in/admin) while the API is elsewhere.
admin.use((req, res, next) => {
  const origin = req.header('origin');
  const allowed = (process.env.ADMIN_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Vary', 'Origin');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});
admin.use(express.json({ limit: '30mb' }));

admin.post('/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const a = accounts.find((x) => x.email === email);
  if (!a || !same(a.password, String(req.body?.password ?? ''))) return res.status(401).json({ error: 'Email or password is wrong' });
  res.json({ token: token(a), name: a.name, ai: !!process.env.ANTHROPIC_API_KEY });
});
admin.get('/me', requireAdmin, (req, res) => res.json({ ...adminOf(req), ai: !!process.env.ANTHROPIC_API_KEY }));

/* ---------- crafts ---------- */
admin.get('/crafts', requireAdmin, (_req, res) => res.json({ crafts: listCrafts() }));
admin.get('/crafts/:id', requireAdmin, (req, res) => {
  const c = getCraft(String(req.params.id));
  return c ? res.json(c) : res.status(404).json({ error: 'Not found' });
});
admin.put('/crafts/:id', requireAdmin, wrap((req, res) => {
  const input = { ...req.body.craft, id: req.params.id === 'new' ? undefined : req.params.id };
  if (req.body.isNew && getCraft(safeId(input.id || input.name || ''))) throw new Error('A craft with this name is already in the catalogue. Search for it and edit that one.');
  const c = saveCraft(input, adminOf(req).name, !!req.body.publish);
  res.json(c);
}));
admin.post('/crafts/:id/visibility', requireAdmin, wrap((req, res) => {
  const v = req.body.visibility;
  if (!['draft', 'published', 'hidden'].includes(v)) throw new Error('Unknown visibility');
  res.json(setVisibility(String(req.params.id), v, adminOf(req).name));
}));
admin.post('/photos', requireAdmin, wrap((req, res) => {
  res.json({ src: savePhoto(String(req.body.dataUrl ?? ''), String(req.body.name ?? 'photo')) });
}));

/* ---------- AI ---------- */
admin.post('/ai/draft-craft', requireAdmin, wrap(async (req, res) => {
  res.json(await draftCraft({ name: String(req.body.name ?? ''), state: req.body.state, notes: req.body.notes }));
}));
admin.post('/ai/clean-submission', requireAdmin, wrap(async (req, res) => {
  const s = getSubmission(String(req.body.id ?? ''));
  if (!s) throw new Error('Submission not found');
  const first = s.original.photos[0];
  const photo = first ? `data:image/jpeg;base64,${fs.readFileSync(path.join(uploads, path.basename(first))).toString('base64')}` : undefined;
  res.json(await cleanSubmission({ title: s.original.title, story: s.original.story, craft: s.craft, artisan: s.artisanName, price: s.original.price, photo }));
}));

/* ---------- review queue ---------- */
const photoUrl = (p: string, t: string) => (p.startsWith('works/') ? `/content/${p}` : `/admin/api/uploads/${encodeURIComponent(path.basename(p))}?t=${encodeURIComponent(t)}`);
const withUrls = (s: Submission, t: string) => ({
  ...s,
  urls: { original: s.original.photos.map((p) => photoUrl(p, t)), clean: s.clean.photos.map((p) => photoUrl(p, t)) },
});

admin.get('/submissions', requireAdmin, (req, res) => {
  const t = (req.header('authorization') ?? '').replace(/^Bearer /, '');
  res.json({ submissions: listSubmissions().map((s) => withUrls(s, t)) });
});
// Private originals. <img> can't send a header, so the admin token comes in the query.
admin.get('/uploads/:file', (req, res) => {
  if (!verify(String(req.query.t ?? ''))) return res.status(401).end();
  res.sendFile(path.join(uploads, path.basename(String(req.params.file))));
});

const sub = (id: unknown) => {
  const s = getSubmission(String(id));
  if (!s) throw new Error('Submission not found');
  return s;
};

admin.put('/submissions/:id', requireAdmin, wrap((req, res) => {
  const s = sub(req.params.id);
  const c = req.body.clean ?? {};
  // Cleaned photos arrive as data URLs (edited in the browser) or as paths already saved.
  const photos = (Array.isArray(c.photos) ? c.photos : []).slice(0, 10).map((p: string) => {
    if (String(p).startsWith('data:')) return saveWork(p, s);
    return String(p);
  });
  s.clean = {
    title: String(c.title ?? '').slice(0, 80),
    story: String(c.story ?? '').slice(0, 2000),
    price: Number(c.price) || undefined,
    mode: c.mode ? String(c.mode) : undefined,
    category: c.category ? String(c.category) : undefined,
    photos: photos.filter((p: string) => s.original.photos.includes(p) || p.startsWith('works/')),
  };
  putSubmission(s);
  const t = (req.header('authorization') ?? '').replace(/^Bearer /, '');
  res.json(withUrls(s, t));
}));

function saveWork(dataUrl: string, s: Submission) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new Error('Send a JPEG, PNG or WebP image');
  const file = `${safeId(s.artisanId)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
  fs.writeFileSync(path.join(works, file), Buffer.from(m[2], 'base64'));
  return `works/${file}`;
}

async function tellArtisan(s: Submission, body: string) {
  const a = db.artisans.get(s.artisanId);
  const tokens = [...(db.pushTokens.get(a?.userId ?? s.artisanId) ?? [])];
  await sendPush(tokens.map((to) => ({ to, title: 'Pahun', body, data: { url: '/upload' }, channelId: 'updates' }))).catch(() => 0);
}

admin.post('/submissions/:id/publish', requireAdmin, wrap(async (req, res) => {
  const s = sub(req.params.id);
  if (!s.clean.title || !s.clean.photos.length) throw new Error('Add a title and at least one photo');
  // Originals the admin kept unchanged are copied to the public folder now.
  s.clean.photos = s.clean.photos.map((p) => {
    if (p.startsWith('works/')) return p;
    const file = `${safeId(s.artisanId)}-${path.basename(p)}`;
    fs.copyFileSync(path.join(uploads, path.basename(p)), path.join(works, file));
    return `works/${file}`;
  });
  const id = `${safeId(s.artisanId)}-${s.id}`;
  db.products.set(id, { id, artisanId: s.artisanId, name: s.clean.title, inr: s.clean.price ?? 0, weightKg: 1, dims: [30, 30, 10], story: s.clean.story, photos: s.clean.photos });
  s.status = 'published';
  s.reviewedBy = adminOf(req).name;
  s.reviewedAt = Date.now();
  putSubmission(s);
  await tellArtisan(s, `“${s.clean.title}” is live on Pahun`);
  let told = 0;
  if (s.tell) {
    const tokens = [...(db.follows.get(s.artisanId) ?? [])].flatMap((u) => [...(db.pushTokens.get(u) ?? [])]);
    told = await sendPush(tokens.map((to) => ({ to, title: s.artisanName, body: `New: ${s.clean.title} · Please support and share`, data: { url: `/product/${id}` }, channelId: 'updates' }))).catch(() => 0);
  }
  res.json({ ok: true, productId: id, told });
}));

for (const [action, status, msg] of [
  ['changes', 'changes', 'Pahun team asked for a change to your upload'],
  ['reject', 'rejected', 'Your upload was not published'],
] as const) {
  admin.post(`/submissions/:id/${action}`, requireAdmin, wrap(async (req, res) => {
    const s = sub(req.params.id);
    const note = String(req.body.note ?? '').trim().slice(0, 500);
    if (!note) throw new Error('Write a short note for the artisan');
    s.status = status;
    s.note = note;
    s.reviewedBy = adminOf(req).name;
    s.reviewedAt = Date.now();
    putSubmission(s);
    await tellArtisan(s, `${msg}: ${note}`);
    res.json({ ok: true });
  }));
}

/* ---------- artisan side: uploads go to the review queue ---------- */
export const artisanSubmissions = express.Router();
artisanSubmissions.post('/artisan/submissions', express.json({ limit: '40mb' }), requireUser, wrap((req, res) => {
  const u = userOf(req);
  const a = [...db.artisans.values()].find((x) => x.userId === u.id);
  if (!a) return res.status(403).json({ error: 'Not an artisan account' });
  const b = req.body ?? {};
  const photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, 10).map((p: string) => {
    const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(p));
    if (!m) throw new Error('Photos must be JPEG, PNG or WebP');
    const file = `${uid()}${uid()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
    fs.writeFileSync(path.join(uploads, file), Buffer.from(m[2], 'base64'));
    return file;
  });
  if (!photos.length || !String(b.title ?? '').trim()) throw new Error('Add a photo and a title');
  const original = { title: String(b.title).slice(0, 200), story: String(b.story ?? '').slice(0, 4000), price: Number(b.price) || undefined, mode: b.mode ? String(b.mode) : undefined, photos };
  const s = putSubmission({
    id: uid(),
    kind: 'work',
    artisanId: a.id,
    artisanName: a.name,
    craft: db.tags.get(a.id)?.craft,
    lang: b.lang ? String(b.lang) : undefined,
    original,
    clean: { ...original, photos: [...photos] },
    tell: b.tell !== false,
    status: 'pending',
    at: Date.now(),
  });
  res.json({ id: s.id, status: s.status });
}));

artisanSubmissions.get('/artisan/submissions', requireUser, (req, res) => {
  const a = [...db.artisans.values()].find((x) => x.userId === userOf(req).id);
  res.json({ submissions: a ? listSubmissions().filter((s) => s.artisanId === a.id).map(({ id, status, note, at, clean }) => ({ id, status, note, at, title: clean.title })) : [] });
});
