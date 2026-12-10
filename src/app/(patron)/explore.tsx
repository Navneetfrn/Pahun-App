import { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, CartButton, CraftTile, NotifButton, statusKind } from '@/components/common';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet } from '@/components/overlay';
import { Body, Button, Card, Chip, List, ListRow, Pill, Row, Screen, T, UnderlineTabs, s as ui } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, CRAFTS } from '@/data/sample';
import { colors } from '@/theme';

const TABS = ['By art form', 'By region', 'GI certified', 'Heritage masters'];
const TITLES = ['Browse Indian art heritage', 'Crafts by state', 'GI-tagged crafts', 'Heritage masters on Pahun'];

function openMap() {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Craft map of India</T>
      <Image source={IMG.map} style={{ width: '100%', height: 200, borderRadius: 10 }} contentFit="cover" />
      <List style={{ marginTop: 10 }}>
        {CRAFTS.map((c, i) => (
          <ListRow key={c.id} icon="pin" title={c.name} sub={c.region} last={i === CRAFTS.length - 1} right={<Pill text={c.status} kind={statusKind(c.sc)} />} onPress={() => { closeSheet(); router.push(`/craft/${c.id}`); }} />
        ))}
      </List>
    </View>,
  );
}

function Filters() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  const chip = (x: string) => <Chip key={x} text={x} on={on[x]} onPress={() => setOn({ ...on, [x]: !on[x] })} />;
  return (
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Filters</T>
      <T v="sm" bold style={{ marginBottom: 6 }}>Craft status</T>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>{['Widely practised', 'Declining', 'Endangered', 'Critically endangered'].map(chip)}</Row>
      <T v="sm" bold style={{ marginTop: 12, marginBottom: 6 }}>Show</T>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>{['GI tagged', 'Classes', 'At a mela now', 'Ships abroad'].map(chip)}</Row>
      <Button title="Apply" onPress={closeSheet} style={{ marginTop: 14 }} />
    </View>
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
      <Row style={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4 }}>
        <Image source={IMG.logo} style={{ width: 96, height: 52 }} contentFit="contain" accessibilityLabel="pahun" />
        <View style={{ flex: 1 }} />
        <NotifButton />
        <CartButton />
      </Row>
      <Body style={{ paddingTop: 4 }}>
        <Row>
          <Row gap={8} style={[ui.inp, { flex: 1, paddingVertical: 0, height: 44 }]}>
            <Icon name="search" size={16} color={colors.mute} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search 150+ craft styles & regions" placeholderTextColor={colors.mute} style={{ flex: 1, fontSize: 14, color: colors.ink }} accessibilityLabel="Search" returnKeyType="search" />
          </Row>
          <Pressable onPress={() => openSheet(<Filters />)} accessibilityLabel="Filters" style={[ui.ib, { borderWidth: 1, borderColor: colors.line, height: 44, width: 44 }]}>
            <Icon name="sliders" />
          </Pressable>
        </Row>

        {hits && (
          <List style={{ marginTop: 8 }}>
            {hits.crafts.map((c) => <ListRow key={c.id} icon="palette" title={c.name} sub={c.region} onPress={() => router.push(`/craft/${c.id}`)} />)}
            {hits.arts.map((a) => <ArtisanRow key={a.id} a={a} />)}
            {!hits.crafts.length && !hits.arts.length && <View style={{ padding: 12 }}><T v="sm" mute>No match. Try "pottery" or "Bihar".</T></View>}
          </List>
        )}

        <T v="h3">Explore artisans & crafts across India</T>
        <Card onPress={openMap} style={{ padding: 0, overflow: 'hidden', backgroundColor: colors.panel, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ padding: 12, flex: 1 }}>
            <T bold>Interactive map</T>
            <T v="xs" mute>Pochampally, Channapatna, Madhubani, Jaipur…</T>
          </View>
          <Image source={IMG.map} style={{ width: 150, height: 92 }} contentFit="cover" accessibilityLabel="Map of India with craft pins" />
        </Card>

        <View style={{ marginTop: 10 }}><UnderlineTabs items={TABS} value={tab} onChange={setTab} /></View>
        <T v="h3">{TITLES[tab]}</T>
        {tab === 0 && <View style={ui.grid2}>{CRAFTS.map((c) => <CraftTile key={c.id} c={c} />)}</View>}
        {tab === 1 && (
          <List>
            {byState.map(([st, cs], i) => (
              <ListRow key={st} icon="pin" title={st} sub={cs.map((c) => c.name).join(', ')} chevron last={i === byState.length - 1} onPress={() => router.push(`/craft/${cs[0].id}`)} />
            ))}
          </List>
        )}
        {tab === 2 && (
          <List>
            {giCrafts.map((c, i) => (
              <ListRow key={c.id} img={c.img ? IMG[c.img] : undefined} icon={c.img ? undefined : 'palette'} title={c.name} sub={c.region} last={i === giCrafts.length - 1} right={<Pill text={c.gi.replace(/ \(.*\)/, '')} kind="outline" />} onPress={() => router.push(`/craft/${c.id}`)} />
            ))}
          </List>
        )}
        {tab === 3 && (
          <List>
            {arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === arts.length - 1} />)}
          </List>
        )}

        <T v="h3">Artisans near you · visiting your state</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
          {arts.map((a) => (
            <Card key={a.id} onPress={() => router.push(`/artisan/${a.id}`)} style={{ width: 150, padding: 0, overflow: 'hidden' }}>
              <Image source={IMG[a.img]} style={{ height: 80, width: '100%' }} contentFit="cover" />
              <View style={{ padding: 8 }}>
                <T v="sm" bold>{a.name}</T>
                <T v="xs" mute numberOfLines={2}>{a.role}</T>
              </View>
            </Card>
          ))}
          <Card onPress={openAddArtisan} style={{ width: 150, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Icon name="plus" color={colors.red} />
            <T v="sm" red bold style={{ textAlign: 'center' }}>Add an artisan you know</T>
          </Card>
        </ScrollView>
        <T v="xs" mute style={{ marginTop: 14 }}>Artisan counts are published estimates from different years. "On Pahun" numbers and artisans are sample content.</T>
      </Body>
    </Screen>
  );
}
