import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ArtisanRow } from '@/components/common';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Chip, Heading, Header, HScroll, List, Pill, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { CAUSES, CATEGORIES, STATES, causeLabel, craftById, useCatalogue, type Cause } from '@/data/crafts';
import { causesOf, findArtisans } from '@/data/tags';
import { useApp } from '@/store/app';

/**
 * Find artisans to support by your own reasons: a cause, a home state or a kind of craft.
 * Opens pre-filtered from a craft page, a state, or the patron's saved reasons.
 */
export default function Discover() {
  useCatalogue((s) => s.version);
  const p = useLocalSearchParams<{ craft?: string; state?: string; cause?: Cause; category?: string }>();
  const prefs = useApp((s) => s.supportPrefs);
  const setPrefs = useApp((s) => s.setSupportPrefs);
  const [cause, setCause] = useState<Cause | undefined>(p.cause);
  const [state, setState] = useState<string | undefined>(p.state);
  const [category, setCategory] = useState<string | undefined>(p.category);
  const craft = p.craft ? craftById(p.craft) : undefined;
  const list = findArtisans({ craft: craft?.id, cause, state, category });

  const save = () => {
    setPrefs({ causes: cause ? [...new Set([...prefs.causes, cause])] : prefs.causes, state: state ?? prefs.state });
    toast('Saved to your reasons');
  };

  return (
    <Screen>
      <Header title="Find artisans" info={INFO.tags} />
      <Body>
        {craft && <Pill text={craft.name} icon="palette" kind="solid" />}
        <Heading text="Why I support" v="headline" info={INFO.causes} />
        <Row wrap gap="xs">
          {CAUSES.map((c) => <Chip key={c.id} text={c.label} on={cause === c.id} onPress={() => setCause(cause === c.id ? undefined : c.id)} />)}
        </Row>
        <Heading text="Home state" v="headline" />
        <HScroll tight>
          {STATES.map((s) => <Chip key={s} text={s} on={state === s} onPress={() => setState(state === s ? undefined : s)} />)}
        </HScroll>
        <Heading text="Kind of craft" v="headline" />
        <HScroll tight>
          {CATEGORIES.map((c) => <Chip key={c} text={c} on={category === c} onPress={() => setCategory(category === c ? undefined : c)} />)}
        </HScroll>

        <Heading text={`${list.length} ${list.length === 1 ? 'artisan' : 'artisans'}`} right={(cause || state) ? <Button small kind="soft" icon="heart" title="Save" onPress={save} /> : undefined} />
        {list.length ? (
          <List>
            {list.map((a, i) => (
              <ArtisanRow key={a.id} a={a} last={i === list.length - 1} right={<T v="caption" tone="red">{causesOf(a).slice(0, 2).map(causeLabel).join(' · ')}</T>} />
            ))}
          </List>
        ) : (
          <Card tone="tint" center>
            <T v="headline" center>No one here yet</T>
            <Button small kind="outline" title="Browse crafts" onPress={() => router.navigate('/explore')} />
          </Card>
        )}
      </Body>
    </Screen>
  );
}
