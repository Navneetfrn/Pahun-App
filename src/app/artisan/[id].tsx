import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '@/components/Icon';
import { openVideo } from '@/components/media';
import { openAsk } from '@/components/AskSheet';
import { toast } from '@/components/overlay';
import { Avatar, Body, Button, Foot, Grid, Half, Heading, Header, InfoButton, List, ListRow, Photo, Pill, Row, Screen, Stat, T, Tile } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { causeLabel, craftById } from '@/data/crafts';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { causesOf } from '@/data/tags';
import { dualPrice } from '@/lib/money';
import { setFollow } from '@/services/notifications';
import { useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

/** Artisan page, laid out like a social profile: cover, avatar, counts, follow. */
export default function ArtisanProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id];
  const followed = useApp((s) => !!s.follows[id]);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const cur = useApp((s) => s.currency);
  const [more, setMore] = useState<null | 'story' | 'awards'>(null);
  if (!a) return <Screen><Header title="Not found" /></Screen>;
  const c = craftById(a.craft)!;
  const prods = Object.values(PRODUCTS).filter((p) => p.by === a.id);

  const follow = () => {
    toggleFollow(a.id);
    setFollow(a.id, !followed).catch(() => null);
    toast(followed ? 'Unfollowed' : `Following ${a.name.split(' ')[0]}`);
  };
  return (
    <Screen>
      <Header title={a.name} />
      <Body>
        <View>
          <Photo src={IMG[a.img]} h="cover" label={`${a.name} at work`} />
          <View style={st.avatar}><Avatar src={IMG[a.av]} size="xl" ring /></View>
        </View>
        <View style={st.nameBlock}>
          <Row gap="xs">
            <T v="title1">{a.name}</T>
            <Icon name="badge" size={size.icon} color={colors.red} />
            <InfoButton title="Verified artisan" body={INFO.verified} />
          </Row>
          <T v="callout" tone="mute">{c.name} · {a.state}</T>
          <Row wrap gap="xs">
            {causesOf(a).map((x) => <Pill key={x} text={causeLabel(x)} kind="outline" />)}
            {a.hosts && <Pill text="Hosts visits" icon="home" kind="solid" />}
          </Row>
        </View>
        <Row gap="sm">
          <Stat value={a.followers} label="Followers" />
          <Stat value={String(prods.length)} label="Works" />
          <Stat value={`${a.years}`} label="Years" />
        </Row>
        <Row gap="sm">
          <Button flex kind={followed ? 'soft' : 'primary'} icon={followed ? 'check' : 'plus'} title={followed ? 'Following' : 'Follow'} onPress={follow} />
          <Button flex kind="outline" icon="msg" title="Message" onPress={() => openAsk(a.id)} />
        </Row>
        <Row gap="sm">
          <Button flex small kind="soft" icon="play" title="Book a call" onPress={() => openAsk(a.id, 'call')} />
          <Button flex small kind="soft" icon="map" title="Plan a visit" onPress={() => openAsk(a.id, 'visit')} />
        </Row>

        <List>
          <ListRow icon="file" title="Story & heritage" chevron onPress={() => setMore(more === 'story' ? null : 'story')} />
          {more === 'story' && <View style={st.pad}><T v="callout">{a.story}</T><T v="callout" tone="mute">{a.origin}</T></View>}
          <ListRow icon="play" title="Craft process video" chevron onPress={() => openVideo(c.name)} />
          <ListRow icon="award" title="Awards" chevron onPress={() => setMore(more === 'awards' ? null : 'awards')} />
          {more === 'awards' && (
            <View style={st.pad}>
              {a.awards.length ? a.awards.map((w) => <T key={w[0]} v="callout">{w[0]}</T>) : <T v="callout" tone="mute">None yet</T>}
            </View>
          )}
          <ListRow icon="palette" title={`The craft: ${c.name}`} chevron last onPress={() => router.push(`/craft/${c.id}`)} />
        </List>

        <Heading text="Collection" />
        <Grid>
          {prods.map((p) => (
            <Half key={p.id}><Tile src={IMG[p.img]} title={p.name} sub={dualPrice(p.inr, cur)} onPress={() => router.push(`/product/${p.id}`)} /></Half>
          ))}
        </Grid>
        {!prods.length && <T v="callout" tone="mute">Coming soon</T>}
      </Body>
      <Foot>
        <Button flex icon="share" title="Share story" onPress={() => router.push(`/share/${a.id}`)} />
      </Foot>
    </Screen>
  );
}

const st = StyleSheet.create({
  avatar: { position: 'absolute', left: space.lg, bottom: -size.avatarXl / 2 },
  nameBlock: { marginTop: size.avatarXl / 2 - space.sm, gap: space.xxs },
  pad: { padding: space.md, gap: space.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
});
