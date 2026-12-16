/**
 * Melas list, city meets organised by patrons, and invites to named artisans.
 * Melas are read straight from the database (anyone may read them); meets and invites go
 * through the `api` function, which checks the caller, takes daily slots and sends notifications.
 */
import { MELAS_BUNDLED, type Mela } from '@/data/melas';
import { api } from './api';
import { config } from './config';
import { readSaved, save } from './offline';
import { supabase } from './supabase';

export async function loadMelas(): Promise<Mela[]> {
  if (config.demoMode) return MELAS_BUNDLED;
  const { data, error } = await supabase.from('melas')
    .select('id, name, place, state, recurs, usual_month, starts_on, ends_on, dates_confirmed, about, link, image, pahun_artisans')
    .order('starts_on', { ascending: true, nullsFirst: false }).limit(200);
  // No internet or nothing yet: the last list this phone saw, else the one built into the app.
  if (error || !data?.length) return (await readSaved<Mela[]>('melas')) ?? MELAS_BUNDLED;
  const list: Mela[] = data.map((r) => ({
    id: r.id, name: r.name, place: r.place, state: r.state, recurs: r.recurs === 'once' ? 'once' : 'yearly', usualMonth: r.usual_month,
    startsOn: r.starts_on, endsOn: r.ends_on, confirmed: r.dates_confirmed, about: r.about, link: r.link, image: r.image, pahunArtisans: r.pahun_artisans,
  }));
  save('melas', list);
  return list;
}

export type CityMeet = {
  id: string;
  host_name: string;
  city: string;
  title: string;
  venue: string;
  starts_at: string;
  pass_inr: number;
  seats: number;
  artisan_name: string;
  about: string;
  going: number;
  mine: boolean;
  imGoing: boolean;
};

export const listMeets = (city: string) => api<{ meets: CityMeet[] }>(`/meets?city=${encodeURIComponent(city)}`).then((r) => r.meets);
export const organiseMeet = (m: { city: string; title: string; venue: string; startsAt: string; passInr: number; seats: number; about: string; artisanId?: string }) =>
  api<{ meet: CityMeet }>('/meets', { body: m }).then((r) => r.meet);
export const setGoing = (id: string, going: boolean) => api(`/meets/${id}/rsvp`, { method: going ? 'POST' : 'DELETE' });
export const inviteArtisan = (i: { artisanId: string; city: string; coversTravel: boolean; coversStay: boolean; note: string }) => api('/invites', { body: i });

export type ArtisanPick = { id: string; name: string; craft: string; state: string; avatar?: string };
export const listArtisans = () => api<{ artisans: ArtisanPick[] }>('/artisans').then((r) => r.artisans);
