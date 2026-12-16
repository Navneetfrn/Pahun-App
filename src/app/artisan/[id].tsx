import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ClassCard } from '@/components/ClassParts';
import { SupportSection } from '@/components/Community';
import { LiveArtisanPage } from '@/components/LiveArtisan';
import { Icon } from '@/components/Icon';
import { openVideo } from '@/components/media';
import { openAsk } from '@/components/AskSheet';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Foot, Grid, Half, Heading, Header, Hero, InfoButton, LinkText, List, ListRow, Photo, Pill, Row, Screen, Stat, T, Tile } from '@/components/ui';
import { classesBy } from '@/data/classes';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { causeLabel, craftById } from '@/data/crafts';
import { ARTISANS, PRODUCTS, lessonsOf, type Artisan, type Lesson } from '@/data/sample';
import { causesOf } from '@/data/tags';
import { dualPrice } from '@/lib/money';
import { setFollow } from '@/services/notifications';
import { contributeForLesson } from '@/services/payments';
import { useApp } from '@/store/app';
import { colors, size, space } from '@/theme';

const first = (a: Artisan) => a.name.split(' ')[0];

/** Asks for the contribution that opens a recorded class, then plays it. */
function ContributeSheet({ a, l }: { a: Artisan; l: Lesson }) {
  const unlock = useApp((s) => s.unlock);
  const [busy, setBusy] = useState(false);
  const pay = async () => {
    setBusy(true);
    try {
      await contributeForLesson(l.id);
      unlock(l.id);
      closeSheet();
      toast(`Thank you. ${first(a)} will see your support.`);
      setTimeout(() => openVideo(l.title), 300);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <T v="title3">{l.title}</T>
      <T v="subhead" tone="mute">A recorded class by {a.name} · {l.mins} min</T>
      <T v="callout">Watch this class with a small contribution of ₹{l.inr}. It goes to {first(a)}, who keeps {craftById(a.craft)?.name ?? 'this craft'} alive in {a.village}. Watch it as many times as you like.</T>
      <Button icon="heart" title={busy ? 'Opening payment…' : `Contribute ₹${l.inr} and watch`} onPress={pay} disabled={busy} />
    </>
  );
}

/** Sample artisans have the full page below; everyone else (artisans who joined for real, e.g. at a mela stall) comes from the database. */
export default function ArtisanRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return ARTISANS[id] ? <ArtisanProfile /> : <LiveArtisanPage idOrSlug={String(id ?? '')} />;
}

/** Artisan page, laid out like a social profile: cover, avatar, counts, follow, then their story in video, awards and classes. */
function ArtisanProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id];
  const followed = useApp((s) => !!s.follows[id]);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const cur = useApp((s) => s.currency);
  const [more, setMore] = useState(false);
  const unlocked = useApp((s) => s.unlocked);
  if (!a) return <Screen><Header title="Not found" /></Screen>;
  const c = craftById(a.craft)!;
  const prods = Object.values(PRODUCTS).filter((p) => p.by === a.id);
  const lessons = lessonsOf(a.id);
  const classes = classesBy(a.id).filter((x) => x.daysLeft > 0);
  const awarded = a.awards.length > 0;
  const openLesson = (l: Lesson) => (l.free || unlocked[l.id] ? openVideo(l.title) : openSheet(<ContributeSheet a={a} l={l} />));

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
          </Row>
          <T v="callout" tone="mute">{a.role} · {a.village}, {a.state}</T>
          <Row wrap gap="xs">
            <Row gap="xxs"><Pill text="Verified by Pahun" icon="badge" kind="solid" /><InfoButton title="Verified artisan" body={INFO.verified} /></Row>
            {awarded && <Pill text="Award-winning" icon="award" kind="solid" />}
            {causesOf(a).map((x) => <Pill key={x} text={causeLabel(x)} kind="outline" />)}
            {a.hosts && <Pill text="Hosts visits" icon="home" kind="outline" />}
          </Row>
        </View>
        <Row gap="sm">
          <Stat value={a.followers} label="Followers" />
          <Stat value={`${a.years} yrs`} label="Experience" />
          {awarded ? <Stat value={String(a.awards.length)} label="Awards" /> : <Stat value={String(prods.length)} label="Works" />}
        </Row>
        <Row gap="sm">
          <Button flex kind={followed ? 'soft' : 'primary'} icon={followed ? 'check' : 'plus'} title={followed ? 'Following' : 'Follow'} onPress={follow} />
          <Button flex kind="outline" icon="msg" title="Message" onPress={() => openAsk(a.id)} />
        </Row>
        <Row gap="sm">
          <Button flex small kind="soft" icon="play" title="Book a call" onPress={() => openAsk(a.id, 'call')} />
          <Button flex small kind="soft" icon="map" title="Plan a visit" onPress={() => openAsk(a.id, 'visit')} />
        </Row>

        <Heading text={`${first(a)}'s story`} />
        <Hero
          src={IMG[a.img]}
          h="hero"
          play
          tag={a.video ? `${a.video.mins} min` : undefined}
          title={a.video?.title ?? `${first(a)} at work`}
          sub={`In ${first(a)}'s own words · ${a.lang} with English captions`}
          onPress={() => openVideo(a.video?.title ?? `${a.name} at work`)}
        />
        <T v="body">{a.story}</T>
        {more ? <T v="callout" tone="mute">{a.origin}</T> : <LinkText onPress={() => setMore(true)}>Where this craft comes from</LinkText>}

        {awarded && (
          <>
            <Heading text="Awards and recognition" />
            {a.awards.map(([name, by]) => (
              <Card key={name} row>
                <View style={st.awardIcon}><Icon name="award" color={colors.red} /></View>
                <View style={st.grow}>
                  <T v="headline">{name}</T>
                  <T v="footnote" tone="mute">{by}</T>
                </View>
              </Card>
            ))}
          </>
        )}

        {classes.length > 0 && (
          <>
            <Heading text={`Learn with ${first(a)} in person`} info={INFO.classes} />
            {classes.map((x) => <ClassCard key={x.id} c={x} />)}
          </>
        )}

        {lessons.length > 0 && (
          <>
            <Heading text={`Learn from ${first(a)}`} />
            <T v="subhead" tone="mute">Recorded classes. A small contribution opens each one and goes to {first(a)}.</T>
            <List>
              {lessons.map((l, i) => {
                const open = l.free || unlocked[l.id];
                return (
                  <ListRow
                    key={l.id}
                    icon={open ? 'play' : 'lock'}
                    title={l.title}
                    sub={`${l.mins} min · ${l.free ? 'Free preview' : unlocked[l.id] ? 'Yours to watch' : 'Contribution to watch'}`}
                    right={open ? undefined : <Pill text={`₹${l.inr}`} kind="solid" />}
                    chevron={!!open}
                    last={i === lessons.length - 1}
                    onPress={() => openLesson(l)}
                  />
                );
              })}
            </List>
          </>
        )}

        <SupportSection artisan={a.slug} first={first(a)} />

        <List>
          <ListRow icon="palette" title={`The craft: ${c.name}`} sub={c.gi === 'yes' ? 'GI-tagged' : c.status} chevron last onPress={() => router.push(`/craft/${c.id}`)} />
        </List>

        <Heading text="Collection" />
        <Grid>
          {prods.map((p) => (
            <Half key={p.id}><Tile src={IMG[p.img]} title={p.name} sub={dualPrice(p.inr, cur)} onPress={() => router.push(`/product/${p.id}`)} /></Half>
          ))}
        </Grid>
        {!prods.length && <T v="callout" tone="mute">Pieces for sale will show here when {first(a)} adds them.</T>}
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
  grow: { flex: 1 },
  awardIcon: { width: size.avatar, height: size.avatar, borderRadius: size.avatar / 2, backgroundColor: colors.tint, alignItems: 'center', justifyContent: 'center' },
});
