import { router } from 'expo-router';
import { ARTISANS, type Artisan, type Craft } from '@/data/sample';
import { IMG } from '@/data/images';
import { artisanCount } from '@/data/tags';
import { contentUri } from '@/services/content';
import { useApp } from '@/store/app';
import { openSheet } from './overlay';
import { IconButton, List, ListRow, T, Tile } from './ui';
import type { IconName } from './Icon';

export function CartButton() {
  const n = useApp((s) => s.cart.length);
  return <IconButton name="cart" label="Cart" badge={n} onPress={() => router.push('/cart')} />;
}

const NOTIFS: [IconName, string][] = [
  ['mega', 'Ananya Devi is live at Surajkund'],
  ['truck', 'Your painting has shipped'],
  ['heart', 'Rameshwar Lal thanked you'],
  ['cal', 'Bengaluru meet on Sunday'],
];

export function NotifButton({ badge }: { badge?: number }) {
  return (
    <IconButton
      name="bell"
      label="Notifications"
      badge={badge}
      onPress={() =>
        openSheet(
          <>
            <T v="title3">Notifications</T>
            <List>
              {NOTIFS.map(([i, t], k) => <ListRow key={t} icon={i} title={t} last={k === NOTIFS.length - 1} />)}
            </List>
          </>,
        )
      }
    />
  );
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

export function ArtisanRow({ a, last, right }: { a: Artisan; last?: boolean; right?: React.ReactNode }) {
  return <ListRow img={IMG[a.av]} title={a.name} sub={a.role} chevron={!right} right={right} last={last} onPress={() => router.push(`/artisan/${a.id}`)} />;
}

export function AllArtisansList() {
  const all = Object.values(ARTISANS);
  return <List>{all.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === all.length - 1} />)}</List>;
}
