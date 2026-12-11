/**
 * Sample content carried over from prototype v4.
 * In production these come from the Pahun API (see src/services/api.ts). Artisans, prices
 * and counts on commerce screens are sample content; Learn-guide figures are published
 * estimates from different years (see project notes).
 */
import type { Cause } from './crafts';
import type { ImgKey } from './images';

export { CRAFTS, craftById, type Craft, type CraftStatus } from './crafts';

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
  /** Primary craft id (content/crafts/index.json). */
  craft: string;
  /** Causes this artisan is tagged with, so patrons can find them. Craft and state are tags too. */
  causes: Cause[];
  /** Open to patron visits and homestays in their village. */
  hosts?: boolean;
  slug: string; // share link: pahun.in/<slug>
  lang: string;
  story: string;
  origin: string;
  /** [award, given by / year]. Shown on the profile; award winners get an "Award-winning" tag. */
  awards: [string, string][];
  /** The 1–2 minute story video: the artisan at work, telling how they started. */
  video?: { title: string; mins: number };
};

/** A recorded class an artisan teaches. Patrons open it with a small contribution to the artisan. */
export type Lesson = { id: string; title: string; mins: number; inr: number; free?: boolean };

/**
 * Recorded classes per artisan (sample). The first is a free preview. The amount shown is the
 * suggested contribution; the server sets the real amount when the payment is created.
 */
export const LESSONS: Record<string, Lesson[]> = {
  ananya: [
    { id: 'ananya-1', title: 'Making colours from flowers and soot', mins: 6, inr: 0, free: true },
    { id: 'ananya-2', title: 'The bharni style: filling with colour', mins: 14, inr: 100 },
    { id: 'ananya-3', title: 'Painting the Tree of Life', mins: 22, inr: 100 },
  ],
  rameshwar: [
    { id: 'rameshwar-1', title: 'Why blue pottery uses no clay', mins: 5, inr: 0, free: true },
    { id: 'rameshwar-2', title: 'Painting cobalt floral borders', mins: 18, inr: 100 },
  ],
  sita: [
    { id: 'sita-1', title: 'Warli shapes: circle, triangle, square', mins: 7, inr: 0, free: true },
    { id: 'sita-2', title: 'Painting a harvest dance', mins: 16, inr: 100 },
  ],
};
export const lessonsOf = (artisanId: string) => LESSONS[artisanId] ?? [];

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

export const ARTISANS: Record<string, Artisan> = {
  ananya: {
    id: 'ananya', name: 'Ananya Devi', role: 'Master Mithila & Madhubani artist', state: 'Bihar', loc: 'Madhubani, Bihar, India', village: 'Ranti, Madhubani', years: 32,
    img: 'ananya_hero', av: 'ananya_av', followers: '12.4k', craft: 'madhubani', causes: ['women', 'gi'], hosts: true, slug: 'ananya', lang: 'Maithili',
    story: 'Carrying forward Mithila traditions passed down through generations. Ananya paints the Tree of Life using bamboo twigs, natural leaf and petal dyes on handmade, cow-dung washed paper.',
    origin: 'Mithila painting began on the mud walls of homes in the Mithila region, painted by women for weddings and festivals. In the 1960s artists moved the work onto paper, and it is now practised across Madhubani and Darbhanga districts.',
    awards: [['State award for Madhubani painting', 'Sample entry until a certificate is uploaded'], ['Surajkund Mela, best stall', 'Sample entry']],
    video: { title: 'How I learnt to paint from my grandmother', mins: 2 },
  },
  rameshwar: {
    id: 'rameshwar', name: 'Rameshwar Lal', role: 'Blue pottery master', state: 'Rajasthan', loc: 'Jaipur, Rajasthan, India', village: 'Kot Jewar, Jaipur', years: 27,
    img: 'rameshwar_pottery', av: 'rameshwar_av', followers: '6.1k', craft: 'bluepottery', causes: ['gi'], hosts: true, slug: 'rameshwar', lang: 'Hindi',
    story: 'Rameshwar shapes quartz-stone paste rather than clay, paints cobalt and copper oxide floral patterns by hand and fires each piece at low temperature.',
    origin: 'Jaipur blue pottery arrived through Persian and Mughal influence and was revived in the 20th century. It uses a quartz paste with no clay, which makes it fragile and slow to make.',
    awards: [['Master craftsperson recognition', 'Sample entry']],
    video: { title: 'Shaping stone, not clay', mins: 2 },
  },
  sita: {
    id: 'sita', name: 'Sita Bai', role: 'Warli painter', state: 'Maharashtra', loc: 'Dahanu, Maharashtra', village: 'Dahanu', years: 19,
    img: 'm3', av: 'sita_av', followers: '3.2k', craft: 'warli', causes: ['women', 'tribal'], slug: 'sita', lang: 'Marathi',
    story: 'Sita paints Warli scenes of harvest and dance in rice-paste white on earth-red grounds.',
    origin: 'Warli painting comes from the Warli community in the hills of the Sahyadri range.',
    awards: [],
    video: { title: 'Painting our village life', mins: 1 },
  },
  // More sample artisans, one per craft family, so craft pages and filters have people to show.
  lakshmi: {
    id: 'lakshmi', name: 'Lakshmi Shyam', role: 'Gond painter', state: 'Madhya Pradesh', loc: 'Patangarh, Madhya Pradesh', village: 'Patangarh, Dindori', years: 14,
    img: 'm2', av: 'm2', followers: '2.8k', craft: 'gond', causes: ['women', 'tribal', 'young'], hosts: true, slug: 'lakshmi', lang: 'Hindi',
    story: 'Lakshmi fills her birds and trees with fine dashes, the pattern her mother taught her.',
    origin: 'Gond painting grew from the wall art of the Gond community of central India.', awards: [],
  },
  budhram: {
    id: 'budhram', name: 'Budhram Sori', role: 'Dhokra metal caster', state: 'Chhattisgarh', loc: 'Kondagaon, Chhattisgarh', village: 'Bhelwapadar, Kondagaon', years: 26,
    img: 'c_dhokra', av: 'c_dhokra', followers: '1.9k', craft: 'dhokra', causes: ['tribal', 'gi'], hosts: true, slug: 'budhram', lang: 'Halbi',
    story: 'Budhram winds wax threads by hand, so no two of his horses are the same.',
    origin: 'Dhokra is lost-wax casting practised by tribal metalsmiths for over 4,000 years.', awards: [],
  },
  gopal: {
    id: 'gopal', name: 'Gopal Mohapatra', role: 'Pattachitra chitrakar', state: 'Odisha', loc: 'Raghurajpur, Odisha', village: 'Raghurajpur, Puri', years: 9,
    img: 'c_patta', av: 'c_patta', followers: '3.4k', craft: 'pattachitra', causes: ['young', 'gi', 'eco'], hosts: true, slug: 'gopal', lang: 'Odia',
    story: 'Gopal grinds his own conch-shell white and paints Jagannath stories on cloth.',
    origin: 'Raghurajpur is a heritage village where almost every home paints.', awards: [],
  },
  farida: {
    id: 'farida', name: 'Farida Begum', role: 'Chikankari embroiderer', state: 'Uttar Pradesh', loc: 'Lucknow, Uttar Pradesh', village: 'Old Lucknow', years: 30,
    img: 'stole', av: 'stole', followers: '4.7k', craft: 'chikankari', causes: ['women', 'gi'], slug: 'farida', lang: 'Urdu',
    story: 'Farida leads a group of twenty women who embroider from their homes.',
    origin: 'Chikankari is the white-on-white embroidery of Lucknow.', awards: [],
  },
  shabbir: {
    id: 'shabbir', name: 'Shabbir Hussain', role: 'Bidriware craftsman', state: 'Karnataka', loc: 'Bidar, Karnataka', village: 'Bidar', years: 35,
    img: 'm1', av: 'm1', followers: '900', craft: 'bidri', causes: ['endangered', 'gi'], slug: 'shabbir', lang: 'Urdu',
    story: 'Shabbir inlays silver wire by hand into blackened zinc alloy.',
    origin: 'Bidriware grew under the Bahmani sultans of Bidar.', awards: [],
  },
  kamala: {
    id: 'kamala', name: 'Kamala Kisku', role: 'Kantha embroiderer', state: 'West Bengal', loc: 'Bolpur, West Bengal', village: 'Bolpur, Birbhum', years: 18,
    img: 'v3', av: 'v3', followers: '2.2k', craft: 'kantha', causes: ['women', 'tribal', 'eco'], hosts: true, slug: 'kamala', lang: 'Bengali',
    story: 'Kamala stitches stories of village life into layered cotton.',
    origin: 'Kantha began as women stitching old saris into quilts.', awards: [],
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
