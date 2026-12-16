#!/usr/bin/env node
/**
 * Fetches one openly licensed photo per craft from Wikimedia Commons and records its credit.
 * Run on a machine with internet:  node scripts/fetch-craft-photos.mjs
 *
 * - Uses the lead image of the craft's Wikipedia article (pilicense=free: no fair-use images).
 *   If there is none, searches Wikimedia Commons for the craft's name and takes the first photo
 *   that is public domain or CC0 (no credit needed); failing that, CC BY / CC BY-SA (credit shown).
 * - Keeps only Public domain, CC0, CC BY and CC BY-SA. Anything else is skipped.
 * - Saves an 800px copy to content/crafts/img/<id>.jpg and writes credit, licence and source
 *   into content/crafts/details/<id>.json -> photos[]. The app shows the credit under the photo.
 * Check each photo by eye before publishing: the script cannot judge whether it shows the craft well.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'content', 'crafts');
const UA = 'PahunContentBot/1.0 (craft catalogue; contact via pahun.in)';
const OK = /^(public domain|pd|cc0|cc[ -]by(-sa)?[ -]?\d)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, tries = 4) => {
  for (let i = 0; ; i++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    if (r.ok) return r;
    // Wikimedia rate-limits busy or shared IPs with 429: back off and retry.
    if ((r.status === 429 || r.status >= 500) && i < tries) { await sleep(5000 * 2 ** i); continue; }
    throw new Error(`${r.status} ${u}`);
  }
};
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Commons search for photos of the craft; public domain / CC0 first, then CC BY(-SA). Returns "File:…" or null. */
async function searchCommons(name) {
  const q = `${name.replace(/\s+of\s+.*$/i, '')} filetype:bitmap`;
  const r = await (await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=extmetadata|mime`)).json();
  const files = Object.values(r.query?.pages ?? {}).sort((a, b) => a.index - b.index)
    .filter((p) => /image\/(jpeg|png)/.test(p.imageinfo?.[0]?.mime ?? ''))
    .map((p) => ({ title: p.title, lic: strip(p.imageinfo[0].extmetadata?.LicenseShortName?.value) }));
  const free = files.find((f) => /^(public domain|pd|cc0)/i.test(f.lic)) ?? files.find((f) => OK.test(f.lic));
  await sleep(1500);
  return free?.title ?? null;
}

await fs.mkdir(path.join(root, 'img'), { recursive: true });
const indexPath = path.join(root, 'index.json');
const indexJson = JSON.parse(await fs.readFile(indexPath, 'utf8'));
const index = new Map(indexJson.crafts.map((c) => [c.id, c]));
const files = (await fs.readdir(path.join(root, 'details'))).filter((f) => f.endsWith('.json'));
for (const f of files) {
  const p = path.join(root, 'details', f);
  const d = JSON.parse(await fs.readFile(p, 'utf8'));
  if (d.photos?.length) continue;
  const title = (d.wiki || '').split('#')[0];
  const name = (d.name || index.get(d.id)?.name || title).replace(/_/g, ' ');
  try {
    // Crafts added from the GI Registry have no Wikipedia article: go straight to Commons search.
    let page;
    if (title) {
      const q = await (await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&pilicense=free&titles=${encodeURIComponent(title)}`)).json();
      page = Object.values(q.query?.pages ?? {})[0];
    }
    const file = page?.pageimage ? 'File:' + page.pageimage : await searchCommons(name);
    if (!file) { console.log(`- ${d.id}: no free photo found`); continue; }
    // en.wikipedia serves Commons file metadata too, and is less often rate-limited than commons.wikimedia.org.
    const info = await (await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=800&titles=${encodeURIComponent(file)}`)).json();
    const ii = Object.values(info.query.pages)[0]?.imageinfo?.[0];
    const m = ii?.extmetadata ?? {};
    const licence = strip(m.LicenseShortName?.value);
    if (!ii || !OK.test(licence)) { console.log(`- ${d.id}: skipped, licence "${licence}"`); continue; }
    // Thumbnails can redirect to thumb.wikimedia.org; fall back to the original file if that fails.
    let img;
    try { img = Buffer.from(await (await get(ii.thumburl)).arrayBuffer()); }
    catch { img = Buffer.from(await (await get(ii.url)).arrayBuffer()); }
    await fs.writeFile(path.join(root, 'img', `${d.id}.jpg`), img);
    d.photos = [{
      src: `img/${d.id}.jpg`,
      credit: strip(m.Artist?.value) || 'Unknown author',
      licence,
      licenceUrl: m.LicenseUrl?.value ?? null,
      source: ii.descriptionurl,
    }];
    await fs.writeFile(p, JSON.stringify(d, null, 1));
    // The Explore grid reads the photo path from the index, so the tile shows it without opening the craft.
    if (index.has(d.id)) { index.get(d.id).photo = d.photos[0].src; await fs.writeFile(indexPath, JSON.stringify(indexJson, null, 1)); }
    console.log(`+ ${d.id}: ${licence}, ${d.photos[0].credit}`);
    await sleep(2500);
  } catch (e) {
    console.log(`! ${d.id}: ${e.message}`);
  }
}
