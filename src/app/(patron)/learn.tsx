import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Chip, Col, Heading, Header, HScroll, LinkText, Row, Screen, T, UnderlineTabs } from '@/components/ui';
import { CLASSES } from '@/data/classes';
import { config } from '@/services/config';
import { CRAFTS } from '@/data/crafts';
import { INFO } from '@/data/copy';
import { recordWatch } from '@/services/titles';
import { LEARN_VIDEOS, type LearnVideo, youtubeThumb, youtubeUrl } from '@/data/learnVideos';
import { STORIES } from '@/data/stories';
import { StoryCard } from '@/components/StoryParts';
import { useApp } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const TABS = ['All', 'Learn how', 'Documentaries'];
const STATES = [...new Set(LEARN_VIDEOS.map((v) => v.state))].sort();

/** Opens the video on YouTube: a new tab on the web, the YouTube app or browser on phones. */
const watch = (v: LearnVideo) => { recordWatch(`yt:${v.id}`); Linking.openURL(youtubeUrl(v.id)).catch(() => toast('Could not open YouTube')); };
const label = (v: LearnVideo) => `${v.kind === 'how' ? 'Learn how' : 'Documentary'} · ${v.mins} min`;

/** Words too common to tell crafts apart. */
const COMMON = new Set(['painting', 'paintings', 'craft', 'crafts', 'with', 'from', 'for', 'beginners', 'step', 'making', 'of', 'the', 'and', 'art', 'that', 'speaks', 'explained', 'sacred', 'land', 'work', 'products', 'saree', 'sarees']);
const keyWords = (t: string) => t.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/[\s-]+/).filter((w) => w.length > 3 && !COMMON.has(w));

/** The craft in the catalogue that a video is about: the one in the same state sharing the most telling words. */
function craftOf(v: LearnVideo) {
  const words = keyWords(v.craft);
  let best: (typeof CRAFTS)[number] | undefined;
  let score = 0;
  for (const c of CRAFTS) {
    if (c.state !== v.state) continue;
    const name = c.name.toLowerCase();
    const n = words.filter((w) => name.includes(w)).length;
    if (n > score) { best = c; score = n; }
  }
  return best;
}

/** A class for this video's craft, if an artisan teaches one. */
const classFor = (v: LearnVideo) => {
  const words = keyWords(v.craft);
  if (!config.demoMode) return undefined; // real classes come from artisans; none yet
  return CLASSES.find((c) => c.daysLeft > 0 && words.some((w) => c.title.toLowerCase().includes(w)));
};

/**
 * One carousel of videos: swipe sideways to switch, and the details of the video in front sit
 * right under it, with Book a class. No video is pinned above the others.
 */
function VideoCarousel({ vids, at, onAt }: { vids: LearnVideo[]; at: number; onAt: (i: number) => void }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width, 520) - size.screenPad * 2;
  const step = cardW + space.md;
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { ref.current?.scrollTo({ x: 0, animated: false }); }, [vids]);
  return (
    <View style={st.bleed}>
      <ScrollView
        ref={ref}
        horizontal
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={st.carousel}
        scrollEventThrottle={32}
        onScroll={(e) => { const i = Math.round(e.nativeEvent.contentOffset.x / step); if (i !== at && i >= 0 && i < vids.length) onAt(i); }}
      >
        {vids.map((v, i) => (
          <Pressable
            key={v.id}
            accessibilityRole="link"
            accessibilityLabel={`${v.craft}, ${v.state}. ${label(v)}. Opens on YouTube`}
            onPress={() => (i === at ? watch(v) : (ref.current?.scrollTo({ x: i * step, animated: true }), onAt(i)))}
            style={[st.slide, { width: cardW, height: (cardW * 9) / 16 }, i !== at && st.dim]}
          >
            <Image source={youtubeThumb(v.id, i === at)} placeholder={youtubeThumb(v.id)} accessibilityLabel="" style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            <View style={st.bigPlay}><Icon name="play" size={size.icon} color={colors.onRed} /></View>
          </Pressable>
        ))}
      </ScrollView>
      {vids.length > 1 && (
        <View style={st.dots} accessibilityLabel={`Video ${at + 1} of ${vids.length}`}>
          {vids.slice(0, 12).map((v, i) => <View key={v.id} style={[st.dot, (i === at || (at >= 11 && i === 11)) && st.dotOn]} />)}
          <T v="caption" tone="mute">{at + 1} / {vids.length}</T>
        </View>
      )}
    </View>
  );
}

function VideoDetails({ v }: { v: LearnVideo }) {
  const craft = craftOf(v);
  const cls = classFor(v);
  const book = () =>
    cls
      ? router.push(`/class/${cls.id}`)
      : openSheet(
          <>
            <T v="title3">{`Learn ${craft?.name ?? v.craft} in person`}</T>
            <T v="body">No class for this craft yet. We’ll ask an artisan to teach one and tell you when seats open.</T>
            <Button title="Tell me when" onPress={() => { closeSheet(); toast('We’ll tell you'); }} />
          </>,
        );
  return (
    <Col gap="sm">
      <Col gap="xxs">
        <T v="title3">{v.craft}</T>
        <T v="subhead" tone="mute">{v.state} · {v.channel} · {label(v)}</T>
      </Col>
      {!!craft?.summary && <T v="body" numberOfLines={4}>{craft.summary}</T>}
      <Row gap="sm">
        <Button flex icon="play" title="Watch" onPress={() => watch(v)} />
        <Button flex kind="outline" title="Book a class" onPress={book} />
      </Row>
      {craft && <LinkText onPress={() => router.push(`/craft/${craft.id}`)}>{`More about ${craft.name}`}</LinkText>}
    </Col>
  );
}

/** Index of the video shown first on the very first visit (the 8th in the list). */
const FIRST_VIDEO = 7;

export default function Learn() {
  const [tab, setTab0] = useState(0);
  const [state, setState0] = useState<string>();
  const [q, setQ0] = useState('');
  const [at, setAt] = useState(0);
  // A new filter starts the carousel from its first video.
  const setTab = (v: number) => { setTab0(v); setAt(0); };
  const setState = (v?: string) => { setState0(v); setAt(0); };
  const setQ = (v: string) => { setQ0(v); setAt(0); };
  const following = useApp((s) => s.subscribed);
  const set = useApp((s) => s.set);
  // The first visit opens on video 8 (Gond art); every later visit starts on the next one, so
  // people coming back see something new first. The order after it stays the same.
  const [start, setStart] = useState(FIRST_VIDEO);
  useFocusEffect(
    useCallback(() => {
      const visits = useApp.getState().learnVisits;
      setStart((FIRST_VIDEO + visits) % LEARN_VIDEOS.length);
      setAt(0);
      useApp.setState({ learnVisits: visits + 1 });
    }, []),
  );

  const vids = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const ordered = [...LEARN_VIDEOS.slice(start), ...LEARN_VIDEOS.slice(0, start)];
    return ordered.filter(
      (v) =>
        (tab === 0 || (tab === 1 && v.kind === 'how') || (tab === 2 && v.kind === 'doc')) &&
        (!state || v.state === state) &&
        (!needle || `${v.craft} ${v.state} ${v.channel}`.toLowerCase().includes(needle)),
    );
  }, [tab, state, q, start]);
  const cur = vids[Math.min(at, vids.length - 1)];

  return (
    <Screen>
      <Header back={false} title="Learn" info={INFO.learnVideos} />
      <Body>
        <Row gap="sm" style={st.search}>
          <Icon name="search" size={size.iconSm} color={colors.mute} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search a craft or state" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel="Search craft videos" />
        </Row>
        <UnderlineTabs items={TABS} value={tab} onChange={setTab} />
        <HScroll tight>
          <Chip text="All states" on={!state} onPress={() => setState(undefined)} />
          {STATES.map((s) => <Chip key={s} text={s} on={state === s} onPress={() => setState(state === s ? undefined : s)} />)}
        </HScroll>
        {cur ? (
          <>
            <VideoCarousel vids={vids} at={at} onAt={setAt} />
            <VideoDetails v={cur} />
          </>
        ) : (
          <T v="body" tone="mute">No videos match yet. Try another craft or state.</T>
        )}
        <Heading text="Stories" right={<LinkText onPress={() => router.push('/stories')}>See all</LinkText>} />
        <HScroll>{STORIES.slice(0, 8).map((s) => <StoryCard key={s.id} s={s} />)}</HScroll>
        <Heading text="Artisan teachers" info={INFO.learnTeachers} />
        <Button kind={following ? 'soft' : 'outline'} icon={following ? 'check' : 'plus'} title={following ? 'Following artisan teachers' : 'Follow artisan teachers'}
          onPress={() => { set({ subscribed: !following }); toast(following ? 'Unfollowed' : 'We’ll tell you about new classes'); }} />
        {config.demoMode && <Button kind="soft" icon="share" title="Share a class" onPress={() => router.push('/share/ananya')} />}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  search: { minHeight: size.input, paddingHorizontal: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  searchInput: { ...type.body, flex: 1, minHeight: size.input },
  bleed: { marginHorizontal: -size.screenPad, gap: space.sm },
  carousel: { paddingHorizontal: size.screenPad, gap: space.md },
  slide: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.55 },
  bigPlay: { width: size.touch + space.md, height: size.touch + space.md, borderRadius: radius.pill, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  dot: { width: space.xs + 2, height: space.xs + 2, borderRadius: radius.pill, backgroundColor: colors.fill },
  dotOn: { backgroundColor: colors.red, width: space.md },
});
