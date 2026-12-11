/**
 * Craft catalogue managed from the admin panel.
 *
 * Two folders:
 *  - DATA_DIR (private): the working copy of every craft, drafts included, plus artisan
 *    submissions. Never served.
 *  - CONTENT_DIR (public, served at /content): what the app reads. Only published crafts are
 *    written here, in the same shape the app already loads (crafts/index.json and
 *    crafts/details/<id>.json), plus uploaded photos in crafts/img/.
 *
 * On first start the working copy is imported from CONTENT_DIR, so the 47 crafts that ship
 * with the app become editable straight away.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CONTENT_DIR = path.resolve(process.env.CONTENT_DIR ?? path.join(here, '..', '..', 'content'));
export const DATA_DIR = path.resolve(process.env.DATA_DIR ?? path.join(here, '..', 'data'));

// On a fresh disk (e.g. a new Render service), start from the catalogue bundled in the repo.
const BUNDLED = path.resolve(here, '..', '..', 'content');
if (CONTENT_DIR !== BUNDLED && !fs.existsSync(path.join(CONTENT_DIR, 'crafts', 'index.json')) && fs.existsSync(BUNDLED)) {
  fs.cpSync(BUNDLED, CONTENT_DIR, { recursive: true });
  console.log(`[catalogue] seeded ${CONTENT_DIR} from the bundled content pack`);
}

const crafts = path.join(CONTENT_DIR, 'crafts');
const work = path.join(DATA_DIR, 'crafts');
for (const d of [crafts, path.join(crafts, 'details'), path.join(crafts, 'img'), work]) fs.mkdirSync(d, { recursive: true });

export type Photo = { src: string; credit: string; licence: string; licenceUrl: string | null; source: string };
export type Gi = 'yes' | 'check' | 'no';
/** Everything about one craft, as the admin edits it. */
export type AdminCraft = {
  id: string;
  name: string;
  state: string;
  region: string;
  category: string;
  gi: Gi;
  /** GI Registry application number, e.g. "45". Only shown once an admin has checked it. */
  giNo?: string;
  giChecked?: { by: string; at: number; url?: string };
  status: string;
  sc: 'g' | 'm' | 'r';
  tags: string[];
  img?: string;
  summary: string;
  story: string;
  steps: string[];
  materials: string[];
  wiki: string;
  sources: [string, string][];
  photos: Photo[];
  /** draft = only in the admin; published = in the app; hidden = removed from the app */
  visibility: 'draft' | 'published' | 'hidden';
  rev: number;
  updatedAt: number;
  updatedBy: string;
};

const read = <T>(p: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch {
    return null;
  }
};
const write = (p: string, v: unknown) => {
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 1));
  fs.renameSync(tmp, p); // atomic, so the app never reads half a file
};

export const STATUS_SC: Record<string, AdminCraft['sc']> = {
  'Widely practised': 'g',
  Practised: 'g',
  Declining: 'm',
  Endangered: 'r',
};

function importFromContent() {
  type IndexRow = Omit<AdminCraft, 'story' | 'steps' | 'materials' | 'wiki' | 'sources' | 'photos' | 'visibility' | 'rev' | 'updatedAt' | 'updatedBy'>;
  const index = read<{ crafts: IndexRow[] }>(path.join(crafts, 'index.json'));
  for (const row of index?.crafts ?? []) {
    const d = read<Partial<AdminCraft>>(path.join(crafts, 'details', `${row.id}.json`)) ?? {};
    const c: AdminCraft = {
      ...row,
      story: d.story ?? '',
      steps: d.steps ?? [],
      materials: d.materials ?? [],
      wiki: d.wiki ?? '',
      sources: d.sources ?? [],
      photos: d.photos ?? [],
      visibility: 'published',
      rev: 1,
      updatedAt: Date.now(),
      updatedBy: 'import',
    };
    write(path.join(work, `${c.id}.json`), c);
  }
}
if (!fs.readdirSync(work).some((f) => f.endsWith('.json'))) importFromContent();

export function listCrafts(): AdminCraft[] {
  return fs
    .readdirSync(work)
    .filter((f) => f.endsWith('.json'))
    .map((f) => read<AdminCraft>(path.join(work, f)))
    .filter((c): c is AdminCraft => !!c)
    .sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
}

export const getCraft = (id: string) => read<AdminCraft>(path.join(work, `${safeId(id)}.json`));

export const safeId = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 40);

const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const list = (v: unknown, max: number, len: number) => (Array.isArray(v) ? v.map((x) => str(x, len)).filter(Boolean).slice(0, max) : []);

/** Validates and saves the admin's edits. Publishing also rewrites the public files. */
export function saveCraft(input: Partial<AdminCraft>, by: string, publish?: boolean): AdminCraft {
  const id = safeId(input.id || input.name || '');
  if (!id) throw new Error('Give the craft a name');
  const prev = getCraft(id);
  const gi: Gi = input.gi === 'yes' || input.gi === 'no' ? input.gi : 'check';
  const status = STATUS_SC[str(input.status, 40)] ? str(input.status, 40) : 'Practised';
  const c: AdminCraft = {
    id,
    name: str(input.name, 80),
    state: str(input.state, 60),
    region: str(input.region, 120),
    category: str(input.category, 40) || 'Other',
    gi,
    giNo: str(input.giNo, 20) || undefined,
    giChecked: input.giChecked && input.giNo ? input.giChecked : undefined,
    status,
    sc: STATUS_SC[status],
    tags: list(input.tags, 8, 20),
    // The admin clears the bundled sample photo (img) when they add their own.
    img: 'img' in input && !input.img ? undefined : prev?.img,
    summary: str(input.summary, 140),
    story: str(input.story, 3000),
    steps: list(input.steps, 10, 200),
    materials: list(input.materials, 10, 120),
    wiki: str(input.wiki, 120),
    sources: (Array.isArray(input.sources) ? input.sources : [])
      .map((s) => [str(s?.[0], 120), str(s?.[1], 400)] as [string, string])
      .filter(([, u]) => /^https?:\/\//.test(u))
      .slice(0, 8),
    photos: (Array.isArray(input.photos) ? input.photos : [])
      .filter((p) => p && /^img\/[\w.-]+$/.test(String(p.src)))
      .map((p) => ({ src: String(p.src), credit: str(p.credit, 120), licence: str(p.licence, 60), licenceUrl: p.licenceUrl ? str(p.licenceUrl, 300) : null, source: str(p.source, 400) }))
      .slice(0, 6),
    // Saving a craft that is already live updates the app; a new craft stays a draft until published.
    visibility: publish ? 'published' : prev?.visibility ?? 'draft',
    rev: (prev?.rev ?? 0) + 1,
    updatedAt: Date.now(),
    updatedBy: by,
  };
  if (!c.name || !c.state) throw new Error('Name and state are needed');
  if (c.visibility === 'published') {
    if (!c.summary || !c.story) throw new Error('Add a summary and the story before publishing');
    // A GI number goes live only after a person has checked it on the GI Registry.
    if (c.giNo && !c.giChecked) throw new Error('Tick "I checked this on the GI Registry" before publishing a GI number');
  }
  write(path.join(work, `${id}.json`), c);
  if (c.visibility === 'published' || prev?.visibility === 'published') writePublic();
  return c;
}

export function setVisibility(id: string, visibility: AdminCraft['visibility'], by: string) {
  const c = getCraft(id);
  if (!c) throw new Error('Not found');
  c.visibility = visibility;
  c.rev += 1;
  c.updatedAt = Date.now();
  c.updatedBy = by;
  write(path.join(work, `${c.id}.json`), c);
  writePublic();
  return c;
}

/** Rewrites crafts/index.json and the detail file of every published craft. */
export function writePublic() {
  const live = listCrafts().filter((c) => c.visibility === 'published');
  const index = live.map((c) => {
    const row: Record<string, unknown> = {
      id: c.id, name: c.name, state: c.state, region: c.region, category: c.category, gi: c.gi,
      status: c.status, sc: c.sc, tags: c.tags, summary: c.summary, rev: c.rev,
    };
    if (c.giNo && c.giChecked) row.giNo = c.giNo;
    if (c.img) row.img = c.img;
    if (c.photos[0]) row.photo = c.photos[0].src;
    return row;
  });
  for (const c of live) {
    write(path.join(crafts, 'details', `${c.id}.json`), {
      id: c.id, story: c.story, steps: c.steps, materials: c.materials, wiki: c.wiki, sources: c.sources, photos: c.photos, rev: c.rev,
    });
  }
  write(path.join(crafts, 'index.json'), { version: 1, updatedAt: Date.now(), crafts: index });
}

/** Saves an uploaded image (data URL) to the public img folder. Returns its content-pack path. */
export function savePhoto(dataUrl: string, name: string) {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw new Error('Send a JPEG, PNG or WebP image');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > 6 * 1024 * 1024) throw new Error('Image is over 6 MB');
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const file = `${safeId(name) || 'photo'}-${Date.now().toString(36)}.${ext}`;
  fs.writeFileSync(path.join(crafts, 'img', file), buf);
  return `img/${file}`;
}

/* ---------- artisan submissions (moderation queue) ---------- */

export type Submission = {
  id: string;
  kind: 'work' | 'craft';
  artisanId: string;
  artisanName: string;
  craft?: string;
  lang?: string;
  /** Exactly what the artisan sent. Never edited. */
  original: { title: string; story: string; price?: number; mode?: string; photos: string[] };
  /** The cleaned-up version the admin publishes. */
  clean: { title: string; story: string; price?: number; mode?: string; category?: string; photos: string[] };
  tell: boolean;
  status: 'pending' | 'changes' | 'published' | 'rejected';
  note?: string;
  at: number;
  reviewedBy?: string;
  reviewedAt?: number;
};

const subsFile = path.join(DATA_DIR, 'submissions.json');
const subs = new Map<string, Submission>((read<Submission[]>(subsFile) ?? []).map((s) => [s.id, s]));
const saveSubs = () => write(subsFile, [...subs.values()]);

export const listSubmissions = () => [...subs.values()].sort((a, b) => b.at - a.at);
export const getSubmission = (id: string) => subs.get(id) ?? null;
export function putSubmission(s: Submission) {
  subs.set(s.id, s);
  saveSubs();
  return s;
}
