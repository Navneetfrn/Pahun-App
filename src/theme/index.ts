/**
 * Pahun design system: the ONE place for colours, fonts, type sizes, spacing, radii and
 * component sizes. Screens and components must read from here and never hard-code values.
 *
 * Sizes follow platform guidance so the app is easy to read and tap:
 *  - Apple HIG: 17 pt body text, 44 × 44 pt minimum tap target, support Dynamic Type.
 *  - Material 3 / Google Play: 16 sp body text, 48 × 48 dp minimum tap target, support font scaling.
 * We use the larger of the two where they differ, so one scale works on both.
 */
import { Easing, Platform, type TextStyle } from 'react-native';

/* ---------- colour ----------
 * Decision (Dec 2026): only the main red, the off-white background, the panel beige and a
 * dark neutral for text. Everything else is a tint of these four.
 */
// Ink, greys and lines lean warm, toward the brand red's hue, instead of a cool blue-grey.
const base = { red: '#B83A24', bg: '#F7F5F0', panel: '#EFECE4', ink: '#231C19' } as const;

export const colors = {
  ...base,
  redPressed: '#9F3420', // red mixed with ink
  mute: '#62574F', // secondary text, warm; 6.3:1 on bg (WCAG AA)
  // Borders are see-through warm brown, so on the beige panel or a photo they darken what is
  // under them instead of drawing a flat grey line. On the background they look exactly like #DDD5CC.
  line: 'rgba(117,85,60,0.2)',
  fill: '#DDD5CC', // solid light fill: progress tracks, dots, the sheet's grab handle
  tint: '#F2E2DF', // light red, same hue as the red (OKLCH 92.5% 0.018 32): selected states, notes
  onRed: base.bg, // text and icons on red
  scrim: 'rgba(35,28,25,0.45)', // behind sheets
  overlay: 'rgba(35,28,25,0.82)', // text over photos
  imageEdge: 'rgba(35,28,25,0.1)', // see-through edge on photos, works on light and dark pictures
} as const;

/* ---------- craft map ----------
 * Decision (Dec 2026, owner's request): on the craft map each state is filled in the colour of
 * its main craft's kind, shown under its craft photo. These earthy craft colours are used on
 * the map only; everything else keeps to the four colours above.
 */
export const mapColors: Record<string, string> = {
  Painting: '#B83A24', // terracotta (the brand red)
  Textile: '#3E5A8A', // indigo
  Embroidery: '#8C4A6B', // madder plum
  Metal: '#C2902F', // brass
  'Wood & toys': '#7A9A4E', // leaf
  'Clay & pottery': '#A8693F', // fired clay
  'Grass & cane': '#C9A86A', // straw
  'Musical instruments': '#6B4E3D', // rosewood
  Leather: '#8A5A3C', // tan
  'Glass & beads': '#3F8A86', // teal glass
  'Paper & papier mache': '#B07A8C', // rose paper
  Stone: '#7D7A72', // sandstone grey
  'Other crafts': '#9A6B4F', // warm earth
};

/* ---------- fonts ---------- */
export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  serif: 'Fraunces_600SemiBold', // brand moments: welcome, names, cards
  serifMedium: 'Fraunces_500Medium',
  label: 'Montserrat_600SemiBold', // tagline-style labels
} as const;

/* ---------- type scale ----------
 * Names follow Apple's text styles. Sizes are the platform defaults at standard text size;
 * users' larger-text settings scale them (capped by maxFontScale so layouts hold).
 */
// The web app is shown as an iPhone (phone frame on computers), so it uses iPhone sizes too.
const body = Platform.select({ ios: 17, web: 17, default: 16 });
const t = (fontSize: number, lineHeight: number, fontFamily: string, extra: TextStyle = {}): TextStyle => ({ fontSize, lineHeight, fontFamily, color: colors.ink, ...extra });

export const type = {
  largeTitle: t(34, 41, fonts.serif), // screen hero titles (welcome)
  title1: t(28, 34, fonts.serif), // artisan/patron names on profile pages
  title2: t(22, 28, fonts.semibold), // screen titles in headers
  title3: t(20, 25, fonts.semibold), // section headings
  headline: t(body, body + 5, fonts.semibold), // card titles, list titles, buttons
  body: t(body, body + 5, fonts.regular), // paragraphs
  callout: t(16, 21, fonts.regular), // secondary paragraphs
  subhead: t(15, 20, fonts.regular), // list subtitles, metadata
  footnote: t(13, 18, fonts.regular), // small print, captions under images
  caption: t(12, 16, fonts.medium), // badges and counts; the smallest text we use
  stat: t(24, 30, fonts.bold), // numbers in stat boxes
  price: t(20, 25, fonts.bold, { color: colors.red }),
  label: t(13, 18, fonts.label, { letterSpacing: 1 }),
  // Order numbers, AWB and payout codes: a font with a slashed zero, so 0 and O are not confused.
  code: t(15, 20, Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, "Roboto Mono", Consolas, monospace' }) as string, { letterSpacing: 0.3 }),
} as const;
export type TypeName = keyof typeof type;

/** Larger-text support: allow scaling up to 1.6× before layouts would break. */
export const maxFontScale = 2; // text follows the phone's text size up to 200%

/* ---------- spacing (4-pt grid) ---------- */
export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/* ---------- radii ---------- */
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/* ---------- component sizes ---------- */
export const size = {
  touch: 48, // minimum tap target (Material 48 dp ≥ Apple 44 pt)
  button: 56, // primary button height (56 dp for main actions)
  buttonSmall: 48, // compact button (48 dp, the minimum for any control)
  input: 52,
  iconSm: 18,
  icon: 24,
  iconLg: 28,
  info: 11, // the tiny superscript ⓘ (like a ® mark); its tap area is still `touch`
  avatarSm: 40,
  avatar: 48,
  avatarLg: 64,
  avatarXl: 96, // profile pages
  thumb: 64, // list thumbnails
  tabCenter: 56, // the highlighted centre tab
  hCard: 168, // width of cards in horizontal scrollers
  badge: 20, // count badge on icons
  sheetMax: '88%', // bottom sheet max height
  screenPad: space.lg,
  cardPad: space.md,
} as const;

/** Image heights so every picture of the same kind is the same size. */
export const imageHeight = {
  hero: 220, // top image of a product/craft/artisan page
  cover: 160, // profile cover photo
  banner: 180, // feature cards (mela, class)
  tile: 112, // grid tiles
  card: 96, // horizontal scroller cards
  strip: 96, // map strip
} as const;

/** Grid: two columns with a standard gap. */
// Two equal columns: each 48% wide, the rest is the gap between them (space-between), so the
// columns never wrap into one on narrow screens.
export const grid = { gap: space.md, half: '48%' as const } as const;

export const border = { hairline: 1, strong: 1.5, selected: 2, ring: 3 } as const;

export const shadow = {
  card: { shadowColor: base.ink, shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  raised: { shadowColor: base.ink, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  /** On red things the shadow is tinted red, not a dirty grey. */
  red: { shadowColor: base.red, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
} as const;

/* ---------- motion ----------
 * Durations in ms, and the easing curves to use with them. Every animation uses the native
 * driver where it can, so it runs at the screen's own rate (60 fps or more); "Reduce motion"
 * shortens them all to nothing (src/lib/motion.ts dur()).
 */
export const motion = { fast: 150, base: 250, slide: 420, toast: 2400 } as const;
export const ease = {
  standard: Easing.inOut(Easing.cubic), // moving from place to place (tab bar, map)
  out: Easing.out(Easing.quad), // things arriving
  pop: Easing.out(Easing.back(1.6)), // a small overshoot for a state change (icon swap)
  bounce: Easing.out(Easing.back(2)), // the raised tab and map pins landing
} as const;

/* ---------- layers ----------
 * Which thing sits on top of which. Use these instead of numbers for zIndex.
 */
export const layer = { base: 0, raised: 1, sticky: 10, nav: 20, sheet: 30, modal: 40, toast: 50 } as const;

/** Concentric corners: a rounded thing inside a rounded box, `pad` in from its edge. */
export const innerRadius = (outer: number, pad: number) => Math.max(outer - pad, radius.sm / 2);

export const theme = { colors, fonts, type, space, radius, size, imageHeight, grid, border, shadow, motion, ease, layer, maxFontScale } as const;
export default theme;
