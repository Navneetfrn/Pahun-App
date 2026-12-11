import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, CartButton, statusKind } from '@/components/common';
import { Body, Button, Card, Heading, Header, List, ListRow, Photo, Pill, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, craftById } from '@/data/sample';
import { colors, imageHeight, radius } from '@/theme';

export default function CraftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = craftById(id);
  if (!c) return <Screen><Header title="Not found" /></Screen>;
  const arts = Object.values(ARTISANS).filter((a) => a.craft === c.id);
  return (
    <Screen>
      <Header title={c.name} right={<CartButton />} />
      <Body>
        {c.img ? <Photo src={IMG[c.img]} h="hero" label={c.name} /> : <View style={st.ph}><T v="title1" tone="mute">{c.name}</T></View>}
        <T v="callout" tone="mute">{c.region}</T>
        <Row align="stretch">
          <View style={st.grow}><Card><T v="footnote" tone="mute">Status</T><Pill text={c.status} kind={statusKind(c.sc)} /></Card></View>
          <View style={st.grow}><Card><Heading text="GI tag" v="footnote" info={INFO.gi} /><T v="headline">{c.gi.replace(/ \(.*\)/, '')}</T></Card></View>
        </Row>
        <Card>
          <Heading text="Still practising" v="footnote" info={INFO.craftCount} />
          <T v="headline">{c.count}</T>
        </Card>
        <Heading text="On Pahun" />
        {arts.length ? (
          <List>{arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === arts.length - 1} />)}</List>
        ) : (
          <Card tone="tint">
            <Heading text="No artisan listed yet" v="headline" info={INFO.addArtisan} />
            <Button small kind="outline" title="Add one you know" onPress={openAddArtisan} />
          </Card>
        )}
        <Heading text="Classes" />
        <List><ListRow icon="book" title={`Learn ${c.name}`} chevron last onPress={() => router.push('/learn')} /></List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  ph: { height: imageHeight.hero, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg },
});
