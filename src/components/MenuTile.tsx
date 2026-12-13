import { StyleSheet, View } from 'react-native';
import { colors, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Card, Pill, T } from './ui';

/**
 * A square-ish tile that opens a section (a list, a page or a sheet). Used on the artisan Profile
 * and My Network so sections sit as a neat grid of tiles instead of one long list.
 */
export function MenuTile({ icon, title, sub, value, badge, onPress }: { icon: IconName; title: string; sub?: string; value?: string; badge?: string; onPress: () => void }) {
  return (
    <Card onPress={onPress}>
      <View style={st.top}>
        <Icon name={icon} color={colors.red} />
        {!!badge && <Pill text={badge} kind="solid" />}
      </View>
      {!!value && <T v="title2" numberOfLines={1}>{value}</T>}
      <T v="headline" numberOfLines={2}>{title}</T>
      {!!sub && <T v="footnote" tone="mute" numberOfLines={1}>{sub}</T>}
    </Card>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.icon, gap: space.xs },
});
