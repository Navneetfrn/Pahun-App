import { useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Chip, Col, Heading, Header, Hero, HScroll, Row, Screen, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { FEATURED_VIDEO, LEARN_VIDEOS, type LearnVideo, youtubeThumb, youtubeUrl } from '@/data/learnVideos';
import { useApp } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const TABS = ['All', 'Learn how', 'Documentaries'];
const STATES = [...new Set(LEARN_VIDEOS.map((v) => v.state))].sort();
const featured = LEARN_VIDEOS.find((v) => v.id === FEATURED_VIDEO)!;

/** Opens the video on YouTube: a new tab on the web, the YouTube app or browser on phones. */
const watch = (v: LearnVideo) => Linking.openURL(youtubeUrl(v.id)).catch(() => toast('Could not open YouTube'));
const label = (v: LearnVideo) => `${v.kind === 'how' ? 'Learn how' : 'Documentary'} · ${v.mins} min`;

function VideoCard({ v }: { v: LearnVideo }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${v.craft}, ${v.state}. ${label(v)}. Opens on YouTube`}
      onPress={() => watch(v)}
      style={({ pressed }) => [st.card, pressed && st.pressed]}
    >
      <View style={st.thumb}>
        <Image source={youtubeThumb(v.id)} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
        <View style={st.play}><Icon name="play" size={size.iconSm} color={colors.onRed} /></View>
      </View>
      <Col gap="xxs" style={st.grow}>
        <T v="headline" numberOfLines={2}>{v.craft}</T>
        <T v="subhead" tone="mute" numberOfLines={1}>{v.state} · {v.channel}</T>
        <T v="footnote" tone="red" numberOfLines={1}>{label(v)} · YouTube</T>
      </Col>
    </Pressable>
  );
}

export default function Learn() {
  const [tab, setTab] = useState(0);
  const [state, setState] = useState<string>();
  const [q, setQ] = useState('');
  const subscribed = useApp((s) => s.subscribed);
  const set = useApp((s) => s.set);

  const vids = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return LEARN_VIDEOS.filter(
      (v) =>
        (tab === 0 || (tab === 1 && v.kind === 'how') || (tab === 2 && v.kind === 'doc')) &&
        (!state || v.state === state) &&
        (!needle || `${v.craft} ${v.state} ${v.channel}`.toLowerCase().includes(needle)),
    );
  }, [tab, state, q]);

  const book = () =>
    openSheet(
      <>
        <T v="title3">Madhubani for beginners</T>
        <T v="body">4 Sundays from 3 Jan · online</T>
        <T v="price">₹2,400</T>
        <Button title="Book" onPress={() => { closeSheet(); toast('Booked. Invite sent.'); }} />
      </>,
    );

  return (
    <Screen>
      <Header back={false} title="Learn" info={INFO.learnVideos} />
      <Body>
        <Row gap="sm" style={st.search}>
          <Icon name="search" size={size.iconSm} color={colors.mute} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search a craft or state" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel="Search craft videos" />
        </Row>
        <Col gap="xs">
          <Hero src={youtubeThumb(featured.id, true)} h="hero" tag="Watch on YouTube" play onPress={() => watch(featured)} />
          <T v="headline">{featured.craft}</T>
          <T v="subhead" tone="mute">{featured.state} · {featured.channel} · {featured.mins} min</T>
        </Col>
        <UnderlineTabs items={TABS} value={tab} onChange={setTab} />
        <HScroll tight>
          <Chip text="All states" on={!state} onPress={() => setState(undefined)} />
          {STATES.map((s) => <Chip key={s} text={s} on={state === s} onPress={() => setState(state === s ? undefined : s)} />)}
        </HScroll>
        {vids.length ? vids.map((v) => <VideoCard key={v.id} v={v} />) : <T v="body" tone="mute">No videos match yet. Try another craft or state.</T>}
        <T v="footnote" tone="mute">Free videos from YouTube channels such as Doordarshan, the Ministry of Textiles and Dsource. They open on YouTube.</T>
        <Heading text="Book a class" />
        <Card row>
          <Avatar src={IMG.ananya_av} />
          <Col gap="xxs" style={st.grow}><T v="headline">Madhubani basics</T><T v="subhead" tone="mute">Online · ₹2,400</T></Col>
          <Button small title="Book" onPress={book} />
        </Card>
        <Button kind="outline" title={subscribed ? 'Subscribed' : 'Support artisan teachers'} onPress={() => { set({ subscribed: true }); toast('Thank you!'); }} />
        <Button kind="soft" icon="share" title="Share a class" onPress={() => router.push('/share/ananya')} />
      </Body>
    </Screen>
  );
}

const thumbH = size.thumb + space.md;
const st = StyleSheet.create({
  grow: { flex: 1 },
  search: { minHeight: size.input, paddingHorizontal: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  searchInput: { ...type.body, flex: 1, minHeight: size.input },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pressed: { opacity: 0.7 },
  thumb: { width: (thumbH * 16) / 9, height: thumbH, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  play: { width: size.iconSm + space.md, height: size.iconSm + space.md, borderRadius: radius.pill, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center' },
});
