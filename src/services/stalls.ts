/**
 * QR stickers on artisans' stalls: https://pahun.in/q/<code>. Staff print them before a mela and
 * link each one to the artisan at the stall (admin.pahun.in/ops > QR stickers). Opening one
 * counts the scan and says whose stall it is.
 */
import { config } from './config';
import { supabase } from './supabase';

export type LiveArtisan = {
  id: string;
  slug: string;
  name: string;
  craft: string | null;
  village: string | null;
  state: string | null;
  bio: string | null;
  avatar: string | null;
  verified: boolean;
  followers: number;
  /** Hosts village stays. */
  hosts?: boolean;
};
// 'unused' also covers a well-formed code that was never printed (no number then), so nobody can
// find the free stickers by guessing codes.
export type StallScan = { status: 'linked'; number: number; artisan: LiveArtisan } | { status: 'unused'; number?: number } | { status: 'unknown' };

export const STALL_CODE = /^[A-HJ-KM-NP-Z2-9]{6}$/;

/** Artisans already fetched (by id and slug), so the page opens at once after a scan. */
const seen = new Map<string, LiveArtisan>();
export const remember = (a: LiveArtisan) => {
  seen.set(a.id, a);
  seen.set(a.slug, a);
};

export async function openStallCode(raw: string): Promise<StallScan> {
  const code = raw.toUpperCase();
  if (!STALL_CODE.test(code)) return { status: 'unknown' };
  if (config.demoMode) {
    // Demo: codes starting with Z are stickers not linked yet; any other opens a sample artisan.
    if (code.startsWith('Z')) return { status: 'unused', number: 12 };
    return {
      status: 'linked',
      number: 1,
      artisan: {
        id: 'ananya',
        slug: 'ananya',
        name: 'Ananya Devi',
        craft: 'Madhubani painting',
        village: 'Ranti',
        state: 'Bihar',
        bio: null,
        avatar: null,
        verified: true,
        followers: 1840,
      },
    };
  }
  const { data, error } = await supabase.rpc('stall_code_open', { p_code: code });
  if (error) throw new Error('Could not open this sticker. Check your internet and try again.');
  const r = data as StallScan;
  if (r.status === 'linked') remember(r.artisan);
  return r;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A public artisan page from the database, by id or page name (slug). Null if there is none. */
export async function loadArtisan(idOrSlug: string): Promise<LiveArtisan | null> {
  const hit = seen.get(idOrSlug);
  if (hit) return hit;
  if (config.demoMode) return null;
  const { data, error } = await supabase
    .from('artisans')
    .select('id, slug, name, craft, village, state, bio, avatar, verified, followers, hosts')
    .eq(UUID.test(idOrSlug) ? 'id' : 'slug', idOrSlug)
    .maybeSingle();
  if (error) throw new Error('Could not load this page. Check your internet and try again.');
  if (data) remember(data as LiveArtisan);
  return (data as LiveArtisan) ?? null;
}

/**
 * App store links for people who scan a sticker in the browser. Empty = not in that store yet, and
 * the button is hidden (Pahun is not on Google Play yet; set the variable once it is live there).
 */
export const storeLinks = {
  android: process.env.EXPO_PUBLIC_PLAY_STORE_URL || '',
  ios: process.env.EXPO_PUBLIC_APP_STORE_URL || '',
};
