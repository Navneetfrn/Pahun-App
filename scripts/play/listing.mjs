// Sends the store listing in fastlane/metadata/android/<language>/ to Google Play: title.txt,
// short_description.txt, full_description.txt and, unless --text-only, images/icon.png,
// images/featureGraphic.png and images/phoneScreenshots/*.png (replacing what Play has).
// Runs only in GitHub Actions (.github/workflows/play-listing.yml), signed in without a key file.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { API, UPLOAD_API, call, playToken, withEdit } from './auth.mjs';

const ROOT = 'fastlane/metadata/android';
// Play shows this language when a user's own language has no listing. A new app starts with an
// empty en-US one, which blocks "Set up your store listing" on the dashboard.
const DEFAULT_LANGUAGE = 'en-IN';
// Play refuses to commit app details without a contact email, so they are sent together.
const CONTACT = { contactEmail: 'support@pahun.in', contactWebsite: 'https://pahun.in' };
const textOnly = process.argv.includes('--text-only');
const LIMITS = { title: 30, shortDescription: 80, fullDescription: 4000 };
const read = (lang, f) => readFileSync(join(ROOT, lang, f), 'utf8').trim();

const langs = readdirSync(ROOT).filter((l) => existsSync(join(ROOT, l, 'title.txt')));
const listings = langs.map((language) => {
  const l = {
    language,
    title: read(language, 'title.txt'),
    shortDescription: read(language, 'short_description.txt'),
    fullDescription: read(language, 'full_description.txt'),
  };
  for (const [k, max] of Object.entries(LIMITS)) {
    const n = [...l[k]].length;
    if (n > max) throw new Error(`${language} ${k} is ${n} characters; Play allows ${max}.`);
  }
  return l;
});

const token = await playToken();
await withEdit(token, async (edit, auth) => {
  if (!langs.includes(DEFAULT_LANGUAGE)) throw new Error(`${ROOT}/${DEFAULT_LANGUAGE} is missing.`);
  await call(
    `${API}/edits/${edit}/details`,
    {
      method: 'PATCH',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ defaultLanguage: DEFAULT_LANGUAGE, ...CONTACT }),
    },
    'Default language',
  );
  console.log(`Default language: ${DEFAULT_LANGUAGE}`);
  for (const l of listings) {
    await call(
      `${API}/edits/${edit}/listings/${l.language}`,
      {
        method: 'PUT',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(l),
      },
      `Listing ${l.language}`,
    );
    console.log(`Listing text sent: ${l.language}`);
    if (textOnly) continue;
    const dir = join(ROOT, l.language, 'images');
    const sets = [
      ['icon', existsSync(join(dir, 'icon.png')) ? [join(dir, 'icon.png')] : []],
      ['featureGraphic', existsSync(join(dir, 'featureGraphic.png')) ? [join(dir, 'featureGraphic.png')] : []],
      [
        'phoneScreenshots',
        existsSync(join(dir, 'phoneScreenshots'))
          ? readdirSync(join(dir, 'phoneScreenshots'))
              .filter((f) => f.endsWith('.png'))
              .sort()
              .map((f) => join(dir, 'phoneScreenshots', f))
          : [],
      ],
    ];
    for (const [type, files] of sets) {
      if (!files.length) continue;
      await call(`${API}/edits/${edit}/listings/${l.language}/${type}`, { method: 'DELETE', headers: auth }, `Clear ${type} (${l.language})`);
      for (const f of files) {
        await call(
          `${UPLOAD_API}/edits/${edit}/listings/${l.language}/${type}?uploadType=media`,
          { method: 'POST', headers: { ...auth, 'Content-Type': 'image/png' }, body: readFileSync(f) },
          `Upload ${f}`,
        );
      }
      console.log(`${type} sent: ${l.language} (${files.length})`);
    }
  }
  // Drop listings that Play holds but the repo doesn't, if they were never filled in (such as
  // the empty en-US one a new app starts with). Filled-in ones made in Play Console stay.
  const held = (await call(`${API}/edits/${edit}/listings`, { headers: auth }, 'List listings')).listings ?? [];
  for (const l of held) {
    if (langs.includes(l.language) || l.shortDescription || l.fullDescription) continue;
    await call(`${API}/edits/${edit}/listings/${l.language}`, { method: 'DELETE', headers: auth }, `Remove ${l.language}`);
    console.log(`Empty listing removed: ${l.language}`);
  }
});
console.log('Store listing committed to Google Play.');
