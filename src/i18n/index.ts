/**
 * App languages for the ARTISAN side only (patron screens stay in English).
 * The 16 translations in langs.json are drafts from the prototype and each needs a
 * native speaker's review before release.
 */
import langs from './langs.json';
import { useApp } from '@/store/app';

export type LangCode = keyof typeof langs;
export type LangKey = keyof (typeof langs)['en']['t'];
export const LANGS = langs as Record<LangCode, { n: string; e: string; t: Record<LangKey, string> }>;
export const LANG_CODES = Object.keys(LANGS) as LangCode[];

export function translate(code: LangCode, key: LangKey) {
  return LANGS[code]?.t[key] ?? LANGS.en.t[key];
}

/** Hook for artisan screens. */
export function useT() {
  const lang = useApp((s) => s.artisanLang);
  return (key: LangKey) => translate(lang, key);
}
