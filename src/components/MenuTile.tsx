import { StyleSheet, View } from 'react-native';
import { colors, size, space, type } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Card, Pill, T } from './ui';

/**
 * A square-ish tile that opens a section (a list, a page or a sheet). Used on the artisan Profile
 * and My Network so sections sit as a neat grid of tiles instead of one long list.
 */
export function MenuTile({ icon, title, sub, value, badge, onPress, compact }: { icon: IconName; title: string; sub?: string; value?: string; badge?: string; onPress: () => void; compact?: boolean }) {
  // Compact: icon beside the text, so a Profile's tiles fit on one screen without scrolling.
  if (compact) {
    return (
      <Card onPress={onPress}>
        <View style={st.row}>
          <Icon name={icon} color={colors.red} />
          <View style={[st.text, st.grow]}>
            <T v="headline" numberOfLines={2}>{title}</T>
            {!!sub && <T v="footnote" tone="mute" numberOfLines={1}>{sub}</T>}
            {!!badge && <Pill text={badge} kind="solid" />}
          </View>
        </View>
      </Card>
    );
  }
  return (
    <Card onPress={onPress}>
      <View style={st.top}>
        <Icon name={icon} color={colors.red} />
        {!!badge && <Pill text={badge} kind="solid" />}
      </View>
      {!!value && <T v="title2" numberOfLines={1}>{value}</T>}
      {/* The same room on every tile (two title lines and a subtitle), so tiles side by side and
          row to row are the same size; a short title leaves the space at the bottom. */}
      <View style={st.text}>
        <T v="headline" numberOfLines={2}>{title}</T>
        {!!sub && <T v="footnote" tone="mute" numberOfLines={1}>{sub}</T>}
      </View>
    </Card>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm },
  grow: { flex: 1 },
  text: { gap: space.xxs, minHeight: (type.headline.lineHeight ?? 22) * 2 + (type.footnote.lineHeight ?? 18) + space.xxs },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: size.icon, gap: space.xs },
});
