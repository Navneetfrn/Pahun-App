/**
 * Pahun UI kit. Every size, colour and font comes from '@/theme'.
 * Screens compose these components and should not need their own style numbers.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type DimensionValue,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { border, colors, ease, fonts, grid, imageHeight, innerRadius, maxFontScale, motion, radius, shadow, size, space, type, type TypeName } from '@/theme';
import { Icon, type IconName } from './Icon';
import { useGlobalNav } from './TabBar';
import { openSheet } from './overlay';
import { dur } from '@/lib/motion';

/* ================= text ================= */
type Tone = 'ink' | 'mute' | 'red' | 'onRed';
const toneColor: Record<Tone, string> = { ink: colors.ink, mute: colors.mute, red: colors.red, onRed: colors.onRed };

/** Text in one of the theme's type styles. */
export function T({ v = 'body', tone = 'ink', center, style, ...p }: TextProps & { v?: TypeName; tone?: Tone; center?: boolean }) {
  return <Text maxFontSizeMultiplier={maxFontScale} {...p} style={[type[v], { color: toneColor[tone] }, center && st.center, style]} />;
}

/* ================= info button ================= */
/**
 * The small "i" button that sits right against a heading, like a ® mark.
 * Anything longer than about 8 words goes behind it instead of on the screen.
 */
export function InfoButton({ title, body }: { title: string; body: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`More about ${title}`}
      onPress={() =>
        openSheet(
          <View style={st.gapSm}>
            <T v="title3">{title}</T>
            {typeof body === 'string' ? <T v="body">{body}</T> : body}
          </View>,
        )
      }
      style={st.infoHit}
    >
      <View style={st.info}>
        <Text maxFontSizeMultiplier={1.2} style={st.infoGlyph}>i</Text>
      </View>
    </Pressable>
  );
}

/** Heading with an optional info button tucked against it. */
export function Heading({ text, info, v = 'title3', right, style }: { text: string; info?: string; v?: TypeName; right?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[st.heading, style]}>
      <View style={[st.headingText, st.grow]}>
        <T v={v} style={st.shrink} accessibilityRole="header">{text}</T>
        {info && <InfoButton title={text} body={info} />}
      </View>
      {right}
    </View>
  );
}

/* ================= layout ================= */
export function Row({ children, style, gap = 'md', align = 'center', wrap }: { children?: ReactNode; style?: StyleProp<ViewStyle>; gap?: keyof typeof space; align?: ViewStyle['alignItems']; wrap?: boolean }) {
  return <View style={[st.row, { gap: space[gap], alignItems: align }, wrap && st.wrap, style]}>{children}</View>;
}
export function Col({ children, style, gap = 'md' }: { children?: ReactNode; style?: StyleProp<ViewStyle>; gap?: keyof typeof space }) {
  return <View style={[{ gap: space[gap] }, style]}>{children}</View>;
}
export const Spacer = () => <View style={st.grow} />;

/** Two-column grid; wrap each child in <Half>. */
export function Grid({ children }: { children: ReactNode }) {
  return <View style={st.grid}>{children}</View>;
}
export function Half({ children }: { children: ReactNode }) {
  // With very large text two tiles side by side would break words, so each takes the full row.
  const { fontScale } = useWindowDimensions();
  return <View style={fontScale >= 1.4 ? st.full : st.half}>{children}</View>;
}

/** Horizontal scroller that bleeds to the screen edges. Children get the card width. */
export function HScroll({ children, tight }: { children: ReactNode; tight?: boolean }) {
  return (
    <View style={st.bleed}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[st.hscroll, tight && st.hscrollTight]}>
        {children}
      </ScrollView>
      {/* Soft edges show there is more to scroll. */}
      <LinearGradient pointerEvents="none" colors={[colors.bg, FADE_BG]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[st.edge, st.edgeL]} />
      <LinearGradient pointerEvents="none" colors={[FADE_BG, colors.bg]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[st.edge, st.edgeR]} />
    </View>
  );
}

/** Transparent version of the background, so edge fades don't go grey on the way. */
const FADE_BG = 'rgba(247,245,240,0)';
/** An eased ramp for text over photos: no hard line where the dark begins. */
const EASED = ['rgba(35,28,25,0)', 'rgba(35,28,25,0.04)', 'rgba(35,28,25,0.14)', 'rgba(35,28,25,0.3)', 'rgba(35,28,25,0.5)', 'rgba(35,28,25,0.68)', 'rgba(35,28,25,0.78)', colors.overlay] as const;
const EASED_AT = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1] as const;
export function HItem({ children }: { children: ReactNode }) {
  return <View style={st.hitem}>{children}</View>;
}

export function Body({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={st.grow} contentContainerStyle={st.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

export function Screen({ children, bottom }: { children: ReactNode; bottom?: boolean }) {
  const ins = useSafeAreaInsets();
  // Under the shared bottom bar (GlobalNav) the bar takes care of the bottom inset.
  const nav = useGlobalNav();
  return <View style={[st.screen, { paddingTop: ins.top, paddingBottom: bottom && !nav ? ins.bottom : 0 }]}>{children}</View>;
}

/** Top bar: back button, title (+ info), right-side actions. */
export function Header({ title, info, back = true, right, left }: { title?: string; info?: string; back?: boolean; right?: ReactNode; left?: ReactNode }) {
  return (
    <View style={st.header}>
      {back && <IconButton name="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      {left}
      <View style={st.grow} />
      {right}
      {/* The title sits in the middle of the screen, whatever is on either side of it. */}
      {!!title && (
        <View style={st.headerTitle}>
          <View style={st.headingText}>
            <T v="title2" numberOfLines={1} maxFontSizeMultiplier={1.4} style={st.shrink} accessibilityRole="header" aria-level={1}>{title}</T>
            {info && <InfoButton title={title} body={info} />}
          </View>
        </View>
      )}
    </View>
  );
}

/** Bottom action bar. `inTabs` when the screen sits above the tab bar. */
export function Foot({ children, inTabs }: { children: ReactNode; inTabs?: boolean }) {
  const ins = useSafeAreaInsets();
  const nav = useGlobalNav();
  return <View style={[st.foot, { paddingBottom: inTabs || nav ? space.md : Math.max(space.lg, ins.bottom) }]}>{children}</View>;
}

/* ================= controls ================= */
type BtnKind = 'primary' | 'outline' | 'soft';
const btnKind = { primary: 'primary', outline: 'outline', soft: 'soft' } as const;
const btnPressed = { primary: 'primaryPressed', outline: 'outlinePressed', soft: 'softPressed' } as const;

export function Button({ title, onPress, kind = 'primary', icon, small, flex, disabled, accessibilityLabel }: { title: string; onPress?: () => void; kind?: BtnKind; icon?: IconName; small?: boolean; flex?: boolean; disabled?: boolean; accessibilityLabel?: string }) {
  const fg = kind === 'primary' ? colors.onRed : kind === 'outline' ? colors.red : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [st.btn, small && st.btnSmall, st[btnKind[kind]], pressed && st[btnPressed[kind]], flex && st.grow, disabled && st.disabled]}
    >
      {icon && <Icon name={icon} size={size.iconSm} color={fg} />}
      <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={[type.headline, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, badge, color = colors.ink, selected }: { name: IconName; label: string; onPress?: () => void; badge?: number; color?: string; selected?: boolean }) {
  // When the icon changes (say, a heart turning red), it fades and scales into its new state
  // instead of snapping. On the web it also unblurs.
  const [swap] = useState(() => new Animated.Value(1));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    swap.setValue(0);
    Animated.timing(swap, { toValue: 1, duration: dur(motion.base), easing: ease.pop, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [name, color, selected, swap]);
  const anim = { opacity: swap.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }), transform: [{ scale: swap.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { selected }} onPress={onPress} style={({ pressed }) => [st.iconBtn, selected && st.iconOn, pressed && st.pressedBg]}>
      <Animated.View style={anim}><Icon name={name} color={color} /></Animated.View>
      {!!badge && (
        <View style={st.badge}>
          <Text maxFontSizeMultiplier={1.2} style={[type.caption, { color: colors.onRed }]}>{badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** A quotation with the opening mark hung outside the text edge, so the words line up with the text around them. */
export function Quote({ children }: { children: ReactNode }) {
  return (
    <View>
      <Text maxFontSizeMultiplier={maxFontScale} accessible={false} style={[type.body, st.quoteText, st.quoteMark]}>“</Text>
      <Text maxFontSizeMultiplier={maxFontScale} style={[type.body, st.quoteText]}>{children}”</Text>
    </View>
  );
}

export function LinkText({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} maxFontSizeMultiplier={maxFontScale} style={[type.headline, st.link, { color: colors.red }]}>
      {children}
    </Text>
  );
}

type CardTone = 'bg' | 'panel' | 'tint';
const cardBg: Record<CardTone, string> = { bg: colors.bg, panel: colors.panel, tint: colors.tint };
export function Card({ children, onPress, selected, tone = 'bg', row, flush, center }: { children: ReactNode; onPress?: PressableProps['onPress']; selected?: boolean; tone?: CardTone; row?: boolean; flush?: boolean; center?: boolean }) {
  const s = [st.card, { backgroundColor: cardBg[tone] }, row && st.cardRow, flush && st.flush, center && st.cardCenter, selected && st.selected];
  if (!onPress) return <View style={s}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s, pressed && st.pressed]}>
      {children}
    </Pressable>
  );
}

type PillKind = 'tint' | 'outline' | 'solid' | 'panel';
const pillStyle = { tint: 'pillTint', outline: 'pillOutline', solid: 'pillSolid', panel: 'pillPanel' } as const;
export function Pill({ text, kind = 'tint', icon }: { text: string; kind?: PillKind; icon?: IconName }) {
  const fg = kind === 'solid' ? colors.onRed : colors.red;
  return (
    <View style={[st.pill, st[pillStyle[kind]]]}>
      {icon && <Icon name={icon} size={size.iconSm - 4} color={fg} />}
      <Text maxFontSizeMultiplier={1.3} style={[type.caption, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function Note({ children, onPress, tone = 'tint' }: { children: ReactNode; onPress?: () => void; tone?: 'tint' | 'panel' }) {
  const s = [st.note, { backgroundColor: cardBg[tone] }];
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={s}>{children}</Pressable> : <View style={s}>{children}</View>;
}

export function UnderlineTabs({ items, value, onChange }: { items: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[st.bleed, st.tabs]} contentContainerStyle={st.tabsInner} role="tablist">
      {items.map((x, i) => (
        <Pressable key={x} accessibilityRole="tab" accessibilityState={{ selected: value === i }} onPress={() => onChange(i)} style={[st.tab, value === i && st.tabOn]}>
          <T v={value === i ? 'headline' : 'subhead'} tone={value === i ? 'red' : 'mute'}>{x}</T>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function Segmented({ items, value, onChange }: { items: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <View style={st.seg} role="tablist">
      {items.map((x, i) => (
        <Pressable key={x} accessibilityRole="tab" accessibilityState={{ selected: value === i }} onPress={() => onChange(i)} style={[st.segItem, value === i && st.segOn]}>
          <T v="subhead" tone={value === i ? 'onRed' : 'ink'} center numberOfLines={1} maxFontSizeMultiplier={1.4} style={value === i && st.semibold}>{x}</T>
        </Pressable>
      ))}
    </View>
  );
}

export function Chip({ text, on, onPress }: { text: string; on?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[st.chip, on && st.chipOn]}>
      <T v="subhead" tone={on ? 'onRed' : 'ink'} numberOfLines={1} style={on && st.semibold}>{text}</T>
    </Pressable>
  );
}

export function List({ children }: { children: ReactNode }) {
  return <View style={st.list}>{children}</View>;
}

export function ListRow({ icon, img, title, sub, right, onPress, chevron, last, iconColor }: { icon?: IconName; img?: ImageSource; title: string; sub?: string; right?: ReactNode; onPress?: () => void; chevron?: boolean; last?: boolean; iconColor?: string }) {
  const content = (
    <>
      {icon && <Icon name={icon} color={iconColor} />}
      {img && <Avatar src={img} size="sm" />}
      <View style={st.grow}>
        <T v="headline" numberOfLines={2}>{title}</T>
        {!!sub && <T v="subhead" tone="mute" numberOfLines={1}>{sub}</T>}
      </View>
      {right}
      {chevron && <Icon name="right" size={size.iconSm} color={colors.mute} />}
    </>
  );
  if (onPress && right) {
    // A button inside a button confuses screen readers, so the row's own tap area stops before
    // the control on the right (a toggle, a + or a −).
    return (
      <View style={[st.lrow, st.lrowSplit, last && st.noBorder]}>
        <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.lrowMain, pressed && st.pressedBg]}>
          {icon && <Icon name={icon} color={iconColor} />}
          {img && <Avatar src={img} size="sm" />}
          <View style={st.grow}>
            <T v="headline" numberOfLines={2}>{title}</T>
            {!!sub && <T v="subhead" tone="mute" numberOfLines={1}>{sub}</T>}
          </View>
        </Pressable>
        {right}
      </View>
    );
  }
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.lrow, last && st.noBorder, pressed && st.pressedBg]}>{content}</Pressable>
  ) : (
    <View style={[st.lrow, last && st.noBorder]}>{content}</View>
  );
}

/** A tick box with its label. Starts unticked; the whole row is the touch target. */
export function CheckBox({ value, onChange, children, label }: { value: boolean; onChange: (v: boolean) => void; children: ReactNode; label: string }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: value }} aria-checked={value} onPress={() => onChange(!value)} style={st.check}>
      <View style={[st.box, value && st.boxOn]}>{value && <Icon name="check" size={size.iconSm} color={colors.onRed} />}</View>
      <View style={st.grow}>{children}</View>
    </Pressable>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return <Switch accessibilityLabel={label} style={st.switch} value={value} onValueChange={onChange} trackColor={{ true: colors.red, false: colors.line }} thumbColor={colors.bg} ios_backgroundColor={colors.line} {...webThumb} />;
}

/** react-native-web paints the 'on' thumb teal unless told otherwise. */
const webThumb = { activeThumbColor: colors.bg } as object;

export function Field({ label, info, ...p }: TextInputProps & { label: string; info?: string }) {
  return (
    <View style={st.field}>
      <Heading text={label} info={info} v="headline" />
      <TextInput placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} accessibilityLabel={label} {...p} style={[st.input, p.multiline && st.inputMulti, p.style]} />
    </View>
  );
}

/* ================= media ================= */
type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
const avatarPx: Record<AvatarSize, number> = { sm: size.avatarSm, md: size.avatar, lg: size.avatarLg, xl: size.avatarXl };
export function Avatar({ src, size: s = 'md', ring, label }: { src: ImageSource; size?: AvatarSize; ring?: boolean; label?: string }) {
  const px = avatarPx[s];
  // No label: the photo is decoration (the name is next to it), so screen readers skip it.
  return <Image source={src} accessibilityLabel={label ?? ''} style={[{ width: px, height: px, borderRadius: px / 2 }, st.panelBg, ring && st.ring]} contentFit="cover" />;
}

/** A neutral round badge with the person's initials, for people without a photo. */
export function Initials({ name, size: s = 'md' }: { name: string; size?: AvatarSize }) {
  const px = avatarPx[s];
  const letters = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');
  return (
    <View accessibilityLabel={name || 'Profile'} style={[{ width: px, height: px, borderRadius: px / 2 }, st.panelBg, st.initials]}>
      {letters ? <T v={s === 'sm' ? 'caption' : 'headline'} tone="red">{letters}</T> : <Icon name="user" size={px / 2} color={colors.mute} />}
    </View>
  );
}

/** A photo at one of the theme's standard heights. */
export function Photo({ src, h = 'hero', w = '100%', rounded = true, label }: { src: ImageSource; h?: keyof typeof imageHeight; w?: DimensionValue; rounded?: boolean; label?: string }) {
  return <Image source={src} accessibilityLabel={label ?? ''} style={[{ width: w, height: imageHeight[h] }, rounded && st.rounded, st.panelBg, rounded && st.imgEdge]} contentFit="cover" transition={150} />;
}

/** Square list thumbnail. */
export function Thumb({ src, label }: { src: ImageSource; label?: string }) {
  return <Image source={src} accessibilityLabel={label ?? ''} style={[st.thumb, st.imgEdge]} contentFit="cover" />;
}

/** Photo with a title over a dark gradient. */
export function Hero({ src, h = 'banner', title, sub, tag, play, rounded = true, onPress, children }: { src: ImageSource; h?: keyof typeof imageHeight; title?: string; sub?: string; tag?: string; play?: boolean; rounded?: boolean; onPress?: () => void; children?: ReactNode }) {
  const C = onPress ? Pressable : View;
  return (
    <C onPress={onPress} accessibilityRole={onPress ? 'button' : undefined} style={[{ height: imageHeight[h] }, rounded && st.rounded, st.clip]}>
      <Image source={src} accessibilityLabel="" style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      {(title || sub) && (
        <LinearGradient colors={EASED} locations={EASED_AT} style={st.heroOv}>
          {!!title && <T v="headline" tone="onRed" numberOfLines={2}>{title}</T>}
          {!!sub && <T v="footnote" tone="onRed" numberOfLines={2}>{sub}</T>}
        </LinearGradient>
      )}
      {!!tag && <View style={st.heroTag}><Pill text={tag} kind="solid" /></View>}
      {play && <View style={st.play}><Icon name="play" color={colors.onRed} /></View>}
      {children}
    </C>
  );
}

/** Image tile for grids and scrollers: photo + title + subtitle. */
export function Tile({ src, title, sub, badge, onPress, fallback, h = 'tile' }: { src?: ImageSource; title: string; sub?: string; badge?: string; onPress?: () => void; fallback?: string; h?: keyof typeof imageHeight }) {
  return (
    <Card flush onPress={onPress}>
      <View style={st.clipTop}>
        {src ? <Photo src={src} h={h} rounded={false} /> : <View style={[st.fallback, { height: imageHeight[h] }]}><T v="title3" tone="mute">{fallback ?? title}</T></View>}
      </View>
      {!!badge && <View style={st.tileBadge}><Pill text={badge} kind="solid" /></View>}
      <View style={st.tileText}>
        <T v="headline" numberOfLines={2}>{title}</T>
        {!!sub && <T v="footnote" tone="mute" numberOfLines={1}>{sub}</T>}
      </View>
    </Card>
  );
}

/** Number + label box used on dashboards and profiles. */
export function Stat({ value, label, icon, onPress }: { value: string; label: string; icon?: IconName; onPress?: () => void }) {
  const inner = (
    <>
      {icon && <Icon name={icon} color={colors.red} />}
      <T v="stat" numberOfLines={1} adjustsFontSizeToFit>{value}</T>
      <T v="footnote" tone="mute" center numberOfLines={2}>{label}</T>
    </>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [st.card, st.stat, pressed && st.pressed]}>{inner}</Pressable>
  ) : (
    <View style={[st.card, st.stat]}>{inner}</View>
  );
}

/* ================= styles ================= */
const st = StyleSheet.create({
  quoteText: { fontFamily: fonts.serif },
  // Hangs left of the text edge by about its own width.
  quoteMark: { position: 'absolute', left: -Math.round((type.body.fontSize ?? 17) * 0.42), top: 0 },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, minHeight: size.touch, paddingVertical: space.xs },
  box: { width: size.iconSm + space.md, height: size.iconSm + space.md, borderRadius: radius.sm, borderWidth: border.selected, borderColor: colors.mute, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  boxOn: { backgroundColor: colors.red, borderColor: colors.red },
  center: { textAlign: 'center' },
  semibold: { fontFamily: fonts.semibold },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  row: { flexDirection: 'row' },
  wrap: { flexWrap: 'wrap' },
  gapSm: { gap: space.sm },
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { padding: size.screenPad, paddingBottom: space.xxl, gap: space.lg },
  bleed: { marginHorizontal: -size.screenPad, flexGrow: 0 },
  edge: { position: 'absolute', top: 0, bottom: 0, width: size.screenPad },
  edgeL: { left: 0 },
  edgeR: { right: 0, width: size.screenPad + space.sm },
  imgEdge: { borderWidth: border.hairline, borderColor: colors.imageEdge },
  hscroll: { paddingHorizontal: size.screenPad, gap: space.md },
  hscrollTight: { gap: space.sm },
  hitem: { width: size.hCard },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: grid.gap },
  half: { width: grid.half },
  full: { width: '100%' },
  headerTitle: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: size.touch * 2, pointerEvents: 'box-none' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.touch + space.md, paddingHorizontal: space.sm, paddingVertical: space.xs, borderBottomWidth: border.hairline, borderBottomColor: colors.line, backgroundColor: colors.bg },
  heading: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  headingText: { flexDirection: 'row', alignItems: 'flex-start', gap: 1, flexShrink: 1 },
  // Superscript, like ®: tiny, raised to the top of the word, not a word of its own.
  infoHit: { width: size.touch, height: size.touch, margin: -(size.touch - size.info) / 2, alignItems: 'center', justifyContent: 'center' },
  info: { width: size.info, height: size.info, borderRadius: size.info / 2, borderWidth: border.hairline, borderColor: colors.red, alignItems: 'center', justifyContent: 'center', marginTop: 0 },
  infoGlyph: { fontFamily: fonts.bold, fontSize: size.info * 0.7, lineHeight: size.info * 0.85, color: colors.red, includeFontPadding: false },
  foot: { flexDirection: 'row', gap: space.md, paddingHorizontal: size.screenPad, paddingTop: space.md, borderTopWidth: border.hairline, borderTopColor: colors.line, backgroundColor: colors.bg },
  btn: { minHeight: size.button, paddingHorizontal: space.lg, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  btnSmall: { minHeight: size.buttonSmall, paddingHorizontal: space.md },
  primary: { backgroundColor: colors.red },
  primaryPressed: { backgroundColor: colors.redPressed },
  outline: { backgroundColor: colors.bg, borderWidth: border.strong, borderColor: colors.red },
  outlinePressed: { backgroundColor: colors.tint },
  soft: { backgroundColor: colors.panel },
  softPressed: { backgroundColor: colors.line },
  disabled: { opacity: 0.5 },
  // On (saved, reminder set): a ring as well as the colour, so it doesn't rely on colour alone.
  iconOn: { borderWidth: border.selected, borderColor: colors.red, backgroundColor: colors.tint },
  iconBtn: { width: size.touch, height: size.touch, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  pressedBg: { backgroundColor: colors.panel },
  pressed: { opacity: 0.85 },
  badge: { position: 'absolute', top: space.xs, right: space.xs, minWidth: size.badge, height: size.badge, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs },
  card: { borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.lg, padding: size.cardPad, gap: space.xs, backgroundColor: colors.bg, ...shadow.card },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  cardCenter: { alignItems: 'center' },
  flush: { padding: 0, gap: 0 },
  selected: { borderColor: colors.red, borderWidth: border.selected, backgroundColor: colors.tint },
  pill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingVertical: space.xxs, borderRadius: radius.pill },
  pillTint: { backgroundColor: colors.tint },
  pillPanel: { backgroundColor: colors.panel },
  pillSolid: { backgroundColor: colors.red },
  pillOutline: { borderWidth: border.hairline, borderColor: colors.red },
  note: { borderRadius: radius.md, padding: space.md, gap: space.xs },
  tabs: { borderBottomWidth: border.hairline, borderBottomColor: colors.line },
  tabsInner: { paddingHorizontal: size.screenPad, gap: space.xl },
  tab: { minHeight: size.touch, minWidth: size.touch, alignItems: 'center', justifyContent: 'center', borderBottomWidth: border.selected, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.red },
  seg: { flexDirection: 'row', backgroundColor: colors.panel, borderRadius: radius.pill, padding: space.xs, gap: space.xxs },
  segItem: { flex: 1, minHeight: size.touch, justifyContent: 'center', paddingHorizontal: space.sm, borderRadius: radius.pill },
  segOn: { backgroundColor: colors.red },
  chip: { minHeight: size.buttonSmall, justifyContent: 'center', paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: border.hairline, borderColor: colors.line, backgroundColor: colors.bg },
  chipOn: { backgroundColor: colors.red, borderColor: colors.red },
  list: { backgroundColor: colors.bg, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.lg, overflow: 'hidden' },
  lrowSplit: { paddingVertical: 0, paddingLeft: 0 },
  lrowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.md, paddingVertical: space.sm, minHeight: size.touch + space.md },
  switch: { minHeight: size.touch, minWidth: size.touch, justifyContent: 'center' },
  link: { minHeight: size.touch, paddingVertical: space.sm },
  lrow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, paddingVertical: space.sm, minHeight: size.touch + space.md, borderBottomWidth: border.hairline, borderBottomColor: colors.line },
  noBorder: { borderBottomWidth: 0 },
  field: { gap: space.sm },
  input: { ...type.body, minHeight: size.input, borderWidth: border.hairline, borderColor: colors.line, backgroundColor: colors.bg, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.md },
  inputMulti: { minHeight: size.input * 2, textAlignVertical: 'top' },
  panelBg: { backgroundColor: colors.panel },
  initials: { alignItems: 'center', justifyContent: 'center' },
  ring: { borderWidth: border.ring, borderColor: colors.bg },
  rounded: { borderRadius: radius.lg },
  clip: { overflow: 'hidden' },
  clipTop: { overflow: 'hidden', borderTopLeftRadius: radius.lg - 1, borderTopRightRadius: radius.lg - 1 },
  // Thumbs sit inside cards: inner radius = card radius − card padding, so the curves run parallel.
  thumb: { width: size.thumb, height: size.thumb, borderRadius: innerRadius(radius.lg, size.cardPad), backgroundColor: colors.panel },
  heroOv: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: space.xxl, paddingHorizontal: space.md, paddingBottom: space.md, gap: space.xxs },
  heroTag: { position: 'absolute', top: space.md, left: space.md },
  play: { position: 'absolute', alignSelf: 'center', top: '35%', width: size.touch + space.sm, height: size.touch + space.sm, borderRadius: radius.pill, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center' },
  fallback: { backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  tileBadge: { position: 'absolute', top: space.sm, right: space.sm },
  // Room for a two-line title and a subtitle, so tiles side by side are the same height.
  tileText: { padding: space.md, gap: space.xxs, minHeight: space.md * 2 + (type.headline.lineHeight ?? 22) * 2 + space.xxs + (type.footnote.lineHeight ?? 18) },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.md },
});
