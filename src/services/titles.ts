/**
 * Patron titles (Explorer to Custodian, 25 in all). Patrons see only their title and one gentle
 * nudge toward the next; points, rules and daily caps live on the server (Pahun-Admin migration
 * 20261214100000_patron_titles.sql). Following an artisan is counted by the database itself;
 * shares and videos are reported here and checked, capped and de-duplicated on the server.
 */
import { config } from './config';
import { supabase } from './supabase';

export type NudgeAction = 'explore' | 'share' | 'learn' | 'bring' | null;
export type MyTitle = {
  level: number;
  title: string;
  tier: string;
  next: string | null;
  nudge: { text: string; action: NudgeAction; state?: string };
};

const DEMO: MyTitle = {
  level: 7,
  title: 'Keeper of Looms',
  tier: 'Connoisseur',
  next: 'Keeper of Kilns',
  nudge: { text: 'Follow an artisan from Odisha and you’re closer to becoming Keeper of Kilns.', action: 'explore', state: 'Odisha' },
};

export const STARTER: MyTitle = {
  level: 1,
  title: 'Curious Explorer',
  tier: 'Explorer',
  next: 'Craft Admirer',
  nudge: { text: 'Follow an artisan whose work you love to become a Craft Admirer.', action: 'explore' },
};

export async function getMyTitle(): Promise<MyTitle | null> {
  if (config.demoMode) return DEMO;
  const { data, error } = await supabase.rpc('my_title');
  if (error || !data) return null;
  return data as MyTitle;
}

/** A share sheet or share link was opened. `target` like `artisan:<id>`. Never throws. */
export function recordShare(target: string) {
  if (config.demoMode) return;
  supabase.rpc('record_share', { p_target: target }).then(() => null, () => null);
}

/** A craft video was opened to watch. Counted once per video. Never throws. */
export function recordWatch(videoId: string) {
  if (config.demoMode) return;
  supabase.rpc('record_watch', { p_video: videoId }).then(() => null, () => null);
}
