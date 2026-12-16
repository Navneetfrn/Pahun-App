import { useState } from 'react';
import { toast } from './overlay';
import { Heading, IconButton, List, ListRow, T } from './ui';
import { openPlatformHome, PLATFORMS, platformById } from '@/lib/sharePlatforms';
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
      <T v="callout">These become your one-tap share buttons. When you share an artisan, you see only these, plus your phone's own share menu. Tap a platform to open it and check you're signed in there. Pahun fills in the post; you tap Post. Pahun never posts for you or asks for your password.</T>
      <Heading text="My sharing platforms" v="headline" />
      <List>
        {mine.map((p, i) => (
          <ListRow key={p.id} icon={p.icon} title={p.name} sub="Tap to open and sign in" last={i === mine.length - 1}
            onPress={() => { openPlatformHome(p).catch(() => toast(`Could not open ${p.name}`)); }}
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
    </>
  );
}
