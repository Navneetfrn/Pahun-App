import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Tabs, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { border, colors, ease, fonts, layer, motion, radius, shadow, size, space, type } from '@/theme';
import { Icon, type IconName } from './Icon';
import { useKeyboardOpen } from '@/lib/keyboard';
import { dur } from '@/lib/motion';

export type TabDef = { name: string; title: string; icon: IconName; centre?: boolean };

const native = Platform.OS !== 'web';

/**
 * Bottom tabs shared by the patron and artisan apps.
 * A single raised red circle glides to whichever tab is active.
 * `centre` marks the tab that sits in the middle (Following / Followers).
 */
export function AppTabs({ tabs }: { tabs: TabDef[] }) {
  return (
    <Tabs
      tabBar={(p) => <SlidingTabBar {...p} tabs={tabs} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      {tabs.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title }} />
      ))}
    </Tabs>
  );
}

function SlidingTabBar({ state, emitter, navigateToTab, insets, tabs }: BottomTabBarProps & { tabs: TabDef[] }) {
  const typing = useKeyboardOpen();
  const [width, setWidth] = useState(0);
  const [x] = useState(() => new Animated.Value(state.index));
  const [lift] = useState(() => new Animated.Value(1));
  const count = state.routes.length;
  const slot = width / Math.max(count, 1);

  useEffect(() => {
    // Glide across, with a small dip and rise so the move reads as one continuous motion.
    Animated.parallel([
      Animated.timing(x, { toValue: state.index, duration: dur(motion.slide), easing: ease.standard, useNativeDriver: native }),
      Animated.sequence([
        Animated.timing(lift, { toValue: 0.88, duration: dur(motion.slide / 2), easing: ease.out, useNativeDriver: native }),
        Animated.timing(lift, { toValue: 1, duration: dur(motion.slide / 2), easing: ease.bounce, useNativeDriver: native }),
      ]),
    ]).start();
  }, [state.index, x, lift]);

  const translateX = x.interpolate({
    inputRange: [0, Math.max(count - 1, 1)],
    outputRange: [slot / 2 - size.tabCenter / 2, slot * (Math.max(count - 1, 1) + 0.5) - size.tabCenter / 2],
  });

  if (typing) return null; // out of the way while someone types (board 323)
  return (
    <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, space.sm) }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {/* Resting icons and labels sit under the bubble, so it covers them cleanly as it passes. */}
      <View style={st.row} role="tablist">
        {state.routes.map((route, i) => {
          const t = tabs.find((d) => d.name === route.name);
          if (!t) return null;
          const focused = i === state.index;
          const onPress = () => {
            const ev = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !ev.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable key={route.key} onPress={onPress} role="tab" aria-selected={focused} accessibilityLabel={t.title} style={st.item}>
              <TabIcon name={t.icon} focused={focused} layer="rest" />
              <Text allowFontScaling={false} style={[st.label, focused && st.labelOn]}>{t.title}</Text>
            </Pressable>
          );
        })}
      </View>
      {width > 0 && (
        <Animated.View pointerEvents="none" style={[st.bubble, { transform: [{ translateX }, { scale: lift }] }]} />
      )}
      {/* The white icon of the active tab rides on top of the bubble. */}
      <View pointerEvents="none" style={[st.row, st.overlay]}>
        {state.routes.map((route, i) => {
          const t = tabs.find((d) => d.name === route.name);
          return (
            <View key={route.key} style={st.item}>
              {t && <TabIcon name={t.icon} focused={i === state.index} layer="raised" />}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** One icon layer. "rest" fades out as the tab becomes active; "raised" fades in, white, on the bubble. */
function TabIcon({ name, focused, layer }: { name: IconName; focused: boolean; layer: 'rest' | 'raised' }) {
  const [v] = useState(() => new Animated.Value(focused ? 1 : 0));
  useEffect(() => {
    Animated.timing(v, { toValue: focused ? 1 : 0, duration: dur(motion.slide), easing: ease.standard, useNativeDriver: native }).start();
  }, [focused, v]);
  const rise = v.interpolate({ inputRange: [0, 1], outputRange: [0, -raise] });
  const opacity = layer === 'raised' ? v : v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  return (
    <Animated.View style={[st.iconBox, st.iconCenter, { opacity, transform: [{ translateY: rise }] }]}>
      <Icon name={name} color={layer === 'raised' ? colors.onRed : colors.mute} />
    </Animated.View>
  );
}

/** How far the active icon rises into the bubble. */
const raise = space.lg;
const bubbleTop = space.xs - raise + (size.icon - size.tabCenter) / 2;

const st = StyleSheet.create({
  bar: { backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: space.xs },
  // On inner pages the bar sits under scrolling content, so give it a clearer dividing line.
  globalBar: { borderTopWidth: border.hairline, borderTopColor: colors.line, paddingTop: space.sm },
  row: { flexDirection: 'row' },
  overlay: { position: 'absolute', left: 0, right: 0, top: space.xs, zIndex: layer.nav },
  item: { flex: 1, alignItems: 'center', minHeight: size.touch, gap: space.xxs },
  iconBox: { width: size.icon, height: size.icon },
  iconCenter: { alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: type.caption.fontSize, fontFamily: fonts.medium, color: colors.mute },
  labelOn: { fontFamily: fonts.semibold, color: colors.red },
  bubble: {
    position: 'absolute',
    left: 0,
    top: bubbleTop,
    width: size.tabCenter,
    height: size.tabCenter,
    borderRadius: radius.pill,
    backgroundColor: colors.red,
    borderWidth: space.xs,
    borderColor: colors.bg,
    ...shadow.red,
  },
});

/* ================= tabs on every page ================= */

/** The tab routes of each side, in bar order. Their layouts and the bar on inner pages share them. */
export function useSideTabs(): (TabDef & { path: string })[] {
  const t = useT();
  const role = useApp((s) => s.role);
  return role === 'patron'
    ? [
        { name: 'explore', path: '/explore', title: 'Explore', icon: 'compass' },
        { name: 'learn', path: '/learn', title: 'Learn', icon: 'book' },
        { name: 'following', path: '/following', title: 'My Network', icon: 'users', centre: true },
        { name: 'melas', path: '/melas', title: 'Melas', icon: 'store' },
        { name: 'settings', path: '/settings', title: 'Profile', icon: 'user' },
      ]
    : [
        { name: 'hub', path: '/hub', title: t('explore'), icon: 'compass' },
        { name: 'upload', path: '/upload', title: t('upload'), icon: 'upload' },
        { name: 'followers', path: '/followers', title: t('network'), icon: 'users', centre: true },
        { name: 'fairs', path: '/fairs', title: t('melas'), icon: 'store' },
        { name: 'account', path: '/account', title: t('profile'), icon: 'user' },
      ];
}

const TAB_PATHS = ['/explore', '/learn', '/following', '/melas', '/settings', '/hub', '/upload', '/followers', '/fairs', '/account'];
/** Pages without the bar: the tab pages (they have their own), sign-in, and the payment step. */
const NO_BAR = [/^\/$/, /^\/welcome/, /^\/auth/, /^\/order\//, /^\/cart/];

/** Whether the shared bottom bar shows on this page. Screen uses it to skip its own bottom inset. */
export function useGlobalNav() {
  const path = usePathname();
  const signedIn = useApp((s) => s.signedIn);
  return signedIn && !TAB_PATHS.includes(path) && !NO_BAR.some((r) => r.test(path));
}

/** Which tab an inner page belongs to, so it stays highlighted there. */
function parentTab(path: string, role: string) {
  const artisan: [RegExp, string][] = [[/^\/me\/(followers|requests|artisans|updates|notifications)/, 'followers'], [/^\/(me|sales|payouts)/, 'account'], [/^\/thanks/, 'followers'], [/^\/class\//, 'fairs']];
  const patron: [RegExp, string][] = [[/^\/me\/notifications/, 'following'], [/^\/me/, 'settings'], [/^\/(craft|map|discover|product|artisan|cart)/, 'explore'], [/^\/network/, 'following'], [/^\/class\//, 'melas']];
  return (role === 'patron' ? patron : artisan).find(([r]) => r.test(path))?.[1];
}

/**
 * The same bottom bar on inner pages (product, artisan, sales, tile pages…), so people can jump
 * to another tab without pressing back. Drawn as a plain bar: the page's own tab is in red.
 */
export function GlobalNav() {
  const show = useGlobalNav();
  const tabs = useSideTabs();
  const path = usePathname();
  const role = useApp((s) => s.role);
  const insets = useSafeAreaInsets();
  // Out of the way while someone types (board 323).
  const typing = useKeyboardOpen();
  if (!show || typing) return null;
  const on = parentTab(path, role);
  return (
    <View style={[st.bar, st.globalBar, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      <View style={st.row} role="tablist">
        {tabs.map((d) => {
          const focused = d.name === on;
          return (
            <Pressable key={d.name} role="tab" aria-selected={focused} accessibilityLabel={d.title} style={st.item} onPress={() => router.navigate(d.path as never)}>
              <View style={[st.iconBox, st.iconCenter]}><Icon name={d.icon} color={focused ? colors.red : colors.mute} /></View>
              <Text allowFontScaling={false} style={[st.label, focused && st.labelOn]}>{d.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
