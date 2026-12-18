/**
 * Craft fairs (melas) across India. Most come back every year, so a mela stays on the list after
 * it ends; Pahun staff type in next year's dates in the admin panel (Melas page) and the app
 * reads them from the `melas` table. This bundled copy is the same starting list, used offline
 * and in the demo. One-off events (exhibitions, craft weeks) have recurs 'once': they show under
 * Now or Upcoming by their dates and move to Past by themselves the day after they end.
 */
import { config } from '@/services/config';
import type { ImgKey } from './images';
import { fmtDateRange, localISODate, MONTHS } from '@/lib/format';

export type Mela = {
  id: string;
  name: string;
  place: string;
  state: string;
  recurs: 'yearly' | 'once';
  /** 1–12: the month it is usually held, shown until next dates are known. */
  usualMonth: number | null;
  /** ISO dates (YYYY-MM-DD) of the next or current edition, when known. */
  startsOn: string | null;
  endsOn: string | null;
  /** Staff checked the dates with the organiser; otherwise they are the usual dates ("expected"). */
  confirmed: boolean;
  about: string;
  link: string;
  /** Bundled image key, or an https address. */
  image: string;
  pahunArtisans: number;
};

const m = (id: string, name: string, place: string, state: string, usualMonth: number, startsOn: string | null, endsOn: string | null, image: ImgKey, pahunArtisans: number, about: string, confirmed = false): Mela =>
  ({ id, name, place, state, recurs: 'yearly', usualMonth, startsOn, endsOn, confirmed, about, link: '', image, pahunArtisans: config.demoMode ? pahunArtisans : 0 });
// Artisan counts above are the demo's; a real build shows none until the server has real ones.
const once = (id: string, name: string, place: string, state: string, startsOn: string, endsOn: string, image: ImgKey, about: string, link = ''): Mela =>
  ({ id, name, place, state, recurs: 'once', usualMonth: null, startsOn, endsOn, confirmed: true, about, link, image, pahunArtisans: 0 });

export const MELAS_BUNDLED: Mela[] = [
  m('surajkund', 'Surajkund International Crafts Mela', 'Faridabad', 'Haryana', 2, '2027-02-01', '2027-02-15', 'mela_surajkund', 38, 'India’s biggest crafts fair, with a partner state and country each year.'),
  m('shilpgram', 'Shilpgram Utsav', 'Udaipur', 'Rajasthan', 12, '2026-12-21', '2026-12-30', 'mela_shilpgram', 18, 'Ten days of crafts and folk music in the craft village at Udaipur.', true),
  m('dillihaat', 'Dilli Haat Crafts Bazaar', 'Delhi', 'Delhi', 12, '2026-12-01', '2026-12-20', 'mela_dillihaat', 12, 'Fortnight stalls by master craftspeople, open all year round.', true),
  m('kalaghoda', 'Kala Ghoda Arts Festival', 'Mumbai', 'Maharashtra', 2, null, null, 'mela_kalaghoda', 0, 'Nine days of art, crafts and talks in Mumbai’s art district.'),
  m('taj', 'Taj Mahotsav', 'Agra', 'Uttar Pradesh', 2, '2027-02-18', '2027-02-27', 'mela_taj', 0, 'Crafts, food and music at Shilpgram near the Taj Mahal.'),
  m('hornbill', 'Hornbill Festival', 'Kisama', 'Nagaland', 12, '2027-12-01', '2027-12-10', 'mela_hornbill', 0, 'Crafts of the Naga tribes at the Heritage Village.'),
  m('rann', 'Rann Utsav', 'Dhordo, Kutch', 'Gujarat', 11, null, null, 'mela_rann', 0, 'Kutch embroidery, Ajrakh and Rogan in the tent city on the white desert.'),
  m('pushkar', 'Pushkar Fair', 'Pushkar', 'Rajasthan', 11, null, null, 'mela_pushkar', 24, 'The Kartik fair, with leather, textiles and silver from across Rajasthan.'),
  m('iitf', 'India International Trade Fair', 'Delhi', 'Delhi', 11, '2027-11-14', '2027-11-27', 'mela_iitf', 0, 'State pavilions at Bharat Mandapam, each with its own crafts.'),
  m('balijatra', 'Bali Jatra', 'Cuttack', 'Odisha', 11, null, null, 'mela_balijatra', 0, 'Odisha’s great fair on the Mahanadi, with Pattachitra and silver filigree.'),
  m('lucknow', 'Lucknow Mahotsav', 'Lucknow', 'Uttar Pradesh', 11, null, null, 'mela_lucknow', 0, 'Chikankari, zardozi and Awadhi food.'),
  m('hampi', 'Hampi Utsav', 'Hampi', 'Karnataka', 1, null, null, 'mela_hampi', 0, 'Karnataka’s festival among the ruins, with crafts stalls.'),
  m('dastkar', 'Dastkar Nature Bazaar', 'Delhi', 'Delhi', 10, null, null, 'mela_dastkar', 0, 'Crafts groups from every state, at the Kisan Haat in Andheria Modh.'),
  once('mithila-doyennes', 'Doyennes of Mithila Painting', 'National Museum, Delhi', 'Delhi', '2026-12-04', '2027-03-21', 'mela_mithila',
    'From mud walls to paper, 1970s: the women who took Mithila painting onto paper. India Biennale ’26, Ajanta Gallery, 1st floor, Janpath. 10 am to 9 pm.'),
  once('cottage-handicraft-week', 'Cottage Celebrating Handicraft Week', 'Cottage Emporium, Delhi', 'Delhi', '2026-12-08', '2026-12-14', 'mela_cottage',
    'A week celebrating handicrafts at the Cottage on Janpath: inlay, brass, carved wood and textiles from across India.'),
  m('kullu', 'Kullu Dussehra', 'Kullu', 'Himachal Pradesh', 10, null, null, 'mela_kullu', 0, 'A week-long fair with Kullu shawls and woollens.'),
];

/** Each mela's own picture: Pahun's photos where we have them, else an openly licensed photo of the craft it is known for. */
const PHOTO_BY_WORD: [RegExp, ImgKey][] = [
  [/surajkund/i, 'mela_surajkund'], [/shilpgram/i, 'mela_shilpgram'], [/dilli haat|delhi haat/i, 'mela_dillihaat'],
  [/kala ghoda/i, 'mela_kalaghoda'], [/taj/i, 'mela_taj'], [/hornbill/i, 'mela_hornbill'], [/rann/i, 'mela_rann'],
  [/pushkar/i, 'mela_pushkar'], [/trade fair|iitf/i, 'mela_iitf'], [/bali jatra/i, 'mela_balijatra'], [/lucknow/i, 'mela_lucknow'],
  [/hampi/i, 'mela_hampi'], [/dastkar|nature bazaar/i, 'mela_dastkar'], [/kullu/i, 'mela_kullu'],
  [/mithila/i, 'mela_mithila'], [/handicraft week|cottage/i, 'mela_cottage'],
];
/** The picture for a mela by its name (rows from the server carry only a generic image key). */
export const melaPhotoKey = (name: string): ImgKey | undefined => PHOTO_BY_WORD.find(([re]) => re.test(name))?.[1];

/** Who took each picture, for the Credits sheet. */
export const MELA_PHOTO_CREDITS: Record<string, string> = {
  dillihaat: 'Photo: Pahun team, Dilli Haat',
  iitf: 'Photo: Pahun team, Dilli Haat',
  dastkar: 'Photo: Pahun team, Dilli Haat',
  surajkund: 'Photo: Pahun team, Surajkund',
  kalaghoda: 'Photo: Kazarelth, CC BY 2.0, Wikimedia Commons',
  shilpgram: 'Photo: Unknown artist, Public domain, Wikimedia Commons',
  taj: 'Photo: Zarood, CC BY-SA 3.0, Wikimedia Commons',
  hornbill: 'Photo: RubyGoes, CC BY 2.0, Wikimedia Commons',
  rann: 'Photo: Jainamishra, CC BY 3.0, Wikimedia Commons',
  pushkar: 'Photo: Anildiggiwal, CC0, Wikimedia Commons',
  balijatra: 'Photo: ଆଶୁତୋଷ କର, CC BY-SA 3.0, Wikimedia Commons',
  lucknow: 'Photo: museado, CC0, Wikimedia Commons',
  hampi: 'Photo: Daderot, CC0, Wikimedia Commons',
  kullu: 'Photo: RubyGoes, CC BY 2.0, Wikimedia Commons',
  'mithila-doyennes': 'Photo: Pahun team, National Museum',
  'cottage-handicraft-week': 'Photo: Pahun team, Central Cottage Industries Emporium',
};

// The phone's own date, not UTC (in India, UTC is still "yesterday" until 5:30 am).
const today = () => localISODate();

/** "1–15 Feb 2027", "28 Jan – 3 Feb 2027" or "Usually in Feb". A one-off event keeps its own dates after it ends. */
export function melaDates(x: Mela) {
  if (x.recurs === 'once' && x.startsOn) return fmtDateRange(x.startsOn, x.endsOn ?? x.startsOn);
  if (!x.startsOn || (x.endsOn ?? x.startsOn) < today()) return x.usualMonth ? `Usually in ${MONTHS[x.usualMonth - 1]}` : 'Dates soon';
  return fmtDateRange(x.startsOn, x.endsOn ?? x.startsOn);
}

export const isOn = (x: Mela) => !!x.startsOn && x.startsOn <= today() && (x.endsOn ?? x.startsOn) >= today();
export const isUpcoming = (x: Mela) => !!x.startsOn && x.startsOn > today();
/** Its dates are over (the day after it ends). */
export const isPast = (x: Mela) => !!x.startsOn && (x.endsOn ?? x.startsOn) < today();

/** Past events, the one that ended last first. */
export const pastMelas = (list: Mela[]) =>
  list.filter(isPast).sort((a, b) => (b.endsOn ?? b.startsOn!).localeCompare(a.endsOn ?? a.startsOn!));

/** Every-year list, starting from this month: what's coming round next comes first. */
export function byNextMonth(list: Mela[]) {
  const now = new Date().getMonth() + 1;
  const key = (x: Mela) => (x.usualMonth ? (x.usualMonth - now + 12) % 12 : 12);
  return [...list].filter((x) => x.recurs === 'yearly').sort((a, b) => key(a) - key(b) || a.name.localeCompare(b.name));
}
