import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { border, colors, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { T } from './ui';

/**
 * A tappable row that opens to show longer text. Used where a screen needs more than a
 * line or two, so the closed screen still follows the short-text rule.
 */
export function Fold({ title, icon, children, open: start = false, last }: { title: string; icon?: IconName; children: ReactNode; open?: boolean; last?: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <View style={[st.wrap, last && st.last]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={({ pressed }) => [st.head, pressed && st.pressed]}>
        {icon && <Icon name={icon} color={colors.red} />}
        <T v="headline" style={st.grow}>{title}</T>
        <View style={open && st.turned}><Icon name="right" size={size.iconSm} color={colors.mute} /></View>
      </Pressable>
      {open && <View style={st.body}>{children}</View>}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { borderBottomWidth: border.hairline, borderBottomColor: colors.line },
  last: { borderBottomWidth: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.md, minHeight: size.touch + space.md },
  pressed: { backgroundColor: colors.panel },
  grow: { flex: 1 },
  turned: { transform: [{ rotate: '90deg' }] },
  body: { paddingHorizontal: space.md, paddingBottom: space.md, gap: space.sm },
});
