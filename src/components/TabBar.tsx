import { Tabs } from 'expo-router';
import { colors, fonts } from '@/theme';
import { Icon, type IconName } from './Icon';

/** Shared bottom-tab look for both the patron and artisan apps. */
export function AppTabs({ tabs }: { tabs: { name: string; title: string; icon: IconName }[] }) {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.red,
        tabBarInactiveTintColor: colors.mute,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.line },
        tabBarLabelStyle: { fontSize: 10.5, fontFamily: fonts.medium },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {tabs.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}
