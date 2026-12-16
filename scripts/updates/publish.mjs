// Sends a live update to phones (the Goldook idea, for Expo). Runs only in GitHub Actions:
// .github/workflows/live-update.yml ("Phone live update").
//
//   node scripts/updates/publish.mjs update   [android|ios|both]   the code in dist-update/
//   node scripts/updates/publish.mjs rollback [android|ios|both]   back to the store build's own code
//
// Every answer a phone can get is signed here with UPDATES_SIGNING_KEY (a GitHub secret). The app
// carries the matching certificate (certs/certificate.pem) and refuses anything not signed by it.
// Files go to Pahun's server through the `updates` Edge Function, which lets in only this
// workflow on main (GitHub's own sign-in token, no password).
//
// A live update must only change JavaScript, text and pictures. If native code changes (a new
// expo-* or react-native-* package, app.json plugins or permissions), raise "version" in app.json
// and make a store build instead: phones only take updates made for their own version.
import { createHash, createSign, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, extname } from 'node:path';

const SERVER = 'https://ygpybqitwvmnfvnztccu.supabase.co';
const FUNCTION = `${SERVER}/functions/v1/updates`;
const PUBLIC = `${SERVER}/storage/v1/object/public/app-updates`;
const CHANNEL = 'production';
const DIST = 'dist-update';
// For a trial run on a laptop: write the files into this folder instead of sending them.
const DRY = process.env.UPDATES_DRY_DIR;

const [action = 'update', which = 'both'] = process.argv.slice(2);
if (!['update', 'rollback'].includes(action)) throw new Error('First argument: update or rollback.');
const platforms = which === 'both' ? ['android', 'ios'] : [which];
if (!platforms.every((p) => p === 'android' || p === 'ios')) throw new Error('Second argument: android, ios or both.');

const KEY = process.env.UPDATES_SIGNING_KEY;
if (!KEY?.includes('PRIVATE KEY')) throw new Error('The UPDATES_SIGNING_KEY secret is missing.');

const TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  ttf: 'font/ttf',
  otf: 'font/otf',
  woff: 'font/woff',
  woff2: 'font/woff2',
  json: 'application/json',
  mp4: 'video/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
};
const b64url = (b) => b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** expo-signature header value: an RSA-SHA256 signature of the exact text, keyid "main". */
export function sign(text, key = KEY) {
  const s = createSign('RSA-SHA256');
  s.update(text, 'utf8');
  return `sig="${s.sign(key, 'base64')}", keyid="main"`;
}

// GitHub's sign-in token for this run, for the `updates` function only.
async function githubToken() {
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const bearer = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!url || !bearer) throw new Error('No GitHub sign-in token: the workflow needs "id-token: write".');
  const r = await fetch(`${url}&audience=pahun-updates`, { headers: { Authorization: `Bearer ${bearer}` } });
  if (!r.ok) throw new Error(`GitHub sign-in token: HTTP ${r.status}`);
  return (await r.json()).value;
}

let token;
async function put(path, body, contentType) {
  if (DRY) {
    mkdirSync(dirname(join(DRY, path)), { recursive: true });
    writeFileSync(join(DRY, path), body);
    return;
  }
  token ??= await githubToken();
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`${FUNCTION}?path=${encodeURIComponent(path)}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': contentType },
      body,
    });
    if (r.ok) return;
    const text = await r.text();
    if (attempt >= 3 || r.status < 500) throw new Error(`Storing ${path}: HTTP ${r.status} ${text.slice(0, 300)}`);
    await new Promise((ok) => setTimeout(ok, 2000 * attempt));
  }
}

const json = (o) => Buffer.from(JSON.stringify(o));
const runtimeOf = (cfg) => {
  const rv = cfg.runtimeVersion;
  if (typeof rv === 'string') return rv;
  if (rv?.policy === 'appVersion') return cfg.version;
  throw new Error('app.json runtimeVersion must be { "policy": "appVersion" } or a fixed text.');
};

const cfg = JSON.parse(execFileSync('npx', ['expo', 'config', '--type', 'public', '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const runtime = runtimeOf(cfg);
console.log(`Store builds of version ${runtime} will get this.`);

// The "nothing new" answer, signed once per run (it never changes, the signature may).
const noUpdate = JSON.stringify({ type: 'noUpdateAvailable' });
await put('noupdate.json', json({ directive: noUpdate, sig: sign(noUpdate) }), 'application/json');

if (action === 'rollback') {
  const directive = JSON.stringify({ type: 'rollBackToEmbedded', parameters: { commitTime: new Date().toISOString() } });
  for (const p of platforms) {
    await put(`${CHANNEL}/${runtime}/${p}/current.json`, json({ kind: 'rollback', directive, sig: sign(directive) }), 'application/json');
    console.log(`${p}: phones go back to the store build's own code on their next open.`);
  }
} else {
  const meta = JSON.parse(readFileSync(join(DIST, 'metadata.json'), 'utf8'));
  for (const p of platforms) {
    const fm = meta.fileMetadata?.[p];
    if (!fm) throw new Error(`${DIST} has no ${p} export.`);
    const describe = async (file, ext, launch) => {
      const body = readFileSync(join(DIST, file));
      const hash = b64url(createHash('sha256').update(body).digest());
      const contentType = launch ? 'application/javascript' : (TYPES[ext] ?? 'application/octet-stream');
      // Named by hash: a file that is already there is the same file, so it is skipped.
      const head = DRY ? { ok: false } : await fetch(`${PUBLIC}/assets/${hash}`, { method: 'HEAD' });
      if (!head.ok) await put(`assets/${hash}`, body, contentType);
      return {
        hash,
        key: createHash('md5').update(body).digest('hex'),
        fileExtension: launch ? '.bundle' : `.${ext}`,
        contentType,
        url: `${PUBLIC}/assets/${hash}`,
      };
    };
    const launchAsset = await describe(fm.bundle, extname(fm.bundle).slice(1), true);
    const assets = [];
    for (const a of fm.assets) assets.push(await describe(a.path, a.ext, false));
    const manifest = JSON.stringify({
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      runtimeVersion: runtime,
      launchAsset,
      assets,
      metadata: {},
      extra: { expoClient: cfg },
    });
    await put(`${CHANNEL}/${runtime}/${p}/current.json`, json({ kind: 'update', manifest, sig: sign(manifest) }), 'application/json');
    console.log(`${p}: update ${JSON.parse(manifest).id} is live (${assets.length + 1} files). Phones take it on their next open.`);
  }
}
