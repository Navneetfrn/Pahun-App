# Pahun design system

Everything visual comes from **one file: `src/theme/index.ts`**. Components in
`src/components/ui.tsx` read from it, and screens use those components. If a screen needs a
number for a size, colour or font, that number belongs in the theme instead.

In demo mode, **Profile → Design system** (`/styles`) shows every token and component live,
read from the same files.

## Colours

Four base colours. Every other colour is made from them. Values are given in OKLCH (lightness,
chroma, hue) so the shades of one colour can be checked to share its hue.

| Token | Value | OKLCH | Use |
|---|---|---|---|
| `colors.red` | `#B83A24` | 53% 0.166 32 | Main actions, highlights, selected states |
| `colors.redPressed` | `#9F3420` | 48% 0.146 33 | Red while pressed |
| `colors.tint` | `#F2E2DF` | 92.5% 0.018 32 | Light red: selected states, notes |
| `colors.bg` | `#F7F5F0` | 97% 0.007 89 | App background, cards |
| `colors.panel` | `#EFECE4` | 94% 0.011 90 | Panels, secondary surfaces |
| `colors.ink` | `#231C19` | 23% 0.012 45 | Text |
| `colors.mute` | `#62574F` | 47% 0.019 58 | Secondary text (6.4:1 on bg, WCAG AA) |
| `colors.line` | `rgba(117,85,60,0.2)` | | Borders and dividers: see-through, so they darken what's under them |
| `colors.fill` | `#DDD5CC` | 88% 0.015 71 | Solid light fill: progress tracks, dots, the sheet handle |

No other hues, apart from the craft map's colours (map only). All the red shades share hue 32.
Text pairs meet WCAG AA: ink on bg is 15.4:1, mute on bg 6.4:1, bg text on red 5.3:1, and red on tint 4.6:1.

## Type

Apple text styles at the platform defaults. Body is **17 pt on iOS and the web** (Apple HIG) and
**16 sp on Android** (Material 3). The phone's text-size setting scales everything up to 200%.
No thin weights: the lightest used is Inter Regular (400).

| Style | Size | Font | Use |
|---|---|---|---|
| `largeTitle` | 34 | Fraunces | Welcome |
| `title1` | 28 | Fraunces | Names on profile pages |
| `title2` | 22 | Inter semibold | Screen titles |
| `title3` | 20 | Inter semibold | Section headings |
| `headline` | 17/16 | Inter semibold | Card and list titles, buttons |
| `body` | 17/16 | Inter | Paragraphs, inputs |
| `callout` | 16 | Inter | Secondary text |
| `subhead` | 15 | Inter | List subtitles |
| `footnote` | 13 | Inter | Small print |
| `caption` | 12 | Inter medium | Badges, tab labels (smallest size used) |
| `code` | 15 | Menlo / monospace | Order numbers, AWB and payout codes (slashed or dotted zero) |

**Indian scripts.** Fraunces and Inter cover Latin only. Text in the 15 other artisan languages
falls back to the phone's own fonts (Noto on Android; the Indic system fonts on iPhone), which
are built for those scripts and come in matching weights. Nothing extra is downloaded.

## Sizes

- Tap targets: **48 × 48 minimum** (meets Apple's 44 pt and Android's 48 dp).
- Buttons 56 high (small 48); inputs 52. Button labels stay on one line.
- Spacing on a 4-pt grid: `space.xxs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32`.
- Corners: `radius.sm 8 · md 12 · lg 16 · xl 24 · pill`. Something rounded inside a padded
  rounded box uses `innerRadius(outer, padding)` so the corners stay parallel.
- Avatars: 40 / 48 / 64 / 96. List thumbnails 64.
- Image heights: hero 220, cover 160, banner 180, tile 112, card 96.

## Depth

- Shadows: `shadow.card` (soft), `shadow.raised` (sheets, floating things) and `shadow.red`.
  On red things the shadow is tinted red, not grey.
- Layers (`layer`): base 0 · raised 1 · sticky 10 · nav 20 · sheet 30 · modal 40 · toast 50.
  Use these instead of numbers for zIndex.

## Motion

- Durations (`motion`): fast 150 · base 250 · slide 420 ms. Toasts stay 2.4 s.
- Curves (`ease`): `standard` for moving, `out` for arriving, `pop` for a state change, and
  `bounce` for the raised tab and map pins.
- Animations use the native driver, so they run at the screen's own rate (60 fps or more).
- **Reduce motion** is respected: `dur()` in `src/lib/motion.ts` turns every animation off.
- An icon that changes state (a heart turning red) fades and scales in, and unblurs on the web.
- Gradients are eased, with many stops: text over photos uses `EASED`, and scrolling rows fade
  softly at their edges.

## Writing

On-screen text stays at **about 8 words or fewer**. Anything longer goes behind the small
**ⓘ info mark**, a tiny superscript at the top-right of its heading (like a ® mark). Use
`<Heading text="…" info="…" />`, `<Header title="…" info="…" />` or `<Field label="…" info="…" />`.
Longer explanations live in `src/data/copy.ts` so they're written once.

### Voice

Pahun speaks like a friend who knows the crafts well: **plain, warm, respectful**.

- **Plain.** Short everyday words. "Pay" not "proceed to payment". No jargon, no English
  idioms that don't translate.
- **Warm.** Talk to one person ("you"). Thank people. Celebrate the artisan's work, not the app.
- **Respectful.** Artisans are masters, never "vendors" or "sellers". Never talk down.
  No guilt or pressure ("Only 2 left!", "Don't miss out").
- **Honest.** Say what happens next and what it costs. Errors say what went wrong and how to
  fix it, never just "Error".
- **Same word every time.** Mela, patron, artisan, follow, support.
- Quotes from people hang their opening mark outside the text edge (`<Quote>`).

## Navigation

| | 1 | 2 | 3 (raised, red) | 4 | 5 |
|---|---|---|---|---|---|
| Patron | Explore | Learn | **Following** | Melas | Profile |
| Artisan | Home | Upload | **Followers** | Melas | Profile |
