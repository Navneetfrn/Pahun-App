#!/usr/bin/env node
/**
 * More photo choices for crafts without a photo, from open sources other than Wikimedia:
 *   - Openverse (openly licensed photos from Flickr and other sites): CC0, Public Domain Mark, CC BY, CC BY-SA
 *   - The Met open access collection: public domain (CC0)
 *   - Cleveland Museum of Art open access: CC0
 * Writes content/crafts/photo-candidates-open.json in the same shape as photo-candidates.json,
 * so a person can pick the right photo by eye. Resumes where it stopped.
 *   node scripts/photo-candidates-open.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'crafts');
const outPath = path.join(root, 'photo-candidates-open.json');
const UA = 'CraftCatalogueBot/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function js(u, gap = 1200) {
  for (let i = 0; i < 6; i++) {
    await sleep(gap);
    let r;
    try { r = await fetch(u, { headers: { 'User-Agent': UA, Accept: 'application/json' } }); } catch { await sleep(5000); continue; }
    if (r.status === 429 || r.status >= 500) { await sleep(15000 * (i + 1)); continue; }
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    return r.json();
  }
  throw new Error('gave up ' + u);
}

const LIC = { cc0: 'CC0', pdm: 'Public domain', by: 'CC BY', 'by-sa': 'CC BY-SA' };

async function openverse(q) {
  const j = await js(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm,by,by-sa&page_size=10&mature=false`, 4000);
  return (j?.results ?? []).filter((x) => (x.width ?? 1000) >= 500 && (/\.(jpe?g|png)(\?|$)/i.test(x.url) || ['jpg', 'jpeg', 'png'].includes(x.filetype))).map((x) => ({
    title: x.title || 'Untitled', lic: `${LIC[x.license] ?? x.license}${x.license_version && !['cc0', 'pdm'].includes(x.license) ? ' ' + x.license_version : ''}`.trim(),
    licUrl: x.license_url ?? null, credit: x.creator || 'Unknown author', desc: `${x.source ?? ''} · ${(x.tags ?? []).slice(0, 6).map((t) => t.name).join(', ')}`,
    thumb: x.url, url: x.url, page: x.foreign_landing_url, via: 'openverse',
  }));
}

async function met(q) {
  const s = await js(`https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${encodeURIComponent(q)}`, 300);
  const out = [];
  for (const id of (s?.objectIDs ?? []).slice(0, 8)) {
    const o = await js(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, 300);
    if (!o?.isPublicDomain || !o.primaryImageSmall) continue;
    if (!/india|indian/i.test(`${o.culture} ${o.country} ${o.title} ${o.region}`)) continue;
    out.push({ title: o.title, lic: 'Public domain', licUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', credit: 'The Metropolitan Museum of Art',
      desc: [o.culture, o.objectDate, o.medium].filter(Boolean).join(' · ').slice(0, 160), thumb: o.primaryImageSmall, url: o.primaryImage || o.primaryImageSmall, page: o.objectURL, via: 'met' });
    if (out.length >= 4) break;
  }
  return out;
}

async function cleveland(q) {
  const j = await js(`https://openaccess-api.clevelandart.org/api/artworks/?q=${encodeURIComponent(q)}&cc0=1&has_image=1&limit=6`, 500);
  return (j?.data ?? []).filter((x) => /india/i.test(`${x.culture} ${x.title}`)).map((x) => ({
    title: x.title, lic: 'CC0', licUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', credit: 'The Cleveland Museum of Art',
    desc: [x.culture?.[0] ?? x.culture, x.creation_date, x.technique].filter(Boolean).join(' · ').slice(0, 160),
    thumb: x.images?.web?.url, url: x.images?.print?.url ?? x.images?.web?.url, page: x.url, via: 'cleveland',
  })).filter((x) => x.thumb);
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (name, state) => name.replace(/\(.*?\)/g, '').replace(new RegExp(`\\s+of\\s+${esc(state)}.*$`, 'i'), '')
  .replace(/&/g, ' ').replace(/ - /g, ' ').replace(/\b(products?|crafts?|handicrafts?|work)\b/gi, ' ').replace(/\s+/g, ' ').trim();

const index = JSON.parse(await fs.readFile(path.join(root, 'index.json'), 'utf8')).crafts;
const todo = index.filter((c) => !c.img && !c.photo);
let done = {};
try { done = JSON.parse(await fs.readFile(outPath, 'utf8')); } catch {}
let n = 0;
for (const c of todo) {
  n++;
  if (done[c.id]) continue;
  const q = clean(c.name, c.state);
  const cands = [];
  for (const [name, fn] of [['openverse', openverse], ['met', met], ['cleveland', cleveland]]) {
    try { cands.push(...(await fn(q))); } catch (e) { console.log(`! ${c.id} ${name}: ${e.message}`); }
  }
  done[c.id] = { name: c.name, state: c.state, cat: c.category, q, cands };
  await fs.writeFile(outPath, JSON.stringify(done, null, 1));
  console.log(`${n}/${todo.length} ${c.id}: ${cands.length}`);
}
console.log('done', Object.keys(done).length);
