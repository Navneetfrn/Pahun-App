/**
 * Tagging: every artisan is tagged by craft, state and cause, so a patron can find someone
 * to support for their own reasons: a craft they love, their home state, women-led work.
 * Some causes come from the craft itself (GI-tagged, endangered).
 */
import { craftById, type Cause } from './crafts';
import { ARTISANS, type Artisan } from './sample';

export function causesOf(a: Artisan): Cause[] {
  const c = craftById(a.craft);
  const out = new Set<Cause>(a.causes);
  if (c?.gi === 'yes') out.add('gi');
  if (c?.sc === 'r') out.add('endangered');
  return [...out];
}

export type ArtisanFilter = { craft?: string; state?: string; cause?: Cause; category?: string };

export function findArtisans(f: ArtisanFilter): Artisan[] {
  return Object.values(ARTISANS).filter((a) => {
    const c = craftById(a.craft);
    if (f.craft && a.craft !== f.craft) return false;
    if (f.state && a.state !== f.state) return false;
    if (f.category && c?.category !== f.category) return false;
    if (f.cause && !causesOf(a).includes(f.cause)) return false;
    return true;
  });
}

/** Sample "on Pahun" count shown on craft tiles. */
export const artisanCount = (craftId: string) => findArtisans({ craft: craftId }).length;
