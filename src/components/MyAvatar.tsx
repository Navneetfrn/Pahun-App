/**
 * The signed-in person's own picture, the same on every screen: their uploaded photo, or a
 * neutral initials badge when there is none. The demo keeps its sample people.
 */
import { StyleSheet, View } from 'react-native';
import { IMG } from '@/data/images';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';
import { Icon } from './Icon';
import { Avatar, Initials } from './ui';

type Size = 'sm' | 'md' | 'lg' | 'xl';

export function MyAvatar({ size: s = 'md', camera }: { size?: Size; camera?: boolean }) {
  const role = useApp((x) => x.role);
  const name = useApp((x) => x.displayName);
  const photo = useApp((x) => x.photoUrl);
  const pic = config.demoMode ? <Avatar src={IMG[role === 'patron' ? 'maya' : 'ananya_av']} size={s} /> : photo ? <Avatar src={{ uri: photo }} size={s} /> : <Initials name={name} size={s} />;
  if (!camera) return pic;
  return (
    <View>
      {pic}
      <View style={st.badge} accessibilityLabel="Change photo">
        <Icon name="cam" size={size.iconSm - 4} color={colors.onRed} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  badge: {
    position: 'absolute', right: -2, bottom: -2, width: size.iconSm + 8, height: size.iconSm + 8, borderRadius: (size.iconSm + 8) / 2,
    backgroundColor: colors.red, borderWidth: 2, borderColor: colors.bg, alignItems: 'center', justifyContent: 'center',
  },
});
