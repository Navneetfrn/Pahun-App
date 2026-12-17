#!/usr/bin/env node
/**
 * Downloads photos listed in content/crafts/photo-candidates*.json from Wikimedia, for review or for use.
 *   node scripts/photo-thumbs.mjs review [list]   -> ~330 px copies of every candidate (default list:
 *                                                   content/crafts/photo-candidates.json), into review-thumbs/
 *   node scripts/photo-thumbs.mjs final <file>    -> 960 px copies of the picked photos, into review-final/
 *        <file> is a JSON list of { id, url } (the picked candidate's "url").
 * Files are named by a hash of the URL, so a re-run skips what is already there.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'PahunContentBot/1.0 (craft catalogue; https://pahun.in)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (s) => createHash('md5').update(s).digest('hex');

/** A Wikimedia "upload" URL at a given width (standard thumbnail widths only). */
function sized(url, w) {
  const u = url.split('?')[0];
  const m = u.match(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?([0-9a-f])\/([0-9a-f]{2})\/([^/]+)/);
  if (!m) return null;
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/${w}px-${m[3]}`;
}

async function save(url, file) {
  try { await fs.access(file); return 'have'; } catch {}
  for (let i = 0; i < 6; i++) {
    await sleep(700);
    const r = await fetch(url, { headers: { 'User-Agent': UA } }).catch(() => null);
    if (r?.ok) { await fs.writeFile(file, Buffer.from(await r.arrayBuffer())); return 'ok'; }
    if (r && r.status === 404) return '404';
    await sleep(8000 * (i + 1));
  }
  return 'failed';
}

const [mode, list] = process.argv.slice(2);
if (mode === 'review') {
  const out = path.join(repo, 'review-thumbs');
  await fs.mkdir(out, { recursive: true });
  const data = JSON.parse(await fs.readFile(path.join(repo, list ?? 'content/crafts/photo-candidates.json'), 'utf8'));
  const urls = Object.values(data).flatMap((v) => v.cands.slice(0, 6).map((c) => c.url)).filter(Boolean);
  let n = 0;
  for (const url of urls) {
    // Wikimedia: a 330 px thumbnail. Flickr: its 320 px size (_n). Others: the file as listed.
    const t = url.includes('upload.wikimedia.org') ? sized(url, 330)
      : url.includes('staticflickr.com') ? url.replace(/_[a-z]\.jpg$/, '_n.jpg').replace(/(\/\d+_[0-9a-f]+)\.jpg$/, '$1_n.jpg') : url;
    // Small originals have no 330px thumbnail: fall back to the original file.
    let res = await save(t ?? url, path.join(out, hash(url) + '.jpg'));
    if (res === '404' && t !== url) res = await save(url.split('?')[0], path.join(out, hash(url) + '.jpg'));
    console.log(`${++n}/${urls.length} ${res}`);
  }
} else if (mode === 'final') {
  const out = path.join(repo, 'review-final');
  await fs.mkdir(out, { recursive: true });
  const picks = JSON.parse(await fs.readFile(list, 'utf8'));
  for (const p of picks) {
    let res = await save(sized(p.url, 960), path.join(out, hash(p.url) + '.jpg'));
    if (res === '404') res = await save(p.url.split('?')[0], path.join(out, hash(p.url) + '.jpg'));
    console.log(p.id, res);
  }
} else {
  console.log('usage: node scripts/photo-thumbs.mjs review | final <picks.json>');
}
