/**
 * Real artisans (not the demo's sample ones): the public list, their pieces, and who the signed-in
 * patron follows. Artisans show here once staff approve their page (artisans.visible).
 */
import { api } from './api';
import { config } from './config';
import { remember, type LiveArtisan } from './stalls';
import { supabase } from './supabase';

/** Approved artisans, most followed first, 50 at a time (`after` = the `next` of the page before). */
export async function listLiveArtisans(after?: string): Promise<{ artisans: LiveArtisan[]; next: string | null }> {
  if (config.demoMode) return { artisans: [], next: null };
  const r = await api<{ artisans: LiveArtisan[]; next: string | null }>(`/artisans${after ? `?after=${encodeURIComponent(after)}` : ''}`);
  r.artisans.forEach(remember);
  return r;
}

export type LiveWork = { id: string; title: string; story: string | null; priceInr: number; photo: string; stock: number };

/** Public address of a piece's photo (published by staff into the `content` bucket). */
const workPhoto = (p?: string) => (!p ? '' : /^https:\/\//.test(p) ? p : `${config.supabaseUrl}/storage/v1/object/public/content/${p}`);

/** An artisan's pieces on show, newest first (50). */
export async function loadWorks(artisanId: string): Promise<LiveWork[]> {
  if (config.demoMode) return [];
  const { data, error } = await supabase
    .from('works')
    .select('id, title, story, price_inr, photos, stock')
    .eq('artisan_id', artisanId)
    .eq('status', 'live')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error('Could not load the pieces. Check your internet and try again.');
  return (data ?? []).map((w) => ({ id: w.id, title: w.title, story: w.story, priceInr: w.price_inr, photo: workPhoto(w.photos?.[0]), stock: w.stock }));
}

/** Ids of the artisans the signed-in patron follows (newest first, up to 50). */
export async function myFollowing(): Promise<string[]> {
  if (config.demoMode) return [];
  return (await api<{ artisans: string[] }>('/me/following')).artisans;
}

/* ---------- social links (Instagram, YouTube…) ---------- */
type Socials = Record<string, string>;
const cleanSocials = (s: unknown): Socials =>
  s && typeof s === 'object' ? Object.fromEntries(Object.entries(s as Record<string, unknown>).filter(([k, v]) => k && typeof v === 'string' && v.trim()).slice(0, 12) as [string, string][]) : {};

/**
 * Saves the person's social links on the server, so they follow them to a new phone and show on
 * an artisan's public page. The phone keeps its own copy too, so a failure here loses nothing.
 */
export async function saveMySocials(links: Socials, role: 'patron' | 'artisan' | null) {
  if (config.demoMode) return;
  const { data: s } = await supabase.auth.getSession();
  const id = s.session?.user.id;
  if (!id) return;
  const socials = cleanSocials(links);
  const { error } = await supabase.from('profiles').update({ socials } as never).eq('id', id);
  if (error) throw new Error('Saved on this phone. Could not save online yet.');
  // An artisan's page shows them (the page row exists once they applied or linked a sticker).
  if (role === 'artisan') await supabase.from('artisans').update({ socials } as never).eq('id', id);
}

/** The person's own links from the server (empty if none, or not signed in). */
export async function loadMySocials(): Promise<Socials> {
  if (config.demoMode) return {};
  const { data: s } = await supabase.auth.getSession();
  const id = s.session?.user.id;
  if (!id) return {};
  const { data } = await supabase.from('profiles').select('socials' as never).eq('id', id).maybeSingle();
  return cleanSocials((data as { socials?: unknown } | null)?.socials);
}

/** An artisan's public links (empty if none). */
export async function loadArtisanSocials(artisanId: string): Promise<Socials> {
  if (config.demoMode) return {};
  const { data } = await supabase.from('artisans').select('socials' as never).eq('id', artisanId).maybeSingle();
  return cleanSocials((data as { socials?: unknown } | null)?.socials);
}
