import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, CartButton, Chevron, statusKind } from '@/components/common';
import { Body, Card, Header, LinkText, List, Note, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, craftById } from '@/data/sample';
import { colors } from '@/theme';

export default function CraftScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = craftById(id);
  if (!c) return <Screen><Header title="Craft not found" /></Screen>;
  const arts = Object.values(ARTISANS).filter((a) => a.craft === c.id);
  return (
    <Screen>
      <Header title={c.name} sub={c.region} right={<CartButton />} />
      <Body>
        {c.img ? (
          <Image source={IMG[c.img]} style={{ height: 190, borderRadius: 14 }} contentFit="cover" />
        ) : (
          <View style={{ height: 150, borderRadius: 14, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' }}><T v="serif" mute>{c.name}</T></View>
        )}
        <Row style={{ marginTop: 12, alignItems: 'stretch' }}>
          <Card style={{ flex: 1 }}><T v="xs" mute>Status</T><View style={{ marginTop: 4 }}><Pill text={c.status} kind={statusKind(c.sc)} /></View></Card>
          <Card style={{ flex: 1 }}><T v="xs" mute>GI tag</T><T v="sm" bold style={{ marginTop: 4 }}>{c.gi}</T></Card>
        </Row>
        <Card style={{ marginTop: 10 }}>
          <T v="xs" mute>Artisans still practising</T>
          <T bold>{c.count}</T>
          <T v="xs" mute style={{ marginTop: 4 }}>Published estimate; year varies by source.</T>
        </Card>
        <T v="h3">Artisans on Pahun</T>
        {arts.length ? (
          <List>{arts.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === arts.length - 1} />)}</List>
        ) : (
          <Note>
            <T v="sm">
              {c.onPahun ? `${c.onPahun} artisans in the full app. ` : 'No artisan listed yet. '}Know a {c.name} artisan? <LinkText onPress={openAddArtisan}>Add them</LinkText> and we will arrange a verification visit.
            </T>
          </Note>
        )}
        <T v="h3">Classes</T>
        <Card onPress={() => router.push('/learn')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Image source={IMG.v4} style={{ width: 64, height: 44, borderRadius: 8 }} />
          <View style={{ flex: 1 }}>
            <T v="sm" bold>Learn {c.name} from a master</T>
            <T v="xs" mute>Video series and live workshops</T>
          </View>
          <Chevron />
        </Card>
      </Body>
    </Screen>
  );
}
