import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { StoryPhoto } from '@/components/StoryParts';
import { Body, Chip, Header, HScroll, Screen, T } from '@/components/ui';
import { STORIES } from '@/data/stories';
import { space } from '@/theme';

const SECTIONS = [...new Set(STORIES.map((s) => s.section))];

/** All stories: crafts, buying guides and melas, the same as pahun.in/stories.html. */
export default function Stories() {
  const [sec, setSec] = useState<string>();
  const list = STORIES.filter((s) => !sec || s.section === sec);
  return (
    <Screen>
      <Header title="Stories" />
      <Body>
        <HScroll tight>
          <Chip text="All" on={!sec} onPress={() => setSec(undefined)} />
          {SECTIONS.map((x) => <Chip key={x} text={x} on={sec === x} onPress={() => setSec(sec === x ? undefined : x)} />)}
        </HScroll>
        {list.map((s) => (
          <Pressable key={s.id} accessibilityRole="link" accessibilityLabel={s.title} onPress={() => router.push(`/story/${s.id}`)} style={({ pressed }) => [st.item, pressed && st.pressed]}>
            <StoryPhoto s={s} alt="" />
            <View style={st.text}>
              <T v="caption" tone="mute">{s.section} · {s.date}</T>
              <T v="title3">{s.title}</T>
              <T v="subhead" tone="mute" numberOfLines={3}>{s.summary}</T>
            </View>
          </Pressable>
        ))}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  item: { gap: space.sm, marginBottom: space.md },
  text: { gap: space.xxs },
  pressed: { opacity: 0.8 },
});
