/**
 * Sends an artisan's new work to the Pahun team's review queue (Supabase Edge Function
 * `submit`, see supabase/functions/submit). Staff tidy it in the admin panel, then publish.
 */
import { config } from './config';
import { accessToken } from './supabase';

export type NewWork = {
  /** Kept for the demo; the server uses the signed-in artisan, never these. */
  artisanId?: string;
  artisanName?: string;
  lang?: string;
  title: string;
  story?: string;
  price?: number;
  mode?: string;
  tell?: boolean;
  /** data:image/jpeg;base64,… */
  photos: string[];
};

export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export async function submitForReview(work: NewWork) {
  if (!config.supabaseUrl) throw new Error('Uploads are not connected yet');
  const token = await accessToken();
  if (!token) throw new Error('Please sign in again to upload');
  const { artisanId: _a, artisanName: _n, ...rest } = work;
  const res = await fetch(`${config.supabaseUrl}/functions/v1/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: config.supabaseAnonKey, Authorization: `Bearer ${token}` },
    body: JSON.stringify(rest),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
  if (!res.ok) throw new Error(data.error ?? 'Could not send. Please try again.');
  return data as { id: string; status: 'pending' };
}
