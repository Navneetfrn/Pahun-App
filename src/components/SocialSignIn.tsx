import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { Provider } from '@/services/auth';
import { border, colors, radius, size, space, type } from '@/theme';

/*
 * "Continue with Google" / "Continue with Apple" buttons, drawn the way each company asks:
 * Google's four-colour G on a light button (the G is the one place other colours appear, as
 * Google's brand rules require) and Apple's logo on a dark button.
 */
const GOOGLE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
const APPLE = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512"><path fill="${c}" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>`;

export function SocialSignIn({ onPress, busy }: { onPress: (p: Provider) => void; busy?: Provider | null }) {
  return (
    <View style={st.wrap}>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue with Google" disabled={!!busy} onPress={() => onPress('google')} style={({ pressed }) => [st.btn, st.light, pressed && st.lightPressed]}>
        <SvgXml xml={GOOGLE_G} width={size.iconSm + 2} height={size.iconSm + 2} />
        <Text maxFontSizeMultiplier={1.3} style={[type.headline, st.lightT]}>{busy === 'google' ? 'Opening Google…' : 'Continue with Google'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Continue with Apple" disabled={!!busy} onPress={() => onPress('apple')} style={({ pressed }) => [st.btn, st.dark, pressed && st.darkPressed]}>
        <SvgXml xml={APPLE(colors.bg)} width={size.iconSm + 2} height={size.iconSm + 2} />
        <Text maxFontSizeMultiplier={1.3} style={[type.headline, st.darkT]}>{busy === 'apple' ? 'Opening Apple…' : 'Continue with Apple'}</Text>
      </Pressable>
    </View>
  );
}

/** "──── or ────" between the code sign-in and the Google/Apple buttons. */
export function OrDivider() {
  return (
    <View style={st.or} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={st.line} />
      <Text maxFontSizeMultiplier={1.3} style={[type.subhead, st.orT]}>or</Text>
      <View style={st.line} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { gap: space.md },
  btn: { minHeight: size.button, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.lg },
  light: { backgroundColor: colors.bg, borderWidth: border.hairline, borderColor: colors.line },
  lightPressed: { backgroundColor: colors.panel },
  lightT: { color: colors.ink },
  dark: { backgroundColor: colors.ink },
  darkPressed: { opacity: 0.85 },
  darkT: { color: colors.bg },
  or: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  line: { flex: 1, height: border.hairline, backgroundColor: colors.line },
  orT: { color: colors.mute },
});
