import { type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius } from '@/theme';
import { Icon, type IconName } from './Icon';

/* ---------- text ---------- */
type TVariant = 'body' | 'sm' | 'xs' | 'b' | 'h1' | 'h2' | 'h3' | 'serif' | 'label';
const tStyles: Record<TVariant, TextStyle> = {
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  sm: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.ink },
  xs: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 16, color: colors.ink },
  b: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.ink },
  h1: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 32, color: colors.ink },
  h2: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 23, color: colors.ink },
  h3: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 21, color: colors.ink, marginTop: 18, marginBottom: 8 },
  serif: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 23, color: colors.ink },
  label: { fontFamily: fonts.label, fontSize: 12, letterSpacing: 1, color: colors.ink },
};
export function T({ v = 'body', mute, bold, red, style, ...p }: TextProps & { v?: TVariant; mute?: boolean; bold?: boolean; red?: boolean }) {
  return (
    <Text
      {...p}
      style={[tStyles[v], bold && { fontFamily: fonts.semibold }, mute && { color: colors.mute }, red && { color: colors.red }, style]}
    />
  );
}

/* ---------- layout ---------- */
export function Row({ style, gap = 10, ...p }: { style?: StyleProp<ViewStyle>; gap?: number; children?: ReactNode }) {
  return <View {...p} style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]} />;
}
export function Col({ style, gap = 10, ...p }: { style?: StyleProp<ViewStyle>; gap?: number; children?: ReactNode }) {
  return <View {...p} style={[{ gap }, style]} />;
}
export const Grow = () => <View style={{ flex: 1 }} />;

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ padding: 16, paddingBottom: 28 }, style]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Screen({ children, edges = ['top'] }: { children: ReactNode; edges?: ('top' | 'bottom')[] }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: edges.includes('top') ? ins.top : 0, paddingBottom: edges.includes('bottom') ? ins.bottom : 0 }}>
      {children}
    </View>
  );
}

export function Header({ title, sub, back = true, right, left, border = true }: { title?: string; sub?: string; back?: boolean; right?: ReactNode; left?: ReactNode; border?: boolean }) {
  return (
    <Row style={[s.head, !border && { borderBottomWidth: 0 }]}>
      {back && <IconButton name="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      {left}
      <View style={{ flex: 1 }}>
        {!!title && <T v="h2">{title}</T>}
        {!!sub && <T v="sm" mute>{sub}</T>}
      </View>
      {right}
    </Row>
  );
}

/** Bottom action bar. Pass `inTabs` when the screen sits above the tab bar (which already handles the home indicator). */
export function Foot({ children, inTabs }: { children: ReactNode; inTabs?: boolean }) {
  const ins = useSafeAreaInsets();
  return <Row style={[s.foot, { paddingBottom: inTabs ? 10 : Math.max(14, ins.bottom) }]}>{children}</Row>;
}

/* ---------- controls ---------- */
type BtnKind = 'primary' | 'outline' | 'ghost';
export function Button({ title, onPress, kind = 'primary', icon, small, full, flex, disabled, style }: { title: string; onPress?: () => void; kind?: BtnKind; icon?: IconName; small?: boolean; full?: boolean; flex?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const fg = kind === 'primary' ? colors.onRed : kind === 'outline' ? colors.red : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        kind === 'primary' && { backgroundColor: pressed ? colors.redDark : colors.red },
        kind === 'outline' && { backgroundColor: pressed ? colors.tint : colors.bg, borderWidth: 1.5, borderColor: colors.red },
        kind === 'ghost' && { backgroundColor: pressed ? colors.line : colors.panel },
        small && { minHeight: 36, paddingHorizontal: 12 },
        full && { alignSelf: 'stretch' },
        flex && { flex: 1 },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={16} color={fg} />}
      <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: small ? 13 : 14.5 }}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, badge, color }: { name: IconName; label: string; onPress?: () => void; badge?: number; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={({ pressed }) => [s.ib, pressed && { backgroundColor: '#0000000d' }]}>
      <Icon name={name} color={color} />
      {!!badge && (
        <View style={s.dot}>
          <Text style={{ color: colors.onRed, fontSize: 10, fontFamily: fonts.semibold }}>{badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function LinkText({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} style={{ color: colors.red, fontFamily: fonts.semibold }}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress, selected }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: PressableProps['onPress']; selected?: boolean }) {
  const st = [s.card, selected && { borderColor: colors.red, borderWidth: 1.5, backgroundColor: colors.tint }, style];
  if (!onPress) return <View style={st}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

export function Pill({ text, kind = 'tint', icon }: { text: string; kind?: 'tint' | 'outline' | 'solid' | 'panel'; icon?: IconName }) {
  const bg = { tint: colors.tint, outline: 'transparent', solid: colors.red, panel: colors.panel }[kind];
  const fg = kind === 'solid' ? colors.onRed : colors.red;
  return (
    <Row gap={4} style={[s.pill, { backgroundColor: bg }, kind === 'outline' && { borderWidth: 1, borderColor: colors.red }]}>
      {icon && <Icon name={icon} size={13} color={fg} />}
      <Text style={{ color: fg, fontSize: 11.5, fontFamily: fonts.semibold }}>{text}</Text>
    </Row>
  );
}

export function Note({ children, style, center, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; center?: boolean; onPress?: () => void }) {
  const C = onPress ? Pressable : View;
  return <C onPress={onPress} style={[s.note, center && { alignItems: 'center' }, style]}>{children}</C>;
}

export function UnderlineTabs({ items, value, onChange }: { items: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabs} contentContainerStyle={{ gap: 16, paddingHorizontal: 16 }}>
      {items.map((x, i) => (
        <Pressable key={x} accessibilityRole="tab" accessibilityState={{ selected: value === i }} onPress={() => onChange(i)} style={[s.tab, value === i && { borderBottomColor: colors.red }]}>
          <Text style={{ fontSize: 13, fontFamily: value === i ? fonts.semibold : fonts.body, color: value === i ? colors.red : colors.mute }}>{x}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function Segmented({ items, value, onChange, style }: { items: string[]; value: number; onChange: (i: number) => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Row gap={2} style={[s.seg, style]}>
      {items.map((x, i) => (
        <Pressable key={x} accessibilityRole="tab" accessibilityState={{ selected: value === i }} onPress={() => onChange(i)} style={[s.segB, value === i && { backgroundColor: colors.red }]}>
          <Text style={{ fontSize: 12.5, textAlign: 'center', fontFamily: value === i ? fonts.semibold : fonts.body, color: value === i ? colors.onRed : colors.ink }}>{x}</Text>
        </Pressable>
      ))}
    </Row>
  );
}

export function Chip({ text, on, onPress }: { text: string; on?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, on && { backgroundColor: colors.red, borderColor: colors.red }]}>
      <Text style={{ fontSize: 13, fontFamily: on ? fonts.semibold : fonts.body, color: on ? colors.onRed : colors.ink }}>{text}</Text>
    </Pressable>
  );
}

export function List({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.list, style]}>{children}</View>;
}

export function ListRow({ icon, img, title, sub, right, onPress, chevron, last }: { icon?: IconName; img?: ImageSource; title: string; sub?: string; right?: ReactNode; onPress?: () => void; chevron?: boolean; last?: boolean }) {
  const C = onPress ? Pressable : View;
  return (
    <C onPress={onPress} style={[s.lrow, last && { borderBottomWidth: 0 }]}>
      {icon && <Icon name={icon} />}
      {img && <Image source={img} style={s.av} />}
      <View style={{ flex: 1 }}>
        <T v="sm" bold>{title}</T>
        {!!sub && <T v="xs" mute>{sub}</T>}
      </View>
      {right}
      {chevron && <Icon name="right" size={16} color={colors.mute} />}
    </C>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.red, false: colors.line }} thumbColor={colors.bg} ios_backgroundColor={colors.line} />;
}

export function Field({ label, hint, ...p }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 5, marginBottom: 12 }}>
      <T v="sm" bold>{label}</T>
      <TextInput placeholderTextColor={colors.mute} {...p} style={[s.inp, p.multiline && { minHeight: 76, textAlignVertical: 'top' }, p.style]} />
      {!!hint && <T v="xs" mute>{hint}</T>}
    </View>
  );
}

export function Avatar({ src, size = 44, square }: { src: ImageSource; size?: number; square?: boolean }) {
  return <Image source={src} style={{ width: size, height: size, borderRadius: square ? 8 : size / 2, backgroundColor: colors.panel }} contentFit="cover" />;
}

export function Hero({ src, height = 190, title, sub, tag, play, rounded = true, onPress, children }: { src: ImageSource; height?: number; title?: string; sub?: string; tag?: string; play?: boolean; rounded?: boolean; onPress?: () => void; children?: ReactNode }) {
  const C = onPress ? Pressable : View;
  return (
    <C onPress={onPress} style={{ borderRadius: rounded ? radius.lg : 0, overflow: 'hidden', height }}>
      <Image source={src} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      {(title || sub) && (
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={s.heroOv}>
          {!!title && <Text style={{ color: colors.onRed, fontFamily: fonts.semibold, fontSize: 16, lineHeight: 20 }}>{title}</Text>}
          {!!sub && <Text style={{ color: colors.onRed, fontSize: 11.5, fontFamily: fonts.body, marginTop: 2 }}>{sub}</Text>}
        </LinearGradient>
      )}
      {!!tag && <View style={{ position: 'absolute', top: 10, left: 10 }}><Pill text={tag} kind="solid" /></View>}
      {play && (
        <View style={s.play}>
          <Icon name="play" color={colors.onRed} />
        </View>
      )}
      {children}
    </C>
  );
}

export const s = StyleSheet.create({
  head: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.bg },
  foot: { paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg },
  btn: { minHeight: 46, paddingHorizontal: 16, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ib: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  card: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: 12 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill },
  note: { backgroundColor: colors.tint, borderRadius: 12, padding: 12 },
  tabs: { flexGrow: 0, marginHorizontal: -16, borderBottomWidth: 1, borderBottomColor: colors.line },
  tab: { paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  seg: { backgroundColor: colors.panel, borderRadius: radius.pill, padding: 3 },
  segB: { flex: 1, paddingVertical: 8, paddingHorizontal: 6, borderRadius: radius.pill },
  chip: { paddingHorizontal: 13, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg },
  list: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, overflow: 'hidden' },
  lrow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 52, borderBottomWidth: 1, borderBottomColor: colors.line },
  av: { width: 40, height: 40, borderRadius: 20 },
  inp: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontFamily: fonts.body, color: colors.ink },
  heroOv: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 40, paddingHorizontal: 12, paddingBottom: 12 },
  play: { position: 'absolute', left: '50%', top: '42%', width: 52, height: 52, marginLeft: -26, marginTop: -26, borderRadius: 26, backgroundColor: '#000000aa', alignItems: 'center', justifyContent: 'center' },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
