import { router } from 'expo-router';
import { ARTISANS, type Artisan, type Craft } from '@/data/sample';
import { IMG } from '@/data/images';
import { causeLabel } from '@/data/crafts';
import { artisanCount, causesOf } from '@/data/tags';
import { contentUri } from '@/services/content';
import { useApp } from '@/store/app';
import { StyleSheet, View } from 'react-native';
import { imageHeight, space } from '@/theme';
import type { LiveArtisan } from '@/services/stalls';
import { Card, IconButton, Initials, List, ListRow, Photo, Pill, T, Tile } from './ui';

export function CartButton() {
  const n = useApp((s) => s.cart.length);
  return <IconButton name="cart" label="Cart" badge={n} onPress={() => router.push('/cart')} />;
}

/** The bell in headers. Opens the full Notifications page. */
export function NotifButton({ badge }: { badge?: number }) {
  return <IconButton name="bell" label={badge ? `Notifications, ${badge} new` : 'Notifications'} badge={badge} onPress={() => router.push('/me/notifications')} />;
}

export const statusKind = (sc: Craft['sc']) => (sc === 'g' ? 'outline' : sc === 'm' ? 'panel' : 'tint') as 'outline' | 'panel' | 'tint';

/** Bundled sample photo first, then the content pack's openly licensed photo, else none. */
export function craftImage(c: Craft) {
  if (c.img && IMG[c.img]) return IMG[c.img];
  const uri = contentUri(c.photo);
  return uri ? { uri } : undefined;
}

export function CraftTile({ c }: { c: Craft }) {
  return (
    <Tile
      src={craftImage(c)}
      fallback={c.name.split(' ')[0]}
      title={c.name}
      sub={c.state}
      badge={artisanCount(c.id) ? String(artisanCount(c.id)) : undefined}
      onPress={() => router.push(`/craft/${c.id}`)}
    />
  );
}

/**
 * Artisan card for horizontal rows: photo, name, craft, and their tags (home state and one
 * cause, e.g. Women-led), so patrons can choose for their own reasons. Always the same size.
 */
export function ArtisanCard({ a }: { a: Artisan }) {
  const cause = causesOf(a)[0];
  return (
    <Card flush onPress={() => router.push(`/artisan/${a.id}`)}>
      <View style={cs.clip}><Photo src={IMG[a.img]} h="tile" rounded={false} /></View>
      <View style={cs.text}>
        <T v="headline" numberOfLines={1}>{a.name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{a.role}</T>
        <View style={cs.tags}>
          <Pill text={a.state} icon="pin" />
          {cause ? <Pill text={causeLabel(cause)} /> : null}
        </View>
      </View>
    </Card>
  );
}

const cs = StyleSheet.create({
  clip: { overflow: 'hidden', height: imageHeight.tile },
  noPhoto: { height: imageHeight.tile, alignItems: 'center', justifyContent: 'center' },
  text: { padding: space.md, gap: space.xxs },
  // Two tag lines on every card (state, then cause) so cards in a row line up.
  tags: { marginTop: space.xs, gap: space.xs, alignItems: 'flex-start', minHeight: 2 * 24 + space.xs },
});

/** Card for an artisan who joined for real (from the database). Same size as ArtisanCard. */
export function LiveArtisanCard({ a }: { a: LiveArtisan }) {
  return (
    <Card flush onPress={() => router.push(`/artisan/${a.slug || a.id}`)}>
      <View style={cs.clip}>{a.avatar ? <Photo src={{ uri: a.avatar }} h="tile" rounded={false} /> : <View style={cs.noPhoto}><Initials name={a.name} size="xl" /></View>}</View>
      <View style={cs.text}>
        <T v="headline" numberOfLines={1}>{a.name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{a.craft || 'Artisan'}</T>
        <View style={cs.tags}>
          {a.state ? <Pill text={a.state} icon="pin" /> : null}
          {a.verified ? <Pill text="Verified" icon="badge" /> : <Pill text="New on Pahun" />}
        </View>
      </View>
    </Card>
  );
}

export function LiveArtisanRow({ a, last }: { a: LiveArtisan; last?: boolean }) {
  return <ListRow img={a.avatar ? { uri: a.avatar } : undefined} icon={a.avatar ? undefined : 'user'} title={a.name} sub={[a.craft, a.state].filter(Boolean).join(' · ')} chevron last={last} onPress={() => router.push(`/artisan/${a.slug || a.id}`)} />;
}

export function ArtisanRow({ a, last, right }: { a: Artisan; last?: boolean; right?: React.ReactNode }) {
  return <ListRow img={IMG[a.av]} title={a.name} sub={a.role} chevron={!right} right={right} last={last} onPress={() => router.push(`/artisan/${a.id}`)} />;
}

export function AllArtisansList() {
  const all = Object.values(ARTISANS);
  return <List>{all.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === all.length - 1} />)}</List>;
}
