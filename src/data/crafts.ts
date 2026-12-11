/**
 * Craft catalogue: the light index only (about 16 KB), bundled so Explore and search work
 * offline. Long stories, making steps, sources and photos live in content/crafts/details and
 * are loaded one craft at a time when someone opens it (see src/services/content.ts).
 * Edit the catalogue in scripts/crafts-source.py, never by hand.
 */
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
  status: string;
  sc: CraftStatus;
  tags: string[];
  img?: ImgKey;
  /** Relative path of a fetched, openly licensed photo (content pack). */
  photo?: string;
  summary: string;
};

export const CRAFTS = index.crafts as Craft[];
export const craftById = (id: string) => CRAFTS.find((c) => c.id === id);
export const STATES = [...new Set(CRAFTS.map((c) => c.state))].sort();
export const CATEGORIES = [...new Set(CRAFTS.map((c) => c.category))].sort();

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
