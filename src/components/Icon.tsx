import { memo } from 'react';
import { SvgXml } from 'react-native-svg';
import { colors, size as sizes } from '@/theme';
import { ICON_PATHS, type IconName } from './iconPaths';

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

export const Icon = memo(function Icon({ name, size = sizes.icon, color = colors.ink, strokeWidth = 1.8 }: Props) {
  const xml = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" color="${color}">${ICON_PATHS[name]}</svg>`;
  return <SvgXml xml={xml} color={color} width={size} height={size} />;
});

export type { IconName };
