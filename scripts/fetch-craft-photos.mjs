#!/usr/bin/env node
/**
 * Fetches one openly licensed photo per craft from Wikimedia Commons and records its credit.
 * Run on a machine with internet:  node scripts/fetch-craft-photos.mjs
 *
 * - Uses the lead image of the craft's Wikipedia article (pilicense=free: no fair-use images).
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

await fs.mkdir(path.join(root, 'img'), { recursive: true });
const files = (await fs.readdir(path.join(root, 'details'))).filter((f) => f.endsWith('.json'));
for (const f of files) {
  const p = path.join(root, 'details', f);
  const d = JSON.parse(await fs.readFile(p, 'utf8'));
  if (d.photos?.length) continue;
  const title = d.wiki.split('#')[0];
  try {
    const q = await (await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&pilicense=free&titles=${encodeURIComponent(title)}`)).json();
    const page = Object.values(q.query.pages)[0];
    if (!page?.pageimage) { console.log(`- ${d.id}: no free lead image`); continue; }
    const file = 'File:' + page.pageimage;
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
    console.log(`+ ${d.id}: ${licence}, ${d.photos[0].credit}`);
    await sleep(2500);
  } catch (e) {
    console.log(`! ${d.id}: ${e.message}`);
  }
}
