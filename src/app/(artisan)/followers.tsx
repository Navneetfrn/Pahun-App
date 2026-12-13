import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { LangChip } from '@/components/SettingsScreen';
import { MenuTile } from '@/components/MenuTile';
import { MyAvatar } from '@/components/MyAvatar';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { ProfileSheet } from '@/components/ProfileSheet';
import { Icon } from '@/components/Icon';
import { Avatar, Body, Button, Card, Col, Grid, Half, Header, Heading, HItem, HScroll, List, ListRow, Photo, Pill, Row, Screen, T, Tile } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, FOLLOWERS, PRODUCTS } from '@/data/sample';
import { inr } from '@/lib/money';
import { answerAsk, setConnection } from '@/services/network';
import { ASK_KINDS } from '@/components/AskSheet';
import { craftById } from '@/data/crafts';
import { useT } from '@/i18n';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { border, colors, imageHeight, radius, size, space } from '@/theme';

/*
 * The demo shows the sample artisan (Ananya) with sample followers. A real account shows its own
 * name and photo (or neutral initials) on a plain cover, and only its own followers and requests.
 */
const me = ARTISANS.ananya;
const followersList = () => (config.demoMode ? FOLLOWERS : []);
const followedArtisans = (connections: Record<string, boolean>) =>
  config.demoMode ? Object.values(ARTISANS).filter((a) => a.id !== me.id && connections[a.id]) : [];
const fmt = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function FollowersSheet() {
  const t = useT();
  const followers = followersList();
  const go = (patron: string) => { closeSheet(); router.push({ pathname: '/thanks', params: { patron } }); };
  return (
    <>
      <Heading text={t('followers')} info={INFO.followers} />
      {!followers.length && <Card tone="panel"><T v="footnote" tone="mute">No followers yet. Share your page so patrons can follow you.</T></Card>}
      {followers.length > 0 && (
        <List>
          {followers.map((f, i) => (
            <ListRow key={f.patron.name} img={IMG[f.patron.av]} title={f.patron.name} sub={`${f.shares} shares · since ${f.since}`} last={i === followers.length - 1}
              right={<Button small kind="soft" icon="heart" title="Thank" onPress={() => go(f.patron.name)} />} />
          ))}
        </List>
      )}
    </>
  );
}

function RequestsSheet() {
  const t = useT();
  const inbox = useApp((s) => s.inbox);
  const answer = useApp((s) => s.answer);
  const reply = (id: string, status: 'accepted' | 'declined') => {
    answer(id, status);
    answerAsk(id, status).catch(() => null);
    toast(status === 'accepted' ? 'Accepted. The patron is told.' : 'Declined politely');
  };
  return (
    <>
      <Heading text={t('requests')} info={INFO.requests} />
      {!inbox.length && <Card tone="panel"><T v="footnote" tone="mute">No requests yet. When a patron asks for a call, a meet-up or a visit, it shows here.</T></Card>}
      {inbox.map((m) => {
        const k = ASK_KINDS.find((x) => x.id === m.kind)!;
        return (
          <Card key={m.id}>
            <Row>
              <Icon name={k.icon} color={colors.red} />
              <Col gap="xxs" style={st.grow}>
                <T v="headline">{k.label} · {m.with}</T>
                <T v="footnote" tone="mute">{[m.when, m.stay ? 'Wants a homestay' : undefined].filter(Boolean).join(' · ')}</T>
              </Col>
            </Row>
            <T v="body">{m.text}</T>
            {m.status === 'new' ? (
              <Row gap="sm">
                <Button flex small icon="check" title="Accept" onPress={() => reply(m.id, 'accepted')} />
                <Button flex small kind="outline" title="Not now" onPress={() => reply(m.id, 'declined')} />
              </Row>
            ) : (
              <Pill text={m.status === 'accepted' ? 'Accepted' : 'Declined'} kind={m.status === 'accepted' ? 'solid' : 'outline'} />
            )}
          </Card>
        );
      })}
    </>
  );
}

function ArtisansSheet() {
  const t = useT();
  const connections = useApp((s) => s.connections);
  const toggleConnection = useApp((s) => s.toggleConnection);
  // Artisans this artisan follows. Finding new ones is in Explore.
  const peers = followedArtisans(connections);
  return (
    <>
      <Heading text={t('artisans')} info={INFO.peers} />
      {peers.length > 0 && (
        <List>
          {peers.map((a, i) => (
            <ListRow key={a.id} img={IMG[a.av]} title={a.name} sub={`${craftById(a.craft)?.name} · ${a.state}`} last={i === peers.length - 1}
              right={<Button small kind="soft" icon="check" title="Following" onPress={() => { toggleConnection(a.id); setConnection(a.id, false).catch(() => null); }} />} />
          ))}
        </List>
      )}
      <Card tone="panel">
        <T v="footnote" tone="mute">{peers.length ? 'Find more fellow artisans in Explore.' : 'Artisans you follow show here. Find fellow artisans in Explore.'}</T>
        <Button small kind="outline" icon="compass" title={t('explore')} onPress={() => { closeSheet(); router.navigate('/hub'); }} />
      </Card>
    </>
  );
}

function UpdatesSheet() {
  const t = useT();
  const sent = useApp((s) => s.sentUpdates);
  return (
    <>
      <Heading text={t('updates')} info={INFO.notify} />
      {!sent.length && <Card tone="panel"><T v="footnote" tone="mute">Updates you send to your followers show here.</T></Card>}
      {sent.length > 0 && (
        <List>
          {sent.map((u, i) => <ListRow key={u.id} icon="bell" title={u.text} sub={`${fmt(u.at)} · ${u.reached.toLocaleString('en-IN')} reached`} last={i === sent.length - 1} />)}
        </List>
      )}
      <Button icon="bell" title={t('notify')} onPress={() => { closeSheet(); openNotifyFollowers(); }} />
    </>
  );
}

/**
 * The artisan's My Network, their public side: cover and photo, notify followers, their public
 * page, their work, then tiles for followers, requests, artisans they follow and sent updates.
 * Each tile opens its list.
 */
export default function ArtisanNetwork() {
  const t = useT();
  const name = useApp((s) => s.displayName) || me.name;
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
      <Header back={false} title={t('network')} info={INFO.followers} right={<><LangChip /><NotifButton badge={3} /></>} />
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
          <Half><MenuTile icon="heart" value={demo ? me.followers : String(followers.length)} title={t('followers')} onPress={() => openSheet(<FollowersSheet />)} /></Half>
          <Half><MenuTile icon="msg" value={String(inbox.length)} title={t('requests')} badge={fresh ? `${fresh} new` : undefined} onPress={() => openSheet(<RequestsSheet />)} /></Half>
          <Half><MenuTile icon="users" value={String(peers.length)} title={t('artisans')} onPress={() => openSheet(<ArtisansSheet />)} /></Half>
          <Half><MenuTile icon="bell" value={String(sent.length)} title={t('updates')} onPress={() => openSheet(<UpdatesSheet />)} /></Half>
        </Grid>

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
