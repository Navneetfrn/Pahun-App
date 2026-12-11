import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { colors, fonts, motion, radius, shadow, size, space, type } from '@/theme';
import { Icon, type IconName } from './Icon';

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
  const [width, setWidth] = useState(0);
  const [x] = useState(() => new Animated.Value(state.index));
  const [lift] = useState(() => new Animated.Value(1));
  const count = state.routes.length;
  const slot = width / Math.max(count, 1);

  useEffect(() => {
    // Glide across, with a small dip and rise so the move reads as one continuous motion.
    Animated.parallel([
      Animated.timing(x, { toValue: state.index, duration: motion.slide, easing: Easing.inOut(Easing.cubic), useNativeDriver: native }),
      Animated.sequence([
        Animated.timing(lift, { toValue: 0.88, duration: motion.slide / 2, easing: Easing.out(Easing.quad), useNativeDriver: native }),
        Animated.timing(lift, { toValue: 1, duration: motion.slide / 2, easing: Easing.out(Easing.back(2)), useNativeDriver: native }),
      ]),
    ]).start();
  }, [state.index, x, lift]);

  const translateX = x.interpolate({
    inputRange: [0, Math.max(count - 1, 1)],
    outputRange: [slot / 2 - size.tabCenter / 2, slot * (Math.max(count - 1, 1) + 0.5) - size.tabCenter / 2],
  });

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
    Animated.timing(v, { toValue: focused ? 1 : 0, duration: motion.slide, easing: Easing.inOut(Easing.cubic), useNativeDriver: native }).start();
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
  row: { flexDirection: 'row' },
  overlay: { position: 'absolute', left: 0, right: 0, top: space.xs },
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
    ...shadow.raised,
  },
});
