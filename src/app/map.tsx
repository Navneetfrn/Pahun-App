import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Image as SvgImage, Path, Pattern, Rect, Text as SvgText } from 'react-native-svg';
import { router } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, craftImage } from '@/components/common';
import { Body, Card, Chip, Header, HItem, HScroll, List, ListRow, Photo, Pill, Screen, T } from '@/components/ui';
import { CRAFTS, useCatalogue, type Craft } from '@/data/crafts';
import { INDIA_MAP, MAP_STATES, type MapState } from '@/data/indiaMap';
import { ARTISANS, PRODUCTS, type Artisan } from '@/data/sample';
import { IMG } from '@/data/images';
import { colors, fonts, imageHeight, mapColors, radius, size, space } from '@/theme';
import { dur, useReduceMotion } from '@/lib/motion';

const followers = (a: Artisan) => {
  const m = /([\d.]+)\s*([km]?)/i.exec(a.followers);
  if (!m) return 0;
  return Number(m[1]) * (m[2].toLowerCase() === 'k' ? 1e3 : m[2].toLowerCase() === 'm' ? 1e6 : 1);
};

type StateInfo = { crafts: Craft[]; artisans: Artisan[]; top?: Craft };

/** Crafts and artisans per state. The "main" craft is the one with most artisans, then GI-tagged, then widely practised. */
function useStateInfo() {
  const version = useCatalogue((s) => s.version);
  return useMemo(() => {
    const arts = Object.values(ARTISANS);
    const out: Record<string, StateInfo> = {};
    for (const c of CRAFTS) (out[c.state] ??= { crafts: [], artisans: [] }).crafts.push(c);
    for (const a of arts) (out[a.state] ??= { crafts: [], artisans: [] }).artisans.push(a);
    for (const info of Object.values(out)) {
      const n = (c: Craft) => info.artisans.filter((a) => a.craft === c.id).length;
      const score = (c: Craft) => n(c) * 100 + (craftImage(c) ? 20 : 0) + (c.gi === 'yes' ? 10 : 0) + (c.sc === 'g' ? 2 : c.sc === 'm' ? 1 : 0);
      info.crafts.sort((x, y) => score(y) - score(x) || x.name.localeCompare(y.name));
      info.artisans.sort((x, y) => followers(y) - followers(x));
      info.top = info.crafts[0];
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version]);
}

/**
 * The picture that fills a state: its best-known craft's photo; if that craft has none yet,
 * a photo from the state's artisans (their published work first, then their own cover photo),
 * most followed first. Artisans' photos are only used once published (approved in the admin panel).
 */
function stateImage(info?: StateInfo) {
  if (!info) return undefined;
  const fromCraft = info.top ? craftImage(info.top) : undefined;
  if (fromCraft) return fromCraft;
  for (const a of info.artisans) {
    const work = Object.values(PRODUCTS).find((p) => p.by === a.id && IMG[p.img]);
    if (work) return IMG[work.img];
    if (IMG[a.img]) return IMG[a.img];
  }
  return undefined;
}

const fillOf = (info?: StateInfo) => (info?.top ? mapColors[info.top.category] ?? colors.red : colors.tint);
const idOf = (name: string) => 'st-' + name.replace(/[^a-z]/gi, '');

/**
 * Some states read better as a pattern of their craft than as a photo. Rajasthan: an indigo
 * hand-block-print buti (drawn here, so it's ours), like Bagru and Sanganer prints. Jharkhand: a
 * Sohrai-Khovar style wall motif, white kaolin leaves and black dots on red-ochre earth.
 */
const STATE_PATTERN: Record<string, string> = { Rajasthan: 'pat-blockprint', Jharkhand: 'pat-sohrai' };

function Patterns() {
  const ink = mapColors.Textile; // indigo
  const petals = [0, 60, 120, 180, 240, 300];
  const earth = mapColors['Clay & pottery'];
  const leaf = (x: number, y: number, a: number) => <Ellipse key={`${x}-${y}-${a}`} cx={x} cy={y} rx={3.2} ry={7} fill={colors.bg} transform={`rotate(${a} ${x} ${y})`} />;
  return (
    <>
    <Pattern id="pat-sohrai" patternUnits="userSpaceOnUse" width={52} height={52}>
      <Rect width={52} height={52} fill={earth} />
      {/* a curving stem with paired leaves, as painted with a finger or twig */}
      <Path d="M4 48 C 16 36, 12 22, 26 14 S 44 6, 48 2" stroke={colors.bg} strokeWidth={2} fill="none" strokeLinecap="round" />
      {leaf(12, 36, -40)}
      {leaf(19, 33, 40)}
      {leaf(22, 22, -30)}
      {leaf(30, 17, 50)}
      {leaf(36, 10, -20)}
      {[[8, 10], [16, 6], [40, 30], [46, 40], [34, 44], [44, 20]].map(([x, y]) => <Circle key={`k${x}-${y}`} cx={x} cy={y} r={1.8} fill={colors.ink} />)}
    </Pattern>
    <Pattern id="pat-blockprint" patternUnits="userSpaceOnUse" width={44} height={44}>
      <Rect width={44} height={44} fill={colors.panel} />
      {/* main flower */}
      <G transform="translate(22 22)">
        {petals.map((a) => <Ellipse key={a} cx={0} cy={-7} rx={3.6} ry={6.5} fill={ink} transform={`rotate(${a})`} />)}
        <Circle r={3.2} fill={colors.panel} />
        <Circle r={1.6} fill={ink} />
      </G>
      {/* small buds on the corners, offset like a half-drop repeat */}
      {[[0, 0], [44, 0], [0, 44], [44, 44]].map(([x, y]) => (
        <G key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <Circle r={4} fill={ink} />
          <Circle r={1.6} fill={colors.panel} />
        </G>
      ))}
      {[[22, 3], [22, 41], [3, 22], [41, 22]].map(([x, y]) => <Circle key={`d${x}-${y}`} cx={x} cy={y} r={1.3} fill={ink} />)}
    </Pattern>
    </>
  );
}

/**
 * One state on the map: a drawn craft pattern, or a photo (see stateImage) cut to the state's shape, over the
 * craft-kind colour (seen while the photo loads or if there is none). States with no craft in
 * the guide yet get the warm panel tint, so the whole of India is always drawn.
 */
function StateShape({ s, info, dim, onPress, scale = 1 }: { s: MapState; info?: StateInfo; dim?: boolean; onPress: () => void; scale?: number }) {
  const pattern = STATE_PATTERN[s.name];
  const img = pattern ? undefined : stateImage(info);
  const [x0, y0, x1, y1] = s.box;
  return (
    <G onPress={onPress} opacity={dim ? 0.45 : 1}>
      <Path d={s.d} fill={pattern ? `url(#${pattern})` : fillOf(info)} />
      {img && (
        <SvgImage href={img} x={x0} y={y0} width={Math.max(x1 - x0, 1)} height={Math.max(y1 - y0, 1)} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${idOf(s.name)})`} />
      )}
      <Path d={s.d} fill="none" stroke={colors.bg} strokeWidth={2.5 / scale} strokeLinejoin="round" />
    </G>
  );
}

export default function CraftMap() {
  const info = useStateInfo();
  const [sel, setSel] = useState<string | null>(null);
  const [craft, setCraft] = useState<string | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { width } = useWindowDimensions();
  const mapW = Math.min(width, 520) - size.screenPad;
  const mapH = (mapW * INDIA_MAP.h) / INDIA_MAP.w;

  // "Pop out": the chosen state lifts and grows a little, with a shadow under it.
  const [pop] = useState(() => new Animated.Value(0));
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = pop.addListener(({ value }) => setK(value));
    return () => pop.removeListener(id);
  }, [pop]);
  const choose = (name: string) => {
    setSel(name === sel ? null : name);
    setCraft(null);
    pop.setValue(0);
    if (name !== sel) {
      Animated.timing(pop, { toValue: 1, duration: dur(320), easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start();
      setTimeout(() => scroll.current?.scrollTo({ y: mapH * 0.55, animated: true }), 350);
    }
  };

  const chosen = sel ? MAP_STATES.find((s) => s.name === sel) : undefined;
  const names = useMemo(() => order(info), [info]);

  return (
    <Screen>
      <Header title="Craft map of India" />
      <ScrollView ref={scroll} contentContainerStyle={st.scroll}>
        <View style={[st.mapBox, { width: mapW, height: mapH }]}>
          <Svg width={mapW} height={mapH} viewBox={`0 0 ${INDIA_MAP.w} ${INDIA_MAP.h}`}>
            <Defs>
              <Patterns />
              {MAP_STATES.map((s) => <ClipPath key={s.name} id={idOf(s.name)}><Path d={s.d} /></ClipPath>)}
            </Defs>
            {MAP_STATES.map((s) => <StateShape key={s.name} s={s} info={info[s.name]} dim={!!sel && sel !== s.name} onPress={() => choose(s.name)} />)}
            {MAP_STATES.map((s) => {
              const n = info[s.name]?.artisans.length ?? 0;
              if (!n || s.name === sel) return null;
              return (
                <G key={`n-${s.name}`} onPress={() => choose(s.name)}>
                  <Circle cx={s.cx} cy={s.cy} r={26} fill={colors.bg} stroke={colors.ink} strokeWidth={2} />
                  <SvgText x={s.cx} y={s.cy + 10} fontSize={28} fontFamily={fonts.bold} fontWeight="700" fill={colors.ink} textAnchor="middle">{n}</SvgText>
                </G>
              );
            })}
            {chosen && <Popped s={chosen} k={k} info={info[chosen.name]} count={info[chosen.name]?.artisans.length ?? 0} onPress={() => choose(chosen.name)} />}
          </Svg>
        </View>

        <Body>
          <StateCarousel names={names} info={info} sel={sel} onPick={choose} />
          {sel && <StatePanel name={sel} info={info[sel]} craft={craft} setCraft={setCraft} />}
        </Body>
      </ScrollView>
    </Screen>
  );
}

function Popped({ s, k, info, count, onPress }: { s: MapState; k: number; info?: StateInfo; count: number; onPress: () => void }) {
  // Small states grow more so they're easy to see once chosen.
  const span = Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]);
  const grow = span < 60 ? 2.2 : span < 140 ? 1.35 : 1.12;
  const sc = 1 + (grow - 1) * k;
  const lift = 14 * k;
  const t = `translate(${s.cx} ${s.cy - lift}) scale(${sc}) translate(${-s.cx} ${-s.cy})`;
  return (
    <G onPress={onPress}>
      <Path d={s.d} fill={colors.ink} opacity={0.22 * k} transform={`translate(${6 * k} ${10 * k})`} />
      <G transform={t}>
        <StateShape s={s} info={info} onPress={onPress} scale={sc / 1.6} />
      </G>
      {count > 0 && (
        <G opacity={k}>
          <Circle cx={s.cx} cy={s.cy - lift} r={30} fill={colors.red} stroke={colors.bg} strokeWidth={3} />
          <SvgText x={s.cx} y={s.cy - lift + 11} fontSize={30} fontFamily={fonts.bold} fontWeight="700" fill={colors.onRed} textAnchor="middle">{count}</SvgText>
        </G>
      )}
    </G>
  );
}

const STEP = size.hCard + space.md;

/** Copies of the state list laid end to end, so the carousel never runs out on either side. */
const LAPS = 3;
/** Idle carousel moves on by one state this often (ms) until someone picks a state. */
const DRIFT_MS = 3500;

/**
 * The state carousel, a closed circle. Cards sit on a gentle curve: the one in the middle is full
 * size and faces you; the rest turn away in 3D, shrink, fade and dip as they move off, like the rim
 * of a wheel. The list repeats on both sides and quietly re-centres when it stops, so swiping either
 * way always comes back round (past Bihar and on) with no empty space at the ends. Until a state is
 * picked it drifts on by itself, one state at a time. When a state is chosen (on the map or here) the
 * strip travels the shorter way round to it, like a train pulling in, rather than jumping.
 */
function StateCarousel({ names, info, sel, onPick }: { names: string[]; info: Record<string, StateInfo>; sel: string | null; onPick: (n: string) => void }) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [x] = useState(() => new Animated.Value(0));
  const [ride] = useState(() => new Animated.Value(0));
  const [viewW, setViewW] = useState(0);
  const at = useRef(0);
  const busy = useRef(false); // a finger is on it, or it is travelling
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const still = useReduceMotion();
  const n = names.length;
  const lap = n * STEP;
  const ring = useMemo(() => Array.from({ length: LAPS }, (_, k) => names.map((name, i) => ({ name, i: k * n + i }))).flat(), [names, n]);

  // Back into the middle copy, without any visible movement (the copies look the same).
  const recentre = useCallback(() => {
    if (!lap) return;
    const v = at.current;
    const to = v < lap * 0.5 ? v + lap : v >= lap * 1.5 ? v - lap : v;
    if (to !== v) { at.current = to; ref.current?.scrollTo({ x: to, animated: false }); }
  }, [lap]);

  const travel = useCallback((target: number, ms?: number) => {
    busy.current = true;
    ride.stopAnimation();
    ride.setValue(at.current);
    const dist = Math.abs(target - at.current);
    Animated.timing(ride, {
      toValue: target,
      duration: dur(ms ?? Math.min(1800, Math.max(500, 350 + dist * 0.45))),
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start(() => { busy.current = false; recentre(); });
  }, [ride, recentre]);

  useEffect(() => {
    const id = ride.addListener(({ value }) => ref.current?.scrollTo({ x: value, animated: false }));
    const id2 = x.addListener(({ value }) => {
      at.current = value;
      // Once it comes to rest, slip back to the middle copy.
      if (settle.current) clearTimeout(settle.current);
      settle.current = setTimeout(() => { if (!busy.current) recentre(); }, 180);
    });
    return () => { ride.removeListener(id); x.removeListener(id2); if (settle.current) clearTimeout(settle.current); };
  }, [ride, x, recentre]);

  // Start in the middle copy.
  useEffect(() => {
    if (!viewW || !lap) return;
    at.current = lap;
    ref.current?.scrollTo({ x: lap, animated: false });
  }, [viewW, lap]);

  // Travel the shorter way round to the chosen state.
  useEffect(() => {
    if (!sel || !viewW) return;
    const i = names.indexOf(sel);
    if (i < 0) return;
    const spots = Array.from({ length: LAPS }, (_, k) => (k * n + i) * STEP);
    travel(spots.reduce((best, p) => (Math.abs(p - at.current) < Math.abs(best - at.current) ? p : best)));
  }, [sel, viewW, names, n, travel]);

  // Keep the circle turning while nothing is picked (not when motion is reduced).
  useEffect(() => {
    if (still || sel || !viewW || !lap) return;
    const t = setInterval(() => {
      if (busy.current) return;
      travel((Math.round(at.current / STEP) + 1) * STEP, 700);
    }, DRIFT_MS);
    return () => clearInterval(t);
  }, [still, sel, viewW, lap, travel]);

  return (
    <Animated.ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={st.wheel}
      contentContainerStyle={[st.wheelInner, { paddingHorizontal: Math.max(size.screenPad, (viewW - size.hCard) / 2) }]}
      onLayout={(e) => setViewW(e.nativeEvent.layout.width)}
      onScrollBeginDrag={() => { ride.stopAnimation(); busy.current = true; }}
      onScrollEndDrag={() => { busy.current = false; }}
      snapToInterval={STEP}
      decelerationRate="fast"
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false })}
    >
      {ring.map(({ name, i }) => {
        // Scroll position at which this card sits in the middle (the strip is padded so every card can).
        const mid = i * STEP;
        const range = [mid - 2 * STEP, mid - STEP, mid, mid + STEP, mid + 2 * STEP];
        const scale = x.interpolate({ inputRange: range, outputRange: [0.8, 0.9, 1, 0.9, 0.8], extrapolate: 'clamp' });
        const dip = x.interpolate({ inputRange: range, outputRange: [10, 4, 0, 4, 10], extrapolate: 'clamp' });
        const fade = x.interpolate({ inputRange: range, outputRange: [0.55, 0.85, 1, 0.85, 0.55], extrapolate: 'clamp' });
        // Side cards turn their face toward the middle, like pages of a book being flipped.
        const turn = x.interpolate({ inputRange: range, outputRange: ['30deg', '20deg', '0deg', '-20deg', '-30deg'], extrapolate: 'clamp' });
        return (
          <Animated.View key={i} style={[st.wheelItem, { opacity: fade, transform: [{ perspective: 700 }, { translateY: dip }, { rotateY: turn }, { scale }] }]}>
            <StateCard name={name} info={info[name]} on={sel === name} onPress={() => onPick(name)} />
          </Animated.View>
        );
      })}
    </Animated.ScrollView>
  );
}

/** Carousel order: states with artisans first, then states with crafts, then the rest; A to Z within each. */
const order = (info: Record<string, StateInfo>) => {
  const rank = (n: string) => (info[n]?.artisans.length ? 0 : info[n]?.crafts.length ? 1 : 2);
  return MAP_STATES.map((s) => s.name).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
};

function StateCard({ name, info, on, onPress }: { name: string; info?: StateInfo; on: boolean; onPress: () => void }) {
  const img = stateImage(info);
  const crafts = info?.crafts.length ?? 0;
  const arts = info?.artisans.length ?? 0;
  return (
    <Card flush selected={on} onPress={onPress}>
      <View style={st.cardImg}>
        {img ? <Photo src={img} h="card" rounded={false} /> : <View style={[st.cardEmpty, { backgroundColor: fillOf(info) }]}><T v="headline" tone="mute" center numberOfLines={2}>{name}</T></View>}
      </View>
      <View style={st.cardText}>
        <T v="headline" numberOfLines={1}>{name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{crafts ? `${crafts} art form${crafts === 1 ? '' : 's'}${arts ? ` · ${arts} artisan${arts === 1 ? '' : 's'}` : ''}` : 'Crafts coming soon'}</T>
      </View>
    </Card>
  );
}

/** An art form tile: its photo (or colour), name, and how many of its artisans are on Pahun. */
function CraftCard({ c, n, on, onPress }: { c: Craft; n: number; on: boolean; onPress: () => void }) {
  const img = craftImage(c);
  return (
    <Card flush selected={on} onPress={onPress}>
      <View style={st.cardImg}>
        {img ? <Photo src={img} h="card" rounded={false} /> : <View style={[st.cardEmpty, { backgroundColor: mapColors[c.category] ?? colors.red }]} />}
      </View>
      <View style={st.cardText}>
        <T v="headline" numberOfLines={1}>{c.name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{n ? `${n} artisan${n === 1 ? '' : 's'}` : 'No artisans yet'}</T>
      </View>
    </Card>
  );
}

function StatePanel({ name, info, craft, setCraft }: { name: string; info?: StateInfo; craft: string | null; setCraft: (c: string | null) => void }) {
  const crafts = info?.crafts ?? [];
  const arts = info?.artisans ?? [];
  const count = (id: string) => arts.filter((a) => a.craft === id).length;
  const shownCrafts = craft ? crafts.filter((c) => c.id === craft) : crafts;
  const other = arts.filter((a) => !crafts.some((c) => c.id === a.craft));
  return (
    <>
      <View>
        <T v="title2">{name}</T>
        <T v="subhead" tone="mute">{crafts.length} art form{crafts.length === 1 ? '' : 's'}{arts.length ? ` · ${arts.length} artisan${arts.length === 1 ? '' : 's'} on Pahun` : ''}</T>
      </View>

      <T v="title3">Art forms</T>
      {!crafts.length && (
        <ListRow icon="plus" title={`Know a craft or maker from ${name}?`} sub="Tell us and we'll add them" chevron last onPress={openAddArtisan} />
      )}
      {crafts.length ? (
        <HScroll>
          {crafts.map((c) => <HItem key={c.id}><CraftCard c={c} n={count(c.id)} on={craft === c.id} onPress={() => setCraft(craft === c.id ? null : c.id)} /></HItem>)}
        </HScroll>
      ) : (
        <T v="callout" tone="mute">Crafts from {name} are coming to the guide soon.</T>
      )}

      <View style={st.headRow}>
        <T v="title3" style={st.grow}>{craft ? `Artisans of ${crafts.find((c) => c.id === craft)?.name ?? ''}` : 'Artisans'}</T>
        {craft && <Chip text="Show all" onPress={() => setCraft(null)} />}
      </View>
      {shownCrafts.map((c) => {
        const list = arts.filter((a) => a.craft === c.id);
        return (
          <View key={c.id} style={st.group}>
            <Pressable onPress={() => router.push(`/craft/${c.id}`)} accessibilityRole="link" style={st.groupHead}>
              <View style={[st.swatch, { backgroundColor: mapColors[c.category] ?? colors.red }]} />
              <T v="headline" style={st.grow}>{c.name}</T>
              {c.gi === 'yes' && <View style={st.center}><Pill text="GI-tagged" /></View>}
            </Pressable>
            <List>
              {list.length ? (
                list.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === list.length - 1} />)
              ) : (
                <ListRow icon="plus" title="No artisans yet" sub="Know a maker? Add them" chevron last onPress={openAddArtisan} />
              )}
            </List>
          </View>
        );
      })}
      {!craft && other.length > 0 && (
        <View style={st.group}>
          <T v="headline">Other crafts</T>
          <List>{other.map((a, i) => <ArtisanRow key={a.id} a={a} last={i === other.length - 1} />)}</List>
        </View>
      )}
    </>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  center: { justifyContent: 'center' },
  scroll: { paddingBottom: space.xxl * 2 },
  mapBox: { alignSelf: 'center', marginTop: space.xs },
  cardImg: { overflow: 'hidden', height: imageHeight.card, borderTopLeftRadius: radius.lg - 1, borderTopRightRadius: radius.lg - 1 },
  cardEmpty: { height: imageHeight.card, alignItems: 'center', justifyContent: 'center', padding: space.sm },
  cardText: { padding: space.md, gap: space.xxs },
  swatch: { width: size.iconSm, height: size.iconSm, borderRadius: radius.sm / 2 },
  group: { gap: space.sm },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  wheel: { marginHorizontal: -size.screenPad, flexGrow: 0 },
  wheelInner: { gap: space.md, paddingTop: space.sm, paddingBottom: space.lg },
  wheelItem: { width: size.hCard, backfaceVisibility: 'hidden' },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.touch },
});

