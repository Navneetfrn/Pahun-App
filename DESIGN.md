# Pahun design system

Everything visual comes from **one file: `src/theme/index.ts`**. Components in
`src/components/ui.tsx` read from it, and screens use those components. If a screen needs a
number for a size, colour or font, that number belongs in the theme instead.

## Colours

| Token | Value | Use |
|---|---|---|
| `colors.red` | `#B83A24` | Main actions, highlights, selected states |
| `colors.bg` | `#F7F5F0` | App background, cards |
| `colors.panel` | `#EFECE4` | Panels, secondary surfaces |
| `colors.ink` | `#1D222B` | Text |
| `colors.mute` | `#5E6268` | Secondary text (5.9:1 contrast on bg) |
| `colors.line`, `colors.tint` | derived | Borders; red at 10% for selected/notes |

No other hues.

## Type

Apple text styles, at the platform defaults. Body is **17 pt on iOS** (Apple HIG) and **16 sp on
Android** (Material 3). Users' larger-text settings scale everything up to 1.6×.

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

## Sizes

- Tap targets: **48 × 48 minimum** (meets Apple's 44 pt and Android's 48 dp).
- Buttons 52 high (small 44); inputs 52.
- Spacing on a 4-pt grid: `space.xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32`.
- Radii: `sm 8 · md 12 · lg 16 · xl 24`.
- Avatars: 40 / 48 / 64 / 96. List thumbnails 64.
- Image heights: hero 220, cover 160, banner 180, tile 112, card 96.

## Writing rule

On-screen text stays at **about 8 words or fewer**. Anything longer goes behind the small
**ⓘ info mark**, a tiny superscript at the top-right of its heading (like a ® mark). Use
`<Heading text="…" info="…" />`, `<Header title="…" info="…" />` or `<Field label="…" info="…" />`.
Longer explanations live in `src/data/copy.ts` so they're written once.

## Navigation

| | 1 | 2 | 3 (raised, red) | 4 | 5 |
|---|---|---|---|---|---|
| Patron | Explore | Learn | **Following** | Melas | Profile |
| Artisan | Home | Upload | **Followers** | Melas | Profile |
