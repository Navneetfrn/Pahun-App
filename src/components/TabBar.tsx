import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { colors, fonts, radius, shadow, size, space, type } from '@/theme';
import { Icon, type IconName } from './Icon';

export type TabDef = { name: string; title: string; icon: IconName; centre?: boolean };

/** Bottom tabs shared by the patron and artisan apps. The `centre` tab is raised and red. */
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
            tabBarLabelStyle: t.centre ? { fontSize: type.caption.fontSize, fontFamily: fonts.semibold, color: colors.red } : undefined,
            tabBarIcon: ({ color, focused }) =>
              t.centre ? (
                <View style={[st.centre, focused && st.centreOn]}>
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
  centre: { width: size.tabCenter, height: size.tabCenter, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', marginTop: -space.xl, borderWidth: space.xs, borderColor: colors.bg, ...shadow.raised },
  centreOn: { backgroundColor: colors.redPressed },
});
