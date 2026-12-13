import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { SplashVideo } from '@/components/SplashVideo';
import { useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

/** Animated logo splash (the founder's video), then route by session. */
export default function Splash() {
  const ins = useSafeAreaInsets();
  const [sound, setSound] = useState(false);
  const left = useRef(false);
  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    const { signedIn, role } = useApp.getState();
    router.replace(signedIn ? (role === 'patron' ? '/explore' : '/followers') : '/welcome');
  }, []);

  useEffect(() => {
    const failsafe = setTimeout(leave, 13000);
    return () => clearTimeout(failsafe);
  }, [leave]);
  const ended = useCallback(() => setTimeout(leave, 500), [leave]);
  const failed = useCallback(() => setTimeout(leave, 800), [leave]);

  const toggleSound = () => setSound((v) => !v);

  return (
    <Pressable style={st.root} onPress={leave} accessibilityLabel="Pahun logo animation. Tap to skip.">
      <SplashVideo muted={!sound} onEnd={ended} onError={failed} />
      <Pressable onPress={leave} style={[st.chip, { top: ins.top + space.sm, left: space.md }]} accessibilityRole="button">
        <Text style={st.chipT}>Skip</Text>
      </Pressable>
      <Pressable onPress={toggleSound} style={[st.chip, st.snd, { top: ins.top + space.sm, right: space.md }]} accessibilityRole="button" accessibilityLabel="Toggle sound">
        <Icon name={sound ? 'vol' : 'mute'} size={size.iconSm} color={colors.mute} />
        <Text style={st.chipT}>{sound ? 'Sound on' : 'Tap for sound'}</Text>
      </Pressable>
      <View style={[st.foot, { bottom: ins.bottom + space.xxl }]}>
        <ActivityIndicator color={colors.mute} />
        <Text style={st.chipT}>Crafting connections…</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.panel },
  chip: { position: 'absolute', minHeight: size.buttonSmall, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill },
  snd: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line },
  chipT: { ...type.footnote, color: colors.mute },
  foot: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: space.sm },
});
