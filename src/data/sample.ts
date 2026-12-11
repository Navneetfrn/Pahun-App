/**
 * Sample content carried over from prototype v4.
 * In production these come from the Pahun API (see src/services/api.ts). Artisans, prices
 * and counts on commerce screens are sample content; Learn-guide figures are published
 * estimates from different years (see project notes).
 */
import type { ImgKey } from './images';

export type Artisan = {
  id: string;
  name: string;
  role: string;
  state: string;
  loc: string;
  village: string;
  years: number;
  img: ImgKey;
  av: ImgKey;
  followers: string;
  craft: string;
  slug: string; // share link: pahun.in/<slug>
  lang: string;
  story: string;
  origin: string;
  awards: [string, string][];
};

export type Product = {
  id: string;
  name: string;
  by: string;
  inr: number;
  img: ImgKey;
  gi: boolean;
  dims: string;
  days: number;
  mat: string;
  detail: string;
  why: string;
  sym: [string, string][];
  timeline: [string, string][];
};

export type CraftStatus = 'g' | 'm' | 'r';
export type Craft = {
  id: string;
  name: string;
  region: string;
  state: string;
  img?: ImgKey;
  status: string;
  sc: CraftStatus;
  gi: string;
  count: string;
  onPahun: number;
};

export const ARTISANS: Record<string, Artisan> = {
  ananya: {
    id: 'ananya', name: 'Ananya Devi', role: 'Master Mithila & Madhubani artist', state: 'Bihar', loc: 'Madhubani, Bihar, India', village: 'Ranti, Madhubani', years: 32,
    img: 'ananya_hero', av: 'ananya_av', followers: '12.4k', craft: 'madhubani', slug: 'ananya', lang: 'Maithili',
    story: 'Carrying forward Mithila traditions passed down through generations. Ananya paints the Tree of Life using bamboo twigs, natural leaf and petal dyes on handmade, cow-dung washed paper.',
    origin: 'Mithila painting began on the mud walls of homes in the Mithila region, painted by women for weddings and festivals. In the 1960s artists moved the work onto paper, and it is now practised across Madhubani and Darbhanga districts.',
    awards: [['State award for Madhubani painting', 'Sample entry until a certificate is uploaded'], ['Surajkund Mela, best stall', 'Sample entry']],
  },
  rameshwar: {
    id: 'rameshwar', name: 'Rameshwar Lal', role: 'Blue pottery master', state: 'Rajasthan', loc: 'Jaipur, Rajasthan, India', village: 'Kot Jewar, Jaipur', years: 27,
    img: 'rameshwar_pottery', av: 'rameshwar_av', followers: '6.1k', craft: 'bluepottery', slug: 'rameshwar', lang: 'Hindi',
    story: 'Rameshwar shapes quartz-stone paste rather than clay, paints cobalt and copper oxide floral patterns by hand and fires each piece at low temperature.',
    origin: 'Jaipur blue pottery arrived through Persian and Mughal influence and was revived in the 20th century. It uses a quartz paste with no clay, which makes it fragile and slow to make.',
    awards: [['Master craftsperson recognition', 'Sample entry']],
  },
  sita: {
    id: 'sita', name: 'Sita Bai', role: 'Warli painter', state: 'Maharashtra', loc: 'Dahanu, Maharashtra', village: 'Dahanu', years: 19,
    img: 'm3', av: 'sita_av', followers: '3.2k', craft: 'madhubani', slug: 'sita', lang: 'Marathi',
    story: 'Sita paints Warli scenes of harvest and dance in rice-paste white on earth-red grounds.',
    origin: 'Warli painting comes from the Warli community in the hills of the Sahyadri range.',
    awards: [],
  },
};

export const PRODUCTS: Record<string, Product> = {
  tree: {
    id: 'tree', name: 'Tree of Life Madhubani painting', by: 'ananya', inr: 12000, img: 'tree', gi: true, dims: '22 × 15 in', days: 12, mat: '100% handcrafted · natural dyes',
    detail: 'Hand-painted with natural mineral pigments on handmade cotton paper by Ananya Devi.',
    why: '"My grandmother painted this tree on our wall when I was born. I paint it for families who want something that grows with them."',
    sym: [['Tree', 'Life, family and continuity'], ['Peacocks', 'Love and good fortune'], ['Fish at the roots', 'Fertility and abundance'], ['Double border', 'Protection of the home']],
    timeline: [['Day 1', 'Paper washed with cow dung and dried in the sun'], ['Days 2–3', 'Outline drawn freehand with a bamboo nib'], ['Days 4–9', 'Colours from turmeric, indigo, flowers and soot'], ['Days 10–12', 'Fine line work, double border and signing']],
  },
  radha: {
    id: 'radha', name: 'Radha Krishna canvas', by: 'ananya', inr: 8500, img: 'radha', gi: true, dims: '18 × 18 in', days: 9, mat: 'Handcrafted · acrylic and natural dyes',
    detail: 'Painted on stretched canvas in the Bharni style.', why: '"Radha and Krishna are painted at every Mithila wedding."',
    sym: [['Lotus', 'Purity'], ['Flute', 'Divine call']], timeline: [['Days 1–9', 'Outline, fill and border']],
  },
  stole: {
    id: 'stole', name: 'Kachni-style silk stole', by: 'ananya', inr: 4200, img: 'stole', gi: false, dims: '72 × 22 in', days: 6, mat: 'Hand-painted tussar silk',
    detail: 'Fine Kachni line work painted on tussar silk.', why: '"I wanted the painting to travel with you."',
    sym: [['Fish border', 'Abundance']], timeline: [['Days 1–6', 'Silk washed, outlined and painted']],
  },
  vase: {
    id: 'vase', name: 'Blue pottery vase pair', by: 'rameshwar', inr: 3750, img: 'rameshwar_pottery', gi: true, dims: '10 in and 7 in', days: 8, mat: 'Quartz paste · cobalt glaze',
    detail: 'Hand-thrown quartz paste, hand-painted with cobalt oxide.', why: '"My father taught me this pattern."',
    sym: [['Vines', 'Growth']], timeline: [['Days 1–8', 'Shaped, dried, painted, fired']],
  },
};

export const CRAFTS: Craft[] = [
  { id: 'madhubani', name: 'Madhubani painting', region: 'Madhubani, Bihar', state: 'Bihar', img: 'tree', status: 'Widely practised', sc: 'g', gi: 'GI 2007 (application 37)', count: 'No reliable count', onPahun: 212 },
  { id: 'pattachitra', name: 'Pattachitra', region: 'Raghurajpur, Odisha', state: 'Odisha', img: 'c_patta', status: 'Practised, small cluster', sc: 'm', gi: 'GI tagged', count: 'About 875 artists in 160 families', onPahun: 124 },
  { id: 'kalamkari', name: 'Kalamkari textiles', region: 'Srikalahasti, Andhra Pradesh', state: 'Andhra Pradesh', img: 'c_kalam', status: 'Practised', sc: 'g', gi: 'GI tagged', count: 'No reliable count', onPahun: 89 },
  { id: 'bluepottery', name: 'Blue pottery', region: 'Jaipur, Rajasthan', state: 'Rajasthan', img: 'c_blue', status: 'Vulnerable', sc: 'm', gi: 'GI 2008', count: 'About 250 artisans in the main cluster', onPahun: 40 },
  { id: 'dhokra', name: 'Dhokra metalcraft', region: 'Bastar, Chhattisgarh', state: 'Chhattisgarh', img: 'c_dhokra', status: 'Declining', sc: 'm', gi: 'GI 2014', count: 'No reliable count', onPahun: 61 },
  { id: 'channapatna', name: 'Channapatna toys', region: 'Channapatna, Karnataka', state: 'Karnataka', img: 'c_channa', status: 'Declining', sc: 'm', gi: 'GI tagged', count: 'About 1,500 active of 2,500 registered; once 9,000–10,000', onPahun: 38 },
  { id: 'bidri', name: 'Bidriware', region: 'Bidar, Karnataka', state: 'Karnataka', status: 'Endangered', sc: 'r', gi: 'GI 2006', count: 'About 150–500 artisans', onPahun: 12 },
  { id: 'moradabad', name: 'Moradabad metal craft', region: 'Moradabad, Uttar Pradesh', state: 'Uttar Pradesh', status: 'Declining', sc: 'm', gi: 'GI 2013 (application 161)', count: 'About 2.5 lakh artisans and workers, down from 5 lakh+', onPahun: 27 },
  { id: 'rogan', name: 'Rogan painting', region: 'Nirona, Kutch, Gujarat', state: 'Gujarat', status: 'Critically endangered', sc: 'r', gi: 'GI status not confirmed', count: 'One extended family (the Khatri family)', onPahun: 0 },
];

export type Patron = { name: string; badge: string; av: ImgKey; text: string; city: string };
export const PATRONS: Patron[] = [
  { name: 'Rohit Verma', badge: 'Elite patron', av: 'rohit', text: 'Shared 42 crafts · 18.5k views', city: 'Bengaluru chapter' },
  { name: 'Dr. Priya Sen', badge: 'Heritage champion', av: 'priya', text: 'Shared Madhubani art on Instagram · 12k reach', city: 'Delhi' },
  { name: 'Karan Nair', badge: 'Art advocate', av: 'karan', text: 'Shared blue pottery on WhatsApp and X', city: 'Mumbai' },
  { name: 'Sneha Rao', badge: 'Patron', av: 'sneha', text: 'Shared Pochampally Ikat', city: 'Hyderabad' },
  { name: 'Maya Sharma', badge: 'Heritage guardian', av: 'maya', text: 'Shared 12 times · 24.8k people reached', city: 'Bengaluru' },
];

export type Video = { img: ImgKey; label: string; title: string; meta: string; kind: 'b' | 'h' | 'l' };
export const VIDEOS: Video[] = [
  { img: 'v1', label: 'Video 1', title: 'History of Ikat & natural dyeing', meta: '14 min', kind: 'b' },
  { img: 'v2', label: 'Video 2', title: 'Preparation of silk threads & warp', meta: '22 min', kind: 'b' },
  { img: 'v3', label: 'Video 3', title: 'Creating the geometric design', meta: '18 min', kind: 'h' },
  { img: 'v4', label: 'Live masterclass', title: 'Madhubani freehand borders', meta: 'Tomorrow, 4 PM · with Ananya Devi', kind: 'l' },
];

export type Mela = { img: ImgKey; name: string; dates: string; text: string };
export const MELAS: { ongoing: Mela[]; upcoming: Mela[] } = {
  ongoing: [
    { img: 'm2', name: 'Dilli Haat Crafts Bazaar, Delhi', dates: 'Ongoing until 20 Dec', text: 'Meet 12 master potters & weavers' },
    { img: 'm1', name: 'Shilpgram Utsav, Udaipur', dates: '21–30 Dec', text: '18 Pahun artisans live' },
  ],
  upcoming: [
    { img: 'm3', name: 'Kala Ghoda Arts Festival, Mumbai', dates: 'Jan 2027', text: 'Meet & buy direct' },
    { img: 'mela_hero', name: 'Surajkund International Crafts Mela', dates: '1–15 Feb 2027', text: '38 Pahun artisans exhibiting' },
    { img: 'm1', name: 'Pushkar Craft Mela, Rajasthan', dates: 'Nov 2027', text: '24 Pahun artisans expected' },
  ],
};

export const CITIES: Record<string, { venue: string; host: string; featuring: string; attending: number }> = {
  Bengaluru: { venue: 'Karnataka Chitrakala Parishath', host: 'Pahun Patron Community Bengaluru', featuring: 'Master weaver Rameshwar Lal & 4 Odisha Pattachitra artists', attending: 32 },
  Mumbai: { venue: 'Artisans Centre, Kala Ghoda', host: 'Pahun Patron Community Mumbai', featuring: 'Rameshwar Lal (Jaipur blue pottery)', attending: 21 },
  Delhi: { venue: 'Dilli Haat, INA', host: 'Pahun Patron Community Delhi', featuring: 'Ananya Devi & 3 Madhubani painters', attending: 48 },
  Pune: { venue: 'Community meet, Koregaon Park', host: 'Pahun Patron Community Pune', featuring: 'Sita Bai (Warli painting)', attending: 14 },
};

export type ArtisanOrder = { id: string; product: string; patron: string; stage: 0 | 1 | 2 };
export const SAMPLE_ARTISAN_ORDERS: ArtisanOrder[] = [
  { id: 'PH-2041', product: 'tree', patron: 'Maya Sharma', stage: 1 },
  { id: 'PH-2038', product: 'radha', patron: 'Rohit Verma', stage: 0 },
  { id: 'PH-2031', product: 'stole', patron: 'Sneha Rao', stage: 2 },
];

export const craftById = (id: string) => CRAFTS.find((c) => c.id === id);
export const artisanBySlug = (slug: string) => Object.values(ARTISANS).find((a) => a.slug === slug.toLowerCase());

/** Patrons following the signed-in artisan (sample). */
export const FOLLOWERS: { patron: Patron; since: string; shares: number }[] = [
  { patron: PATRONS[4], since: 'Mar 2026', shares: 12 },
  { patron: PATRONS[0], since: 'Jan 2026', shares: 9 },
  { patron: PATRONS[1], since: 'Jun 2026', shares: 6 },
  { patron: PATRONS[2], since: 'Aug 2026', shares: 3 },
  { patron: PATRONS[3], since: 'Nov 2026', shares: 1 },
];

/** Updates from artisans, shown to the patrons who follow them. */
export type Update = { id: string; artisan: string; kind: 'work' | 'fair' | 'live' | 'class'; text: string; img: ImgKey; product?: string; when: string };
export const UPDATES: Update[] = [
  { id: 'u1', artisan: 'ananya', kind: 'work', text: 'New: Tree of Life painting', img: 'tree', product: 'tree', when: '2h' },
  { id: 'u2', artisan: 'rameshwar', kind: 'fair', text: 'At Surajkund, stall B-42', img: 'mela_hero', when: '1d' },
  { id: 'u3', artisan: 'ananya', kind: 'class', text: 'Beginners class opens in January', img: 'v4', when: '3d' },
  { id: 'u4', artisan: 'sita', kind: 'work', text: 'New Warli harvest scene', img: 'm3', when: '5d' },
];
