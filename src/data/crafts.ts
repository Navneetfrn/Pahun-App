/**
 * Craft catalogue: the light index only (about 16 KB), bundled so Explore and search work
 * offline. Long stories, making steps, sources and photos live in content/crafts/details and
 * are loaded one craft at a time when someone opens it (see src/services/content.ts).
 * The bundled index is only the starting point: the admin panel (Pahun-Admin repo) publishes a newer
 * crafts/index.json to the content host, and src/services/content.ts swaps it in at launch,
 * so new crafts appear without an app update.
 */
import { create } from 'zustand';
import index from '../../content/crafts/index.json';
import type { ImgKey } from './images';

export type CraftStatus = 'g' | 'm' | 'r';
export type Craft = {
  id: string;
  name: string;
  state: string;
  region: string;
  category: string;
  /** 'check' = confirm on the GI Registry before launch. */
  gi: 'yes' | 'check' | 'no';
  /** GI Registry application number, present only after an admin has checked it. */
  giNo?: string;
  /** Bumped on every edit in the admin panel; used to refresh the cached story. */
  rev?: number;
  status: string;
  sc: CraftStatus;
  tags: string[];
  img?: ImgKey;
  /** Relative path of a fetched, openly licensed photo (content pack). */
  photo?: string;
  summary: string;
};

/** These arrays are replaced in place when a newer catalogue arrives, so imports stay valid. */
export const CRAFTS: Craft[] = [...(index.crafts as Craft[])];
export const STATES: string[] = [];
export const CATEGORIES: string[] = [];
const derive = () => {
  STATES.splice(0, STATES.length, ...[...new Set(CRAFTS.map((c) => c.state))].sort());
  CATEGORIES.splice(0, CATEGORIES.length, ...[...new Set(CRAFTS.map((c) => c.category))].sort());
};
derive();
export const craftById = (id: string) => CRAFTS.find((c) => c.id === id);

/** Screens that list crafts read this so they re-render when the catalogue changes. */
export const useCatalogue = create<{ version: number }>(() => ({ version: 0 }));
export function setCatalogue(list: Craft[]) {
  if (!Array.isArray(list) || !list.length) return;
  CRAFTS.splice(0, CRAFTS.length, ...list.filter((c) => c && c.id && c.name));
  derive();
  useCatalogue.setState((s) => ({ version: s.version + 1 }));
}

/** Reasons a patron may want to support someone. Each artisan is tagged with these. */
export type Cause = 'women' | 'tribal' | 'endangered' | 'young' | 'eco' | 'gi';
export const CAUSES: { id: Cause; label: string; icon: 'heart' | 'users' | 'award' | 'leaf' | 'badge' | 'star' }[] = [
  { id: 'women', label: 'Women-led', icon: 'heart' },
  { id: 'tribal', label: 'Tribal artisans', icon: 'users' },
  { id: 'endangered', label: 'Endangered crafts', icon: 'award' },
  { id: 'young', label: 'Young artisans', icon: 'star' },
  { id: 'eco', label: 'Natural materials', icon: 'leaf' },
  { id: 'gi', label: 'GI-tagged', icon: 'badge' },
];
export const causeLabel = (c: Cause) => CAUSES.find((x) => x.id === c)?.label ?? c;
