import { Linking, Share, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StoryCard, StoryPhoto } from '@/components/StoryParts';
import { Body, Button, Header, Heading, HScroll, Screen, T } from '@/components/ui';
import { craftById } from '@/data/crafts';
import { STORIES, storyById } from '@/data/stories';
import { space } from '@/theme';

/** One story: the same text as pahun.in/story-<id>.html, with the photos in the app. */
export default function StoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = storyById(id);
  if (!s) return <Screen><Header title="Not found" /></Screen>;
  const craft = s.craft ? craftById(s.craft) : undefined;
  const next = [...STORIES.filter((x) => x.id !== s.id && x.section === s.section), ...STORIES.filter((x) => x.section !== s.section)].slice(0, 6);
  const share = () => Share.share({ message: `${s.title} ${s.web}`, url: s.web }).catch(() => null);

  return (
    <Screen>
      <Header title="Story" />
      <Body>
        <T v="caption" tone="mute">{s.section} · {s.date}</T>
        <T v="title1">{s.title}</T>
        <T v="callout" tone="mute">{s.summary}</T>
        <StoryPhoto s={s} />
        <T v="caption" tone="mute">{s.credit}</T>
        {s.blocks.map((b, i) => {
          if (b.t === 'h') return <T key={i} v="title3" style={st.h}>{b.text}</T>;
          if (b.t === 'li') return <View key={i} style={st.li}><T v="body">•</T><T v="body" style={st.grow}>{b.text}</T></View>;
          if (b.t === 'ol') return <View key={i} style={st.li}><T v="body">{b.n}.</T><T v="body" style={st.grow}>{b.text}</T></View>;
          if (b.t === 'img' && b.img) return <View key={i} style={st.fig}><StoryPhoto img={b.img} alt={b.alt} /><T v="caption" tone="mute">{b.text}</T></View>;
          return <T key={i} v="body">{b.text}</T>;
        })}
        <View style={st.actions}>
          {craft && <Button icon="search" title={`Explore ${craft.name}`} onPress={() => router.push(`/craft/${craft.id}`)} />}
          <Button kind="outline" icon="share" title="Share this story" onPress={share} />
          <Button kind="soft" title="Read it on pahun.in" onPress={() => Linking.openURL(s.web).catch(() => null)} />
        </View>
        <Heading text="Read next" />
        <HScroll>{next.map((x) => <StoryCard key={x.id} s={x} />)}</HScroll>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  h: { marginTop: space.md },
  li: { flexDirection: 'row', gap: space.sm, paddingLeft: space.xs },
  fig: { gap: space.xs, marginVertical: space.sm },
  actions: { gap: space.sm, marginTop: space.lg },
});
