import { MyQrButton } from '@/components/MyQr';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { LangChip } from '@/components/SettingsScreen';
import { MenuTile } from '@/components/MenuTile';
import { followedArtisans, followersList } from '@/components/Sections';
import { MyAvatar } from '@/components/MyAvatar';
import { openSheet } from '@/components/overlay';
import { ProfileSheet } from '@/components/ProfileSheet';
import { Avatar, Body, Button, Card, Col, Grid, Half, Header, Heading, HItem, HScroll, Photo, Pill, Screen, T, Tile } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { DEMO_ME, PRODUCTS, type Artisan } from '@/data/sample';
import { inr } from '@/lib/money';
import { useT } from '@/i18n';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { border, colors, imageHeight, radius, size, space } from '@/theme';

/*
 * The demo shows the sample artisan (Ananya) with sample followers. A real account shows its own
 * name and photo (or neutral initials) on a plain cover, and only its own followers and requests.
 */
// Read only on demo branches (DEMO_ME is undefined in a real build).
const me = DEMO_ME as Artisan;





/**
 * The artisan's My Network, their public side: cover and photo, notify followers, their public
 * page, their work, then tiles for followers, requests, artisans they follow and sent updates.
 * Each tile opens its list.
 */
export default function ArtisanNetwork() {
  const t = useT();
  const name = useApp((s) => s.displayName) || (config.demoMode ? me.name : '');
  const sent = useApp((s) => s.sentUpdates);
  const inbox = useApp((s) => s.inbox);
  const connections = useApp((s) => s.connections);
  const demo = config.demoMode;
  const work = demo ? Object.values(PRODUCTS).filter((p) => p.by === me.id) : [];
  const followers = followersList();
  const peers = followedArtisans(connections);
  const fresh = inbox.filter((m) => m.status === 'new').length;

  return (
    <Screen>
      <Header back={false} title={t('network')} info={INFO.followers} left={<MyQrButton />} right={<><LangChip /><NotifButton badge={demo ? 3 : undefined} /></>} />
      <Body>
        <View>
          {demo ? <Photo src={IMG[me.img]} h="cover" /> : <View style={st.cover} />}
          <View style={st.avatar}>
            {demo ? <Avatar src={IMG[me.av]} size="xl" ring /> : (
              <Pressable accessibilityRole="button" accessibilityLabel="Edit profile" onPress={() => openSheet(<ProfileSheet />)} style={st.ring}>
                <MyAvatar size="xl" camera />
              </Pressable>
            )}
          </View>
        </View>
        <Col gap="xxs" style={st.name}>
          <T v="title1">{name}</T>
          {demo && <Pill text="Verified" icon="badge" />}
        </Col>
        <Button icon="bell" title={t('notify')} onPress={() => openNotifyFollowers()} />
        {demo && <Button kind="outline" icon="eye" title="See my public page" onPress={() => router.push(`/artisan/${me.id}`)} />}

        <Grid>
          <Half><MenuTile icon="heart" value={demo ? me.followers : String(followers.length)} title={t('followers')} onPress={() => router.push('/me/followers')} /></Half>
          <Half><MenuTile icon="msg" value={String(inbox.length)} title={t('requests')} badge={fresh ? `${fresh} new` : undefined} onPress={() => router.push('/me/requests')} /></Half>
          <Half><MenuTile icon="users" value={String(peers.length)} title={t('artisans')} onPress={() => router.push('/me/artisans')} /></Half>
          <Half><MenuTile icon="bell" value={String(sent.length)} title={t('updates')} onPress={() => router.push('/me/updates')} /></Half>
        </Grid>
        <Button kind="outline" icon="msg" title={t('supportT')} onPress={() => router.push('/me/support')} />

        <Heading text={t('myWork')} />
        {work.length ? (
          <HScroll>
            {work.map((p) => <HItem key={p.id}><Tile src={IMG[p.img]} h="card" title={p.name} sub={inr(p.inr)} onPress={() => router.push(`/product/${p.id}`)} /></HItem>)}
          </HScroll>
        ) : (
          <Card tone="panel"><T v="footnote" tone="mute">Work you upload shows here once the Pahun team has checked it.</T></Card>
        )}
        {demo && <Card tone="panel"><T v="footnote" tone="mute">Sample people until launch</T></Card>}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  cover: { height: imageHeight.cover, borderRadius: radius.lg, backgroundColor: colors.tint },
  ring: { borderRadius: size.avatarXl / 2 + border.ring, borderWidth: border.ring, borderColor: colors.bg, backgroundColor: colors.bg },
  avatar: { position: 'absolute', left: space.lg, bottom: -size.avatarXl / 2 },
  grow: { flex: 1 },
  name: { marginTop: size.avatarXl / 2 - space.sm },
});
