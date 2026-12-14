#!/usr/bin/env node
// Every language in src/i18n/langs.json must have exactly the English keys, none empty,
// and keep the same {placeholders}. Run by CI (`npm run check:i18n`).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n', 'langs.json');
const langs = JSON.parse(readFileSync(file, 'utf8'));
const en = langs.en.t;
const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
const problems = [];
for (const [code, { t }] of Object.entries(langs)) {
  for (const k of Object.keys(en)) {
    if (!(k in t)) problems.push(`${code}: missing "${k}"`);
    else if (!String(t[k]).trim()) problems.push(`${code}: "${k}" is empty`);
    else if (holes(t[k]) !== holes(en[k])) problems.push(`${code}: "${k}" placeholders differ from English`);
  }
  for (const k of Object.keys(t)) if (!(k in en)) problems.push(`${code}: extra key "${k}" (not in English)`);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`i18n ok: ${Object.keys(langs).length} languages x ${Object.keys(en).length} keys`);
