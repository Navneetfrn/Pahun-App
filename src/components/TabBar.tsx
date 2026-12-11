import { StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { colors, fonts, radius, shadow, size, space, type } from '@/theme';
import { Icon, type IconName } from './Icon';

export type TabDef = { name: string; title: string; icon: IconName; centre?: boolean };

/**
 * Bottom tabs shared by the patron and artisan apps.
 * The active tab is raised into a red circle, so the highlight moves with you.
 * `centre` marks the tab that sits in the middle (Following / Followers).
 */
export function AppTabs({ tabs }: { tabs: TabDef[] }) {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.red,
        tabBarInactiveTintColor: colors.mute,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.line, minHeight: size.touch + space.xl },
        tabBarLabelStyle: { fontSize: type.caption.fontSize, fontFamily: fonts.medium },
        tabBarAllowFontScaling: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarLabel: ({ focused, color, children }) => (
              <Text allowFontScaling={false} style={[st.label, { color }, focused && st.labelOn]}>
                {children}
              </Text>
            ),
            tabBarIcon: ({ color, focused }) =>
              focused ? (
                <View style={st.raised}>
                  <Icon name={t.icon} color={colors.onRed} />
                </View>
              ) : (
                <Icon name={t.icon} color={String(color)} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}

const st = StyleSheet.create({
  raised: { width: size.tabCenter, height: size.tabCenter, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', marginTop: -space.xl, borderWidth: space.xs, borderColor: colors.bg, ...shadow.raised },
  label: { fontSize: type.caption.fontSize, fontFamily: fonts.medium },
  labelOn: { fontFamily: fonts.semibold },
});
