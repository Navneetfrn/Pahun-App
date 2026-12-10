import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ARTISANS, type Artisan, type Craft } from '@/data/sample';
import { IMG } from '@/data/images';
import { useApp } from '@/store/app';
import { colors, fonts } from '@/theme';
import { Icon } from './Icon';
import { openSheet } from './overlay';
import { IconButton, List, ListRow, Pill, T } from './ui';

export function CartButton() {
  const n = useApp((s) => s.cart.length);
  return <IconButton name="cart" label="Cart" badge={n} onPress={() => router.push('/cart')} />;
}

export function NotifButton({ badge }: { badge?: number }) {
  return (
    <IconButton
      name="bell"
      label="Notifications"
      badge={badge}
      onPress={() =>
        openSheet(
          <>
            <T v="h3" style={{ marginTop: 4 }}>Notifications</T>
            <List>
              {[
                ['mega', 'Ananya Devi is live at Surajkund stall 24'],
                ['truck', 'Your Tree of Life painting has shipped'],
                ['heart', 'Rameshwar Lal thanked you for sharing'],
                ['cal', 'City meet in Bengaluru on Sunday, 13 Dec'],
              ].map(([i, t], k, a) => (
                <ListRow key={t} icon={i as 'bell'} title={t} last={k === a.length - 1} />
              ))}
            </List>
          </>,
        )
      }
    />
  );
}

export const statusKind = (sc: Craft['sc']) => (sc === 'g' ? 'outline' : sc === 'm' ? 'panel' : 'tint') as 'outline' | 'panel' | 'tint';

export function CraftTile({ c }: { c: Craft }) {
  return (
    <Pressable onPress={() => router.push(`/craft/${c.id}`)} style={{ width: '48.5%', borderRadius: 12, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', backgroundColor: colors.bg }}>
      {c.img ? (
        <Image source={IMG[c.img]} style={{ width: '100%', height: 90 }} contentFit="cover" />
      ) : (
        <View style={{ height: 90, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' }}>
          <T v="serif" mute>{c.name.split(' ')[0]}</T>
        </View>
      )}
      {c.onPahun > 0 && (
        <View style={{ position: 'absolute', top: 7, right: 7, backgroundColor: colors.red, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
          <T v="xs" style={{ color: colors.onRed, fontFamily: fonts.semibold, fontSize: 10.5 }}>{c.onPahun} artisans</T>
        </View>
      )}
      <View style={{ padding: 9 }}>
        <T v="sm" bold>{c.name}</T>
        <T v="xs" mute>{c.region.split(',').slice(-2).join(',').trim()}</T>
      </View>
    </Pressable>
  );
}

export function ArtisanRow({ a, last }: { a: Artisan; last?: boolean }) {
  return <ListRow img={IMG[a.av]} title={a.name} sub={`${a.role} · ${a.state}`} chevron last={last} onPress={() => router.push(`/artisan/${a.id}`)} />;
}

export function AllArtisansList() {
  const all = Object.values(ARTISANS);
  return (
    <List>
      {all.map((a, i) => (
        <ArtisanRow key={a.id} a={a} last={i === all.length - 1} />
      ))}
    </List>
  );
}

export function GiPill({ text }: { text: string }) {
  return <Pill text={text} kind="outline" icon="badge" />;
}

export function Chevron() {
  return <Icon name="right" size={16} color={colors.mute} />;
}
