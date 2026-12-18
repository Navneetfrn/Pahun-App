import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { T } from '@/components/ui';
import { STORY_IMG, type Story } from '@/data/stories';
import { border, colors, radius, space } from '@/theme';

/**
 * A story photo at 3:2. Photos taken upright sit on a softly blurred copy of themselves (made
 * when the photo is prepared), so the whole piece shows with no hard crop.
 */
export function StoryPhoto({ s, img, alt }: { s?: Story; img?: Story['img']; alt?: string }) {
  const key = img ?? s!.img;
  return <Image source={STORY_IMG[key]} accessibilityLabel={alt ?? s?.alt ?? ''} style={st.photo} contentFit="cover" transition={150} />;
}

/** A story card for a sideways list: photo, section and title. */
export function StoryCard({ s, width = 240 }: { s: Story; width?: number }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={s.title} onPress={() => router.push(`/story/${s.id}`)} style={({ pressed }) => [st.card, { width }, pressed && st.pressed]}>
      <StoryPhoto s={s} alt="" />
      <View style={st.text}>
        <T v="caption" tone="mute">{s.section}</T>
        <T v="headline" numberOfLines={3}>{s.title}</T>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 3 / 2, borderRadius: radius.lg, backgroundColor: colors.panel, borderWidth: border.hairline, borderColor: colors.imageEdge },
  card: { gap: space.sm },
  text: { gap: space.xxs },
  pressed: { opacity: 0.8 },
});
