/**
 * Pahun design tokens.
 * Colour decision (Dec 2026): only the main red, the off-white ground, the panel beige
 * and a dark neutral for text. Everything else is a tint of these.
 */
export const colors = {
  red: '#B83A24', // main actions, highlights
  redDark: '#9F3420', // pressed state (red mixed with ink)
  bg: '#F7F5F0', // app background and cards
  panel: '#EFECE4', // panels, secondary surfaces
  ink: '#1D222B', // text
  mute: '#6A6E73', // secondary text (ink at ~64% on bg)
  line: '#DCDAD5', // hairlines (ink at ~13% on bg)
  tint: '#F1E3DC', // red at ~10% on bg
  onRed: '#F7F5F0',
  scrim: 'rgba(0,0,0,0.4)',
} as const;

export const fonts = {
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  serif: 'Fraunces_600SemiBold',
  serifMedium: 'Fraunces_500Medium',
  label: 'Montserrat_600SemiBold',
} as const;

export const radius = { sm: 8, md: 10, lg: 14, xl: 20, pill: 99 } as const;
export const space = (n: number) => n * 4;
