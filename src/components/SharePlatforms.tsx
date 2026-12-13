import { useState } from 'react';
import { toast } from './overlay';
import { Card, Heading, IconButton, List, ListRow, T } from './ui';
import { PLATFORMS, platformById } from '@/lib/sharePlatforms';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

/**
 * Patron: the platforms they share on. The ones picked here are the only buttons they see when
 * sharing an artisan, plus "Other" for the phone's own share menu. Two to start with; the rest
 * sit in a list that opens on tap.
 */
export function SharePlatformsSection() {
  const picked = useApp((s) => s.sharePlatforms);
  const set = useApp((s) => s.set);
  const [open, setOpen] = useState(false);
  const mine = picked.map(platformById).filter((p) => !!p);
  const rest = PLATFORMS.filter((p) => !picked.includes(p.id));
  const save = (ids: string[]) => set({ sharePlatforms: ids });
  return (
    <>
      <Heading text="My sharing platforms" v="headline" />
      <List>
        {mine.map((p, i) => (
          <ListRow key={p.id} icon={p.icon} title={p.name} sub="Shown when you share" last={i === mine.length - 1}
            right={<IconButton name="minus" label={`Remove ${p.name}`} onPress={() => save(picked.filter((x) => x !== p.id))} />} />
        ))}
        {!mine.length && <ListRow title="No platforms picked" sub="You'll see your phone's share menu" last />}
      </List>
      {rest.length > 0 && (
        <List>
          <ListRow icon={open ? 'minus' : 'plus'} title="More platforms" sub={`${rest.length} more to choose from`} last={!open} onPress={() => setOpen(!open)} />
          {open && rest.map((p, i) => (
            <ListRow key={p.id} icon={p.icon} title={p.name} last={i === rest.length - 1}
              right={<IconButton name="plus" color={colors.red} label={`Add ${p.name}`} onPress={() => { save([...picked, p.id]); toast(`${p.name} added to your share buttons`); }} />} />
          ))}
        </List>
      )}
      <Card tone="panel">
        <T v="footnote" tone="mute">When you share an artisan, Pahun opens the app you pick with the story and your personal link filled in. You tap Post. Pahun never posts for you or asks for your password.</T>
      </Card>
    </>
  );
}
