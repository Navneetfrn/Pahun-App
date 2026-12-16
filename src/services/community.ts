/**
 * Patron titles, step 3: bringing an artisan onto Pahun, thank-you notes from artisans, and
 * patrons' words of support on artisan pages. Points for each are awarded on the server
 * (Pahun-Admin migration 20261214120000_referrals_thanks_support.sql); none are shown here.
 */
import { api } from './api';
import { config } from './config';
import { supabase } from './supabase';

/* ---------- bring an artisan ---------- */
export async function inviteArtisan(a: { name: string; craft: string; village: string; phone: string }) {
  if (config.demoMode) return { id: `r${Date.now()}`, status: 'invited', joinUrl: 'https://pahun.in/join.html?as=artisan' };
  return api<{ id: string; status: string; joinUrl: string }>('/referrals', { body: a });
}

/* ---------- thank-you notes ---------- */
export type ThanksNote = { id: string; artisan: string; artisanId?: string; slug: string; note: string; at: string };
export type MyThanks = { notes: number; artisans: number; latest: ThanksNote[] };

const DEMO_THANKS: MyThanks = {
  notes: 3,
  artisans: 2,
  latest: [
    { id: 't1', artisan: 'Ananya Devi', slug: 'ananya', note: 'Your share brought me two new orders from Pune!', at: '2026-12-12T10:00:00Z' },
    { id: 't2', artisan: 'Rameshwar Lal', slug: 'rameshwar', note: 'Thank you for visiting my stall at Surajkund.', at: '2026-12-02T10:00:00Z' },
    { id: 't3', artisan: 'Ananya Devi', slug: 'ananya', note: '', at: '2026-11-20T10:00:00Z' },
  ],
};

export async function getMyThanks(): Promise<MyThanks> {
  if (config.demoMode) return DEMO_THANKS;
  const { data, error } = await supabase.rpc('my_thanks');
  if (error || !data) return { notes: 0, artisans: 0, latest: [] };
  return data as MyThanks;
}

/** Artisan: thank a follower or buyer (a real patron id from the followers list). */
export async function sendThanks(patronId: string, note: string) {
  if (config.demoMode) return;
  await api('/artisan/thanks', { body: { patronId, note } });
}

export type Follower = { id: string; name: string; since: string };
export async function myFollowers(): Promise<Follower[]> {
  if (config.demoMode) return [];
  return (await api<{ followers: Follower[] }>('/artisan/followers')).followers;
}

/* ---------- words of support ---------- */
export type SupportWords = { id: string; name: string; city: string | null; title: string; body: string; at: string };

const DEMO_WORDS: SupportWords[] = [
  { id: 'w1', name: 'Maya', city: 'Bengaluru', title: 'Keeper of Looms', at: '2026-12-10T10:00:00Z',
    body: 'I first saw her Tree of Life at a friend’s home and could not stop looking at the birds. Every line is drawn by hand with a bamboo nib, and you can feel the patience in it. Knowing that her mother and grandmother painted the same walls in Madhubani makes it feel like a family story hanging in my living room. Thank you for keeping this alive.' },
];

export async function supportFor(artisan: string): Promise<SupportWords[]> {
  if (config.demoMode) return artisan === 'ananya' ? DEMO_WORDS : [];
  const { data, error } = await supabase.rpc('support_for', { p_artisan: artisan });
  if (error || !data) return [];
  return data as SupportWords[];
}

/** Patron: write or edit words of support (50 to 100 words). Returns 'pending' or 'held'. */
export async function writeSupport(artisan: string, body: string) {
  if (config.demoMode) return 'pending';
  return (await api<{ status: 'pending' | 'held' }>(`/artisans/${encodeURIComponent(artisan)}/support`, { body: { body } })).status;
}

export type MyWords = { id: string; body: string; status: 'pending' | 'published' | 'hidden'; updated_at: string; name: string; city: string };

/** Artisan: words of support about me, waiting and shown. */
export async function supportAboutMe(): Promise<MyWords[]> {
  if (config.demoMode) return [
    { id: 'w2', status: 'pending', updated_at: '2026-12-13T10:00:00Z', name: 'Rohit Verma', city: 'Pune', body: DEMO_WORDS[0].body },
  ];
  return (await api<{ messages: MyWords[] }>('/artisan/support')).messages;
}

export async function decideSupport(id: string, action: 'show' | 'hide') {
  if (config.demoMode) return;
  await api(`/artisan/support/${id}`, { body: { action } });
}

export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
