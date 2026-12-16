// Sends a built Android app (.aab) to Google Play. Runs only in GitHub Actions
// (.github/workflows/play-upload.yml), signed in without a key file (see auth.mjs).
//
//   node scripts/play/upload.mjs <file.aab> <versionCode> <track> <status>
//     track:  internal | production
//     status: draft (you press roll out / send for review in Play Console) | completed
// Release notes come from store/play-release-notes.json ({ "en-IN": "...", "hi-IN": "..." }).
// Google only accepts draft releases until the app's first production release is approved.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { API, UPLOAD_API, call, playToken, withEdit } from './auth.mjs';

const [file, versionCode, track = 'internal', status = 'draft'] = process.argv.slice(2);
if (!file || !/\.aab$/.test(file)) throw new Error('Give the .aab file to send.');
if (!/^\d+$/.test(versionCode ?? '')) throw new Error('Give the bundle versionCode.');
if (!['production', 'internal'].includes(track)) throw new Error(`Unknown track "${track}".`);
if (!['draft', 'completed'].includes(status)) throw new Error(`Unknown status "${status}".`);

const notes = JSON.parse(readFileSync('store/play-release-notes.json', 'utf8'));
const releaseNotes = Object.entries(notes).map(([language, text]) => {
  if (text.length > 500) throw new Error(`Release notes for ${language} are ${text.length} characters; Play allows 500.`);
  return { language, text };
});
const version = JSON.parse(readFileSync('app.json', 'utf8')).expo.version;
const name = `${version} (${versionCode})`;

const token = await playToken();
await withEdit(token, async (edit, auth) => {
  try {
    const b = await call(
      `${UPLOAD_API}/edits/${edit}/bundles?uploadType=media`,
      { method: 'POST', headers: { ...auth, 'Content-Type': 'application/octet-stream' }, body: readFileSync(file) },
      'Upload app bundle',
    );
    console.log(`Uploaded ${basename(file)}: versionCode ${b.versionCode}`);
  } catch (e) {
    // Already uploaded earlier (for example as a draft): put the same bundle on the track.
    if (!/already been used|already exists|apkUpgradeVersionConflict|versionCode/i.test(e.message)) throw e;
    console.log(`This bundle (versionCode ${versionCode}) is already on Google Play; using it.`);
  }
  await call(
    `${API}/edits/${edit}/tracks/${track}`,
    {
      method: 'PUT',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ track, releases: [{ name, versionCodes: [versionCode], status, releaseNotes }] }),
    },
    'Set release',
  );
});
console.log(
  status === 'draft'
    ? `Saved as a DRAFT ${track} release. In Play Console: Test and release > ${track === 'production' ? 'Production' : 'Testing > Internal testing'} > Edit release, then roll it out.`
    : `Sent the ${track} release${track === 'production' ? " for Google's review" : ' to your testers'}.`,
);
