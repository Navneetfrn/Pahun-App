import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, CartButton, CraftTile, NotifButton, statusKind } from '@/components/common';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet } from '@/components/overlay';
import { Body, Button, Card, Chip, Grid, Half, Heading, HItem, HScroll, List, ListRow, Photo, Pill, Row, Screen, T, Tile, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, CRAFTS } from '@/data/sample';
import { border, colors, imageHeight, maxFontScale, radius, size, space, type } from '@/theme';

const TABS = ['Art forms', 'Regions', 'GI tagged', 'Masters'];

function openMap() {
  openSheet(
    <>
      <T v="title3">Craft map of India</T>
      <Photo src={IMG.map} h="hero" />
      <List>
        {CRAFTS.map((c, i) => (
          <ListRow key={c.id} icon="pin" title={c.name} sub={c.region} last={i === CRAFTS.length - 1} right={<Pill text={c.status} kind={statusKind(c.sc)} />} onPress={() => { closeSheet(); router.push(`/craft/${c.id}`); }} />
        ))}
      </List>
    </>,
  );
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
  const arts = Object.values(ARTISANS);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return {
      crafts: CRAFTS.filter((c) => (c.name + c.region).toLowerCase().includes(s)),
      arts: arts.filter((a) => (a.name + a.role + a.loc).toLowerCase().includes(s)),
    };
  }, [q, arts]);

  const byState = useMemo(() => {
    const g: Record<string, typeof CRAFTS> = {};
    CRAFTS.forEach((c) => (g[c.state] = g[c.state] || []).push(c));
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b));
  }, []);
  const giCrafts = CRAFTS.filter((c) => /GI 2|tagged/.test(c.gi));

  return (
    <Screen>
      <Row style={st.top} gap="xs">
        <Image source={IMG.logo} style={st.logo} contentFit="contain" accessibilityLabel="pahun" />
        <View style={st.grow} />
        <NotifButton />
        <CartButton />
      </Row>
      <Body>
        <Row gap="sm">
          <Row gap="sm" style={st.search}>
            <Icon name="search" size={size.iconSm} color={colors.mute} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search crafts & regions" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel="Search" returnKeyType="search" />
          </Row>
          <Pressable onPress={() => openSheet(<Filters />)} accessibilityRole="button" accessibilityLabel="Filters" style={st.filter}>
            <Icon name="sliders" />
          </Pressable>
        </Row>

        {hits && (
          <List>
            {hits.crafts.map((c) => <ListRow key={c.id} icon="palette" title={c.name} sub={c.region} onPress={() => router.push(`/craft/${c.id}`)} />)}
            {hits.arts.map((a) => <ArtisanRow key={a.id} a={a} />)}
            {!hits.crafts.length && !hits.arts.length && <ListRow title="No match" sub='Try "pottery" or "Bihar"' last />}
          </List>
        )}

        <Card flush row onPress={openMap} tone="panel">
          <View style={st.mapText}>
            <T v="headline">Craft map</T>
            <T v="subhead" tone="mute">Find crafts by place</T>
          </View>
          <Image source={IMG.map} style={st.mapImg} contentFit="cover" accessibilityLabel="Map of India" />
        </Card>

        <UnderlineTabs items={TABS} value={tab} onChange={setTab} />
        <Heading text={['Indian art heritage', 'Crafts by state', 'GI-tagged crafts', 'Heritage masters'][tab]} info={INFO.estimates} />
        {tab === 0 && <Grid>{CRAFTS.map((c) => <Half key={c.id}><CraftTile c={c} /></Half>)}</Grid>}
        {tab === 1 && (
          <List>
            {byState.map(([s, cs], i) => <ListRow key={s} icon="pin" title={s} sub={cs.map((c) => c.name).join(', ')} chevron last={i === byState.length - 1} onPress={() => router.push(`/craft/${cs[0].id}`)} />)}
          </List>
        )}
        {tab === 2 && (
          <List>
            {giCrafts.map((c, i) => <ListRow key={c.id} img={c.img ? IMG[c.img] : undefined} icon={c.img ? undefined : 'palette'} title={c.name} sub={c.region} chevron last={i === giCrafts.length - 1} onPress={() => router.push(`/craft/${c.id}`)} />)}
          </List>
        )}
        {tab === 3 && <List>{arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === arts.length - 1} />)}</List>}

        <Heading text="Artisans near you" />
        <HScroll>
          {arts.map((a) => (
            <HItem key={a.id}><Tile src={IMG[a.img]} h="card" title={a.name} sub={a.state} onPress={() => router.push(`/artisan/${a.id}`)} /></HItem>
          ))}
          <HItem>
            <Card center onPress={openAddArtisan}>
              <View style={st.add}><Icon name="plus" size={size.iconLg} color={colors.red} /></View>
              <T v="headline" tone="red" center>Add an artisan</T>
            </Card>
          </HItem>
        </HScroll>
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
  add: { height: imageHeight.card, alignItems: 'center', justifyContent: 'center' },
});
