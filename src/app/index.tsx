import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/Icon';
import { Image } from 'expo-image';
import { SplashVideo } from '@/components/SplashVideo';
import { IMG } from '@/data/images';
import { useReduceMotion } from '@/lib/motion';
import { useApp } from '@/store/app';
import { colors, radius, size, space, type } from '@/theme';

/** Animated logo splash (the founder's video), then route by session. No skip: it covers loading. */
export default function Splash() {
  const ins = useSafeAreaInsets();
  const [sound, setSound] = useState(false);
  const still = useReduceMotion();
  const left = useRef(false);
  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    const { signedIn, role } = useApp.getState();
    router.replace(signedIn ? (role === 'patron' ? '/explore' : '/followers') : '/welcome');
  }, []);

  useEffect(() => {
    // With "Reduce motion" on, the logo shows still for a moment instead of the video.
    const failsafe = setTimeout(leave, still ? 900 : 13000);
    return () => clearTimeout(failsafe);
  }, [leave, still]);
  const ended = useCallback(() => setTimeout(leave, 500), [leave]);
  const failed = useCallback(() => setTimeout(leave, 800), [leave]);

  const toggleSound = () => setSound((v) => !v);

  if (still) {
    return (
      <View style={[st.root, st.center]} accessibilityLabel="Pahun">
        <Image source={IMG.logo} accessibilityLabel="Pahun" style={st.logo} contentFit="contain" />
      </View>
    );
  }

  return (
    <View style={st.root} accessibilityLabel="Pahun logo animation">
      <SplashVideo muted={!sound} onEnd={ended} onError={failed} />
      <Pressable onPress={toggleSound} style={[st.chip, st.snd, { top: ins.top + space.sm, right: space.md }]} accessibilityRole="button" accessibilityLabel="Toggle sound">
        <Icon name={sound ? 'vol' : 'mute'} size={size.iconSm} color={colors.mute} />
        <Text style={st.chipT}>{sound ? 'Sound on' : 'Tap for sound'}</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.panel },
  center: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: '50%', height: size.avatarXl },
  chip: { position: 'absolute', minHeight: size.buttonSmall, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill },
  snd: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line },
  chipT: { ...type.footnote, color: colors.mute },
});
