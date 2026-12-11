import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Image as SvgImage, Path, Text as SvgText } from 'react-native-svg';
import { router } from 'expo-router';
import { openAddArtisan } from '@/components/AddArtisan';
import { ArtisanRow, craftImage } from '@/components/common';
import { Body, Card, Chip, Header, HItem, HScroll, List, ListRow, Photo, Pill, Screen, T } from '@/components/ui';
import { CRAFTS, useCatalogue, type Craft } from '@/data/crafts';
import { INDIA_MAP, MAP_CREDIT, MAP_STATES, type MapState } from '@/data/indiaMap';
import { ARTISANS, type Artisan } from '@/data/sample';
import { colors, fonts, imageHeight, mapColors, radius, size, space } from '@/theme';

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

const fillOf = (info?: StateInfo) => (info?.top ? mapColors[info.top.category] ?? colors.red : colors.tint);
const idOf = (name: string) => 'st-' + name.replace(/[^a-z]/gi, '');

/**
 * One state on the map: a photo of its best-known craft, cut to the state's shape, over the
 * craft-kind colour (seen while the photo loads or if there is none). States with no craft in
 * the guide yet get the warm panel tint, so the whole of India is always drawn.
 */
function StateShape({ s, info, dim, onPress, scale = 1 }: { s: MapState; info?: StateInfo; dim?: boolean; onPress: () => void; scale?: number }) {
  const img = info?.top ? craftImage(info.top) : undefined;
  const [x0, y0, x1, y1] = s.box;
  return (
    <G onPress={onPress} opacity={dim ? 0.45 : 1}>
      <Path d={s.d} fill={fillOf(info)} />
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
  const mapW = Math.min(width, 480) - size.screenPad * 2;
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
      Animated.timing(pop, { toValue: 1, duration: 320, easing: Easing.out(Easing.back(2)), useNativeDriver: false }).start();
      setTimeout(() => scroll.current?.scrollTo({ y: mapH * 0.55, animated: true }), 350);
    }
  };

  const chosen = sel ? MAP_STATES.find((s) => s.name === sel) : undefined;

  return (
    <Screen>
      <Header title="Craft map of India" />
      <ScrollView ref={scroll} contentContainerStyle={st.scroll}>
        <T v="subhead" tone="mute" style={st.pad}>Each state shows its best-known craft. Tap your home state to meet its artisans.</T>
        <View style={[st.mapBox, { width: mapW, height: mapH }]}>
          <Svg width={mapW} height={mapH} viewBox={`0 0 ${INDIA_MAP.w} ${INDIA_MAP.h}`}>
            <Defs>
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
        <T v="caption" tone="mute" style={st.pad}>{MAP_CREDIT}</T>

        <Body>
          <T v="title3">{sel ? 'States' : 'Or pick a state'}</T>
          <HScroll>
            {order(info).map((n) => (
              <HItem key={n}><StateCard name={n} info={info[n]} on={sel === n} onPress={() => choose(n)} /></HItem>
            ))}
          </HScroll>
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

/** Carousel order: states with artisans first, then states with crafts, then the rest; A to Z within each. */
const order = (info: Record<string, StateInfo>) => {
  const rank = (n: string) => (info[n]?.artisans.length ? 0 : info[n]?.crafts.length ? 1 : 2);
  return MAP_STATES.map((s) => s.name).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
};

function StateCard({ name, info, on, onPress }: { name: string; info?: StateInfo; on: boolean; onPress: () => void }) {
  const img = info?.top ? craftImage(info.top) : undefined;
  const crafts = info?.crafts.length ?? 0;
  const arts = info?.artisans.length ?? 0;
  return (
    <Card flush selected={on} onPress={onPress}>
      <View style={st.cardImg}>
        {img ? <Photo src={img} h="card" rounded={false} /> : <View style={[st.cardEmpty, { backgroundColor: fillOf(info) }]}><T v="headline" tone="mute" center numberOfLines={2}>{name}</T></View>}
      </View>
      <View style={st.cardText}>
        <T v="headline" numberOfLines={1}>{name}</T>
        <T v="footnote" tone="mute" numberOfLines={1}>{crafts ? `${crafts} art form${crafts === 1 ? '' : 's'} · ${arts} artisan${arts === 1 ? '' : 's'}` : 'Crafts coming soon'}</T>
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
        <T v="subhead" tone="mute">{crafts.length} art form{crafts.length === 1 ? '' : 's'} · {arts.length} artisan{arts.length === 1 ? '' : 's'} on Pahun</T>
      </View>

      <T v="title3">Art forms</T>
      {!crafts.length && (
        <ListRow icon="plus" title={`Know a craft or maker from ${name}?`} sub="Tell us and we'll add them" chevron last onPress={openAddArtisan} />
      )}
      {crafts.length ? (
        <HScroll tight>
          <Chip text="All" on={!craft} onPress={() => setCraft(null)} />
          {crafts.map((c) => <Chip key={c.id} text={count(c.id) ? `${c.name} · ${count(c.id)}` : c.name} on={craft === c.id} onPress={() => setCraft(craft === c.id ? null : c.id)} />)}
        </HScroll>
      ) : (
        <T v="callout" tone="mute">Crafts from {name} are coming to the guide soon.</T>
      )}

      <T v="title3">Artisans</T>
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
  pad: { paddingHorizontal: size.screenPad, paddingTop: space.md },
  mapBox: { alignSelf: 'center', marginTop: space.md },
  cardImg: { overflow: 'hidden', height: imageHeight.card },
  cardEmpty: { height: imageHeight.card, alignItems: 'center', justifyContent: 'center', padding: space.sm },
  cardText: { padding: space.md, gap: space.xxs },
  swatch: { width: size.iconSm, height: size.iconSm, borderRadius: radius.sm / 2 },
  group: { gap: space.sm },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: size.touch },
});

