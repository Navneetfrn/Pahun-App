#!/usr/bin/env node
/**
 * Lists openly licensed Wikimedia Commons photo choices for every craft that has no photo yet,
 * so a person can pick the right one by eye. Writes content/crafts/photo-candidates.json.
 * Run on a machine whose network Wikimedia does not throttle:  node scripts/photo-candidates.mjs
 *
 * For each craft: the lead image of its Wikipedia article (if it has one), then a Commons
 * search for its name (and a shorter form of the name if that finds little). Only JPEG/PNG,
 * at least 500 px wide, and Public domain, CC0, CC BY or CC BY-SA. Resumes where it stopped.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'crafts');
const outPath = path.join(root, 'photo-candidates.json');
const UA = 'PahunContentBot/1.0 (craft catalogue; contact via pahun.in)';
const OK = /^(public domain|pd|cc0|cc[ -]by(-sa)?[ -]?\d)/i;
const II = 'prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=960&iiextmetadatafilter=LicenseShortName|LicenseUrl|Artist|ImageDescription';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function js(u) {
  for (let i = 0; i < 8; i++) {
    await sleep(1000);
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.status === 429 || r.status >= 500) { await sleep(10000 * (i + 1)); continue; }
    if (!r.ok) throw new Error(`${r.status} ${u}`);
    const j = await r.json();
    if (j.error && /busy/.test(JSON.stringify(j.error))) { await sleep(10000 * (i + 1)); continue; }
    if (j.error) throw new Error(j.error.code);
    return j;
  }
  throw new Error('rate limited ' + u);
}
const strip = (h = '') => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

function pick(pages) {
  return Object.values(pages ?? {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).flatMap((p) => {
    const ii = p.imageinfo?.[0];
    if (!ii || !/image\/(jpeg|png)/.test(ii.mime ?? '') || (ii.width ?? 0) < 500) return [];
    const m = ii.extmetadata ?? {};
    const lic = strip(m.LicenseShortName?.value);
    if (!OK.test(lic)) return [];
    return [{ title: p.title, lic, licUrl: m.LicenseUrl?.value ?? null, credit: strip(m.Artist?.value) || 'Unknown author',
      desc: strip(m.ImageDescription?.value).slice(0, 160), thumb: ii.thumburl, url: ii.url, page: ii.descriptionurl }];
  });
}
const commons = async (q) => pick((await js(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&${II}`)).query?.pages);
async function wikiLead(title) {
  const q = await js(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&pilicense=free&titles=${encodeURIComponent(title)}`);
  const pg = Object.values(q.query?.pages ?? {})[0];
  if (!pg?.pageimage) return [];
  return pick((await js(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent('File:' + pg.pageimage)}&${II}`)).query?.pages);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (name, state) => name.replace(/\(.*?\)/g, '').replace(new RegExp(`\\s+of\\s+${esc(state)}.*$`, 'i'), '')
  .replace(/\s+of\s+(madhya pradesh|andaman.*|rajasthan|jodhpur|bihar)$/i, '').replace(/&/g, ' ').replace(/ - /g, ' ').replace(/\s+/g, ' ').trim();

const index = JSON.parse(await fs.readFile(path.join(root, 'index.json'), 'utf8')).crafts;
const todo = index.filter((c) => !c.img && !c.photo);
let done = {};
try { done = JSON.parse(await fs.readFile(outPath, 'utf8')); } catch {}
let n = 0;
for (const c of todo) {
  n++;
  if (done[c.id]) continue;
  const d = JSON.parse(await fs.readFile(path.join(root, 'details', `${c.id}.json`), 'utf8'));
  const cands = []; const seen = new Set();
  const add = (list, via) => { for (const x of list) if (!seen.has(x.title)) { seen.add(x.title); cands.push({ ...x, via }); } };
  try {
    if (d.wiki) add(await wikiLead(d.wiki.split('#')[0]), 'wiki');
    const q = clean(c.name, c.state);
    add(await commons(q), 'q1');
    if (cands.length < 2) {
      const q2 = q.replace(/\b(of|products?|crafts?|handicrafts?|work|and|the)\b/gi, ' ').replace(/\s+/g, ' ').trim();
      if (q2 !== q) add(await commons(q2), 'q2');
    }
    done[c.id] = { name: c.name, state: c.state, cat: c.category, q, cands: cands.slice(0, 8) };
    await fs.writeFile(outPath, JSON.stringify(done, null, 1));
    console.log(`${n}/${todo.length} ${c.id}: ${cands.length}`);
  } catch (e) {
    console.log(`! ${c.id}: ${e.message}`);
  }
}
console.log('done', Object.keys(done).length);
