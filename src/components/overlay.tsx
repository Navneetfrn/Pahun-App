import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { border, colors, layer, motion, radius, size, space, type } from '@/theme';
import { dur, useReduceMotion } from '@/lib/motion';
import { translate } from '@/i18n';
import { useApp } from '@/store/app';

type OverlayState = {
  sheet: ReactNode | null;
  /** Something typed in the open sheet that closing would lose. */
  dirty: boolean;
  toastMsg: string | null;
  toastKey: number;
};
const useOverlay = create<OverlayState>(() => ({ sheet: null, dirty: false, toastMsg: null, toastKey: 0 }));

/** Show a short message at the bottom of the screen. */
export function toast(msg: string) {
  useOverlay.setState((s) => ({ toastMsg: msg, toastKey: s.toastKey + 1 }));
}
/** Open a bottom sheet with any content. */
export function openSheet(node: ReactNode) {
  useOverlay.setState({ sheet: node, dirty: false });
}
export function closeSheet() {
  useOverlay.setState({ sheet: null, dirty: false });
}

/** A sheet with typing calls this, so a tap outside or the phone's Back asks before losing it (board 354, 381). */
export function useSheetDirty(dirty: boolean) {
  useEffect(() => {
    useOverlay.setState({ dirty });
    return () => useOverlay.setState({ dirty: false });
  }, [dirty]);
}

/** Tap outside or Back: closes at once, or asks first if something typed would be lost. */
function requestClose() {
  if (!useOverlay.getState().dirty) return closeSheet();
  const st0 = useApp.getState();
  const l = st0.role === 'artisan' ? st0.artisanLang : 'en';
  const title = translate(l, 'leave_t');
  const body = translate(l, 'leave_b');
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || window.confirm(`${title}\n\n${body}`)) closeSheet();
    return;
  }
  Alert.alert(title, body, [
    { text: translate(l, 'stay'), style: 'cancel' },
    { text: translate(l, 'leave_ok'), style: 'destructive', onPress: closeSheet },
  ]);
}

export function OverlayHost() {
  const sheet = useOverlay((s) => s.sheet);
  const msg = useOverlay((s) => s.toastMsg);
  const key = useOverlay((s) => s.toastKey);
  const ins = useSafeAreaInsets();
  const [op] = useState(() => new Animated.Value(0));
  const still = useReduceMotion();

  useEffect(() => {
    if (!msg) return;
    op.setValue(0);
    Animated.sequence([
      Animated.timing(op, { toValue: 1, duration: dur(motion.fast), useNativeDriver: true }),
      Animated.delay(motion.toast),
      Animated.timing(op, { toValue: 0, duration: dur(motion.base), useNativeDriver: true }),
    ]).start();
  }, [key, msg, op]);

  return (
    <>
      <Modal visible={!!sheet} transparent animationType={still ? 'none' : 'slide'} onRequestClose={requestClose} statusBarTranslucent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Pressable style={st.scrim} onPress={requestClose} accessibilityLabel="Close" />
          <View style={[st.pan, { paddingBottom: Math.max(space.xl, ins.bottom + space.sm) }]}>
            <View style={st.grab} />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={st.content}>
              {sheet}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {msg && (
        <Animated.View pointerEvents="none" style={[st.toast, { bottom: ins.bottom + size.touch * 2, opacity: op }]} accessibilityLiveRegion="polite">
          <Text maxFontSizeMultiplier={1.4} style={[type.subhead, { color: colors.bg }]}>{msg}</Text>
        </Animated.View>
      )}
    </>
  );
}

const st = StyleSheet.create({
  // No zIndex here: the scrim comes first in the tree, so the sheet panel sits on top of it and gets the taps.
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  pan: { marginTop: 'auto', backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: size.sheetMax, paddingHorizontal: size.screenPad, paddingTop: space.sm },
  grab: { width: space.xxl + space.sm, height: space.xs, borderRadius: radius.pill, backgroundColor: colors.fill, alignSelf: 'center', marginTop: space.xs, marginBottom: space.md },
  content: { gap: space.lg, paddingBottom: space.xs },
  toast: { position: 'absolute', zIndex: layer.toast, left: size.screenPad, right: size.screenPad, backgroundColor: colors.ink, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderWidth: border.hairline, borderColor: colors.ink },
});
