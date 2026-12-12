import { Linking, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { closeSheet, openSheet } from '@/components/overlay';
import { Button, Card, Initials, List, ListRow, Note, Pill, Row, T } from '@/components/ui';
import { MASTERS, MASTERS_NOTE, type Master } from '@/data/masters';
import { colors, imageHeight, radius, size, space } from '@/theme';

/**
 * Famous craft masters: public-information profiles, kept apart from Pahun artisans.
 * Nothing here links to artisan pages, shop, follow or share, so no one reads them as members.
 */

/** Photo, or a neutral initials badge when there is no freely licensed photo. */
function Portrait({ m, h }: { m: Master; h: number }) {
  if (m.photo) return <Image source={m.photo.src} accessibilityLabel={m.name} style={[{ height: h }, st.portrait]} contentFit="cover" contentPosition="top" />;
  return (
    <View style={[{ height: h }, st.portrait, st.ph]}>
      <Initials name={m.name} size="lg" />
    </View>
  );
}

export function MasterCard({ m }: { m: Master }) {
  return (
    <Card flush onPress={() => openMaster(m)}>
      <View style={st.clip}><Portrait m={m} h={imageHeight.tile} /></View>
      <View style={st.text}>
        <T v="headline" numberOfLines={1}>{m.name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{m.craft}</T>
        <View style={st.tags}>
          <Pill text={m.state} icon="pin" />
          <Pill text={m.honours[0]!.split(',')[0]!} icon="award" kind="panel" />
        </View>
      </View>
    </Card>
  );
}

function MasterProfile({ m }: { m: Master }) {
  return (
    <>
      <Row gap="md" align="flex-start">
        <View style={st.sheetPhoto}><Portrait m={m} h={size.hCard} /></View>
        <View style={st.grow}>
          <T v="title3">{m.name}</T>
          <T v="subhead" tone="mute">{m.craft}{m.years ? ` · ${m.years}` : ''}</T>
          <Row wrap gap="xs" style={st.pills}>
            <Pill text={m.state} icon="pin" kind="outline" />
            <Pill text="Public info" kind="panel" />
          </Row>
        </View>
      </Row>
      {m.photo ? (
        <T v="caption" tone="mute" onPress={() => Linking.openURL(m.photo!.source)}>Photo: {m.photo.credit} · {m.photo.licence} · Wikimedia Commons</T>
      ) : (
        <T v="caption" tone="mute">No openly licensed photo found, so we show initials.</T>
      )}
      <T v="body">{m.bio}</T>
      <T v="headline">Honours</T>
      {m.honours.map((h) => <T key={h} v="callout">· {h}</T>)}
      <Note tone="panel"><T v="footnote" tone="mute">{MASTERS_NOTE}</T></Note>
      <Button kind="outline" icon="link" title={`Read more on ${m.source.label}`} onPress={() => Linking.openURL(m.source.url)} />
      <Button kind="soft" title="Close" onPress={closeSheet} />
    </>
  );
}

export function openMaster(m: Master) {
  openSheet(<MasterProfile m={m} />);
}

function AllMasters() {
  return (
    <>
      <T v="title3">Famous craft masters</T>
      <T v="footnote" tone="mute">{MASTERS_NOTE}</T>
      <List>
        {MASTERS.map((m, i) => (
          <ListRow key={m.id} img={m.photo?.src} icon={m.photo ? undefined : 'award'} title={m.name} sub={`${m.craft} · ${m.state}`} chevron last={i === MASTERS.length - 1} onPress={() => openMaster(m)} />
        ))}
      </List>
    </>
  );
}

export function openAllMasters() {
  openSheet(<AllMasters />);
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  clip: { overflow: 'hidden', height: imageHeight.tile },
  portrait: { width: '100%', backgroundColor: colors.panel },
  ph: { alignItems: 'center', justifyContent: 'center' },
  text: { padding: space.md, gap: space.xxs },
  tags: { marginTop: space.xs, gap: space.xs, alignItems: 'flex-start', minHeight: 2 * 24 + space.xs },
  sheetPhoto: { width: size.hCard * 0.8, borderRadius: radius.md, overflow: 'hidden' },
  pills: { marginTop: space.xs },
});
