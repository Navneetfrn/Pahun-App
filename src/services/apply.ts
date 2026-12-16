/**
 * A new artisan's application (Supabase Edge Function `apply`). It makes their page, hidden until
 * staff check them and approve it in the admin panel (Partners & approvals). Signed in, so no
 * robot check. One application per account: the server keeps the first.
 */
import { isNetworkError, OFFLINE_MSG } from './api';
import { config } from './config';
import { loadMyProfile } from './auth';
import { accessToken } from './supabase';

export type ApplyResult = 'sent' | 'needs-phone';

export async function applyAsArtisan(p: { craft: string; village: string }): Promise<ApplyResult> {
  if (config.demoMode) return 'sent';
  const me = await loadMyProfile();
  if (!me) throw new Error('Please sign in again');
  if (!me.mobile) return 'needs-phone';
  const token = await accessToken();
  let res: Response;
  try {
    res = await fetch(`${config.supabaseUrl}/functions/v1/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: config.supabaseAnonKey, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({
        type: 'artisan',
        name: me.name,
        phone: me.mobile,
        city: p.village || me.city,
        state: me.state,
        details: { craft: p.craft, village: p.village },
        source: 'app',
      }),
    });
  } catch (e) {
    throw new Error(isNetworkError(e) ? OFFLINE_MSG : 'Could not send. Try again.');
  }
  if (res.ok) return 'sent';
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  // "We already have your application" counts as sent.
  if (res.status === 429 && /already/i.test(body?.error ?? '')) return 'sent';
  throw new Error(body?.error || 'Could not send. Try again.');
}
