import { ScamNote } from '@/components/ScamNote';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanCard, ArtisanRow, CartButton, CraftTile, LiveArtisanCard, LiveArtisanRow, NotifButton, craftImage } from '@/components/common';
import { Icon } from '@/components/Icon';
import { MasterCard, openAllMasters } from '@/components/Masters';
import { closeSheet, openSheet } from '@/components/overlay';
import { Body, Button, Card, Chip, Grid, Half, Heading, HItem, HScroll, List, ListRow, Row, Screen, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { CATEGORIES, CRAFTS, useCatalogue, type Craft } from '@/data/crafts';
import { MASTERS, MASTERS_NOTE } from '@/data/masters';
import { ARTISANS } from '@/data/sample';
import { listLiveArtisans } from '@/services/artisans';
import type { LiveArtisan } from '@/services/stalls';
import { border, colors, imageHeight, maxFontScale, radius, size, space, type } from '@/theme';

const TABS = ['Art forms', 'States', 'GI tagged', 'Masters'];

const PAGE = 50;
const has = (s: string, words: (string | undefined)[]) => words.join(' ').toLowerCase().includes(s);

/** A small search box for the long lists under the tabs (there are hundreds of GI crafts). */
function ListSearch({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <Row gap="sm" style={st.search}>
      <Icon name="search" size={size.iconSm} color={colors.mute} />
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel={placeholder} returnKeyType="search" />
      {!!value && (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={space.sm}>
          <Icon name="x" size={size.iconSm} color={colors.mute} />
        </Pressable>
      )}
    </Row>
  );
}

function StateCrafts({ state, crafts }: { state: string; crafts: Craft[] }) {
  const [f, setF] = useState('');
  const s = f.trim().toLowerCase();
  const list = s ? crafts.filter((c) => has(s, [c.name, c.category, c.region])) : crafts;
  return (
    <>
      <T v="title3">{state}</T>
      {crafts.length > 8 && <ListSearch value={f} onChange={setF} placeholder={`Search ${crafts.length} crafts of ${state}`} />}
      <List>
        {list.map((c, i) => (
          <ListRow key={c.id} img={craftImage(c)} icon={craftImage(c) ? undefined : 'palette'} title={c.name} sub={c.category} chevron last={i === list.length - 1} onPress={() => { closeSheet(); router.push(`/craft/${c.id}`); }} />
        ))}
        {!list.length && <ListRow title="No match" sub="Try another word" last />}
      </List>
      <Button icon="users" title={`Artisans from ${state}`} onPress={() => { closeSheet(); router.push({ pathname: '/discover', params: { state } }); }} />
    </>
  );
}

function openState(state: string, crafts: Craft[]) {
  openSheet(<StateCrafts state={state} crafts={crafts} />);
}

function Filters() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const chip = (x: string) => <Chip key={x} text={x} on={on[x]} onPress={() => setOn({ ...on, [x]: !on[x] })} />;
  return (
    <>
      <T v="title3">Filters</T>
      <T v="headline">Craft status</T>
      <Row wrap gap="sm">{['Widely practised', 'Declining', 'Endangered'].map(chip)}</Row>
      <T v="headline">Show</T>
      <Row wrap gap="sm">{['GI tagged', 'Classes', 'At a mela', 'Ships abroad'].map(chip)}</Row>
      <Button title="Apply" onPress={closeSheet} />
    </>
  );
}

export default function Explore() {
  const [tab, setTab] = useState(0);
  const [q, setQ] = useState('');
  // "Meet the artisans": Pahun artisans, or famous masters (public information, not members).
  const [who, setWho] = useState(0);
  const arts = Object.values(ARTISANS);
  // Artisans who joined for real and were approved (none in the demo build).
  const [live, setLive] = useState<LiveArtisan[]>([]);
  useEffect(() => { listLiveArtisans().then((r) => setLive(r.artisans)).catch(() => null); }, []);
  const version = useCatalogue((s) => s.version); // re-render when new crafts are published

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return {
      crafts: CRAFTS.filter((c) => [c.name, c.state, c.region, c.category, c.summary].join(' ').toLowerCase().includes(s)),
      arts: arts.filter((a) => [a.name, a.role, a.loc, a.state].join(' ').toLowerCase().includes(s)),
      live: live.filter((a) => [a.name, a.craft, a.village, a.state].join(' ').toLowerCase().includes(s)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, arts, live, version]);

  const byState = useMemo(() => {
    const g: Record<string, Craft[]> = {};
    CRAFTS.forEach((c) => (g[c.state] = g[c.state] || []).push(c));
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
  const [cat, setCat] = useState<string | undefined>();
  // The list shows 50 at a time. (The top search box finds crafts, states and artisans.)
  const [fq, setFq] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const f = fq.trim().toLowerCase();
  const pickTab = (i: number) => { setTab(i); setFq(''); setLimit(PAGE); };
  const giAll = CRAFTS.filter((c) => c.gi === 'yes');
  const giCrafts = f ? giAll.filter((c) => has(f, [c.name, c.state, c.region, c.category])) : giAll;
  const states = f ? byState.filter(([s, cs]) => has(f, [s]) || cs.some((c) => has(f, [c.name]))) : byState;
  // Crafts with a photo first, so the grid opens on pictures; the rest keep their order.
  const shown = (cat ? CRAFTS.filter((c) => c.category === cat) : CRAFTS)
    .filter((c) => !f || has(f, [c.name, c.state, c.region, c.category]))
    .map((c, i) => ({ c, i, p: craftImage(c) ? 0 : 1 }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map((x) => x.c);
  const total = [shown.length, states.length, giCrafts.length, 0][tab];
  const more = total > limit && (
    <Button kind="soft" title={`Show more (${total - limit} left)`} onPress={() => setLimit(limit + PAGE)} />
  );
  const noMatch = !!f && !total && tab < 3 && <List><ListRow title="No match" sub="Try another word" last /></List>;

  return (
    <Screen>
      <Row style={st.top} gap="xs">
        <Image source={IMG.logo} style={st.logo} contentFit="contain" accessibilityLabel="pahun" />
        <View style={st.grow} />
        <NotifButton />
        <CartButton />
      </Row>
      <Body>
        <ScamNote />
        <Row gap="sm">
          <Row gap="sm" style={st.search}>
            <Icon name="search" size={size.iconSm} color={colors.mute} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search crafts & regions" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel="Search" returnKeyType="search" />
          </Row>
          <Pressable onPress={() => openSheet(<Filters />)} accessibilityRole="button" accessibilityLabel="Filters" style={st.filter}>
            <Icon name="sliders" />
          </Pressable>
        </Row>

        {!hits && (
          <HScroll tight>
            {['Madhubani', 'Blue pottery', 'Bihar', 'Pattachitra', 'Odisha'].map((w) => <Chip key={w} text={w} onPress={() => setQ(w)} />)}
          </HScroll>
        )}

        {hits && (
          <List>
            {hits.crafts.map((c) => <ListRow key={c.id} img={craftImage(c)} icon={craftImage(c) ? undefined : 'palette'} title={c.name} sub={c.state} onPress={() => router.push(`/craft/${c.id}`)} />)}
            {hits.arts.map((a) => <ArtisanRow key={a.id} a={a} />)}
            {hits.live.map((a) => <LiveArtisanRow key={a.id} a={a} />)}
            {!hits.crafts.length && !hits.arts.length && !hits.live.length && <ListRow title="No match" sub='Try "chikankari" or "Odisha"' last />}
          </List>
        )}

        <Card flush row onPress={() => router.push('/map')} tone="panel">
          <View style={st.mapText}>
            <T v="headline">Craft map</T>
            <T v="subhead" tone="mute">Tap a state to meet its artisans</T>
          </View>
          <Image source={IMG.map} style={st.mapImg} contentFit="cover" accessibilityLabel="Map of India" />
        </Card>

        <Heading text="Meet the artisans" right={<Button small kind="soft" title="See all" onPress={() => (who ? openAllMasters() : router.push('/discover'))} />} />
        <Row gap="xs">
          <Chip text="On Pahun" on={who === 0} onPress={() => setWho(0)} />
          <Chip text="Famous masters" on={who === 1} onPress={() => setWho(1)} />
        </Row>
        {who === 0 ? (
          <HScroll>
            {arts.map((a) => <HItem key={a.id}><ArtisanCard a={a} /></HItem>)}
            {live.map((a) => <HItem key={a.id}><LiveArtisanCard a={a} /></HItem>)}
            <HItem>
              <Card center onPress={openAddArtisan}>
                <View style={st.add}><Icon name="plus" size={size.iconLg} color={colors.red} /></View>
                <T v="headline" tone="red" center>Add an artisan</T>
                <T v="footnote" tone="mute" center>Know a maker who should be on Pahun?</T>
              </Card>
            </HItem>
          </HScroll>
        ) : (
          <>
            <T v="footnote" tone="mute">{MASTERS_NOTE}</T>
            <HScroll>
              {MASTERS.map((m) => <HItem key={m.id}><MasterCard m={m} /></HItem>)}
            </HScroll>
          </>
        )}

        <UnderlineTabs items={TABS} value={tab} onChange={pickTab} />
        <Heading text={['Indian art heritage', 'Crafts by state', 'GI-tagged crafts', 'Heritage masters'][tab]} info={INFO.craftContent} />
        {noMatch}
        {tab === 0 && (
          <>
            <HScroll tight>
              <Chip text="All" on={!cat} onPress={() => setCat(undefined)} />
              {CATEGORIES.map((c) => <Chip key={c} text={c} on={cat === c} onPress={() => setCat(cat === c ? undefined : c)} />)}
            </HScroll>
            <Grid>{shown.slice(0, limit).map((c) => <Half key={c.id}><CraftTile c={c} /></Half>)}</Grid>
            {more}
          </>
        )}
        {tab === 1 && (
          <List>
            {states.slice(0, limit).map(([s, cs], i, a) => <ListRow key={s} icon="pin" title={s} sub={`${cs.length} art form${cs.length === 1 ? '' : 's'} · ${cs.map((c) => c.name).join(', ')}`} chevron last={i === a.length - 1} onPress={() => openState(s, cs)} />)}
          </List>
        )}
        {tab === 1 && more}
        {tab === 2 && (
          <List>
            {giCrafts.slice(0, limit).map((c, i, a) => <ListRow key={c.id} img={craftImage(c)} icon={craftImage(c) ? undefined : 'palette'} title={c.name} sub={c.state} chevron last={i === a.length - 1} onPress={() => router.push(`/craft/${c.id}`)} />)}
          </List>
        )}
        {tab === 2 && more}
        {tab === 3 && (
          <List>
            {arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={!live.length && i === arts.length - 1} />)}
            {live.map((a, i) => <LiveArtisanRow key={a.id} a={a} last={i === live.length - 1} />)}
            {!arts.length && !live.length && <ListRow icon="users" title="Artisans are joining" sub="Their pages show here once they are on Pahun" last onPress={openAddArtisan} />}
          </List>
        )}

      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  top: { paddingHorizontal: size.screenPad, paddingVertical: space.xs },
  logo: { width: size.hCard / 1.6, height: size.touch },
  search: { flex: 1, minHeight: size.input, paddingHorizontal: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  searchInput: { ...type.body, flex: 1, minHeight: size.input },
  filter: { width: size.input, height: size.input, alignItems: 'center', justifyContent: 'center', borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  mapText: { flex: 1, padding: space.md, gap: space.xxs },
  mapImg: { width: size.hCard, height: imageHeight.strip, borderTopRightRadius: radius.lg, borderBottomRightRadius: radius.lg },
  add: { height: imageHeight.tile, alignItems: 'center', justifyContent: 'center' },
});
