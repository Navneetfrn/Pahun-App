/**
 * Craft fairs (melas) across India. Most come back every year, so a mela stays on the list after
 * it ends; Pahun staff type in next year's dates in the admin panel (Melas page) and the app
 * reads them from the `melas` table. This bundled copy is the same starting list, used offline
 * and in the demo.
 */
import type { ImgKey } from './images';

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
  ({ id, name, place, state, recurs: 'yearly', usualMonth, startsOn, endsOn, confirmed, about, link: '', image, pahunArtisans });

export const MELAS_BUNDLED: Mela[] = [
  m('surajkund', 'Surajkund International Crafts Mela', 'Faridabad', 'Haryana', 2, '2027-02-01', '2027-02-15', 'mela_hero', 38, 'India’s biggest crafts fair, with a partner state and country each year.'),
  m('shilpgram', 'Shilpgram Utsav', 'Udaipur', 'Rajasthan', 12, '2026-12-21', '2026-12-30', 'm1', 18, 'Ten days of crafts and folk music in the craft village at Udaipur.', true),
  m('dillihaat', 'Dilli Haat Crafts Bazaar', 'Delhi', 'Delhi', 12, '2026-12-01', '2026-12-20', 'm2', 12, 'Fortnight stalls by master craftspeople, open all year round.', true),
  m('kalaghoda', 'Kala Ghoda Arts Festival', 'Mumbai', 'Maharashtra', 2, null, null, 'm3', 0, 'Nine days of art, crafts and talks in Mumbai’s art district.'),
  m('taj', 'Taj Mahotsav', 'Agra', 'Uttar Pradesh', 2, '2027-02-18', '2027-02-27', 'm1', 0, 'Crafts, food and music at Shilpgram near the Taj Mahal.'),
  m('hornbill', 'Hornbill Festival', 'Kisama', 'Nagaland', 12, '2027-12-01', '2027-12-10', 'm2', 0, 'Crafts of the Naga tribes at the Heritage Village.'),
  m('rann', 'Rann Utsav', 'Dhordo, Kutch', 'Gujarat', 11, null, null, 'm3', 0, 'Kutch embroidery, Ajrakh and Rogan in the tent city on the white desert.'),
  m('pushkar', 'Pushkar Fair', 'Pushkar', 'Rajasthan', 11, null, null, 'm1', 24, 'The Kartik fair, with leather, textiles and silver from across Rajasthan.'),
  m('iitf', 'India International Trade Fair', 'Delhi', 'Delhi', 11, '2027-11-14', '2027-11-27', 'm2', 0, 'State pavilions at Bharat Mandapam, each with its own crafts.'),
  m('balijatra', 'Bali Jatra', 'Cuttack', 'Odisha', 11, null, null, 'm3', 0, 'Odisha’s great fair on the Mahanadi, with Pattachitra and silver filigree.'),
  m('lucknow', 'Lucknow Mahotsav', 'Lucknow', 'Uttar Pradesh', 11, null, null, 'm1', 0, 'Chikankari, zardozi and Awadhi food.'),
  m('hampi', 'Hampi Utsav', 'Hampi', 'Karnataka', 1, null, null, 'm2', 0, 'Karnataka’s festival among the ruins, with crafts stalls.'),
  m('dastkar', 'Dastkar Nature Bazaar', 'Delhi', 'Delhi', 10, null, null, 'm3', 0, 'Crafts groups from every state, at the Kisan Haat in Andheria Modh.'),
  m('kullu', 'Kullu Dussehra', 'Kullu', 'Himachal Pradesh', 10, null, null, 'm1', 0, 'A week-long fair with Kullu shawls and woollens.'),
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const today = () => new Date().toISOString().slice(0, 10);

/** "1–15 Feb 2027", "28 Jan – 3 Feb 2027" or "Usually in Feb". */
export function melaDates(x: Mela) {
  if (!x.startsOn || (x.endsOn ?? x.startsOn) < today()) return x.usualMonth ? `Usually in ${MONTHS[x.usualMonth - 1]}` : 'Dates soon';
  const a = new Date(`${x.startsOn}T00:00:00`);
  const b = new Date(`${x.endsOn ?? x.startsOn}T00:00:00`);
  const y = b.getFullYear();
  if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]} ${y}`;
  return `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]} ${y}`;
}

export const isOn = (x: Mela) => !!x.startsOn && x.startsOn <= today() && (x.endsOn ?? x.startsOn) >= today();
export const isUpcoming = (x: Mela) => !!x.startsOn && x.startsOn > today();

/** Every-year list, starting from this month: what's coming round next comes first. */
export function byNextMonth(list: Mela[]) {
  const now = new Date().getMonth() + 1;
  const key = (x: Mela) => (x.usualMonth ? (x.usualMonth - now + 12) % 12 : 12);
  return [...list].filter((x) => x.recurs === 'yearly').sort((a, b) => key(a) - key(b) || a.name.localeCompare(b.name));
}
