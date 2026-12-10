import { useEffect, useState, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { colors, fonts } from '@/theme';

type OverlayState = {
  sheet: ReactNode | null;
  toastMsg: string | null;
  toastKey: number;
};
const useOverlay = create<OverlayState>(() => ({ sheet: null, toastMsg: null, toastKey: 0 }));

/** Show a short message at the bottom of the screen. */
export function toast(msg: string) {
  useOverlay.setState((s) => ({ toastMsg: msg, toastKey: s.toastKey + 1 }));
}
/** Open a bottom sheet with any content. */
export function openSheet(node: ReactNode) {
  useOverlay.setState({ sheet: node });
}
export function closeSheet() {
  useOverlay.setState({ sheet: null });
}

export function OverlayHost() {
  const sheet = useOverlay((s) => s.sheet);
  const msg = useOverlay((s) => s.toastMsg);
  const key = useOverlay((s) => s.toastKey);
  const ins = useSafeAreaInsets();
  const [op] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!msg) return;
    op.setValue(0);
    Animated.sequence([
      Animated.timing(op, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2200),
      Animated.timing(op, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, [key, msg, op]);

  return (
    <>
      <Modal visible={!!sheet} transparent animationType="slide" onRequestClose={closeSheet} statusBarTranslucent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Pressable style={st.scrim} onPress={closeSheet} accessibilityLabel="Close" />
          <View style={[st.pan, { paddingBottom: Math.max(22, ins.bottom + 8) }]}>
            <View style={st.grab} />
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 4 }}>
              {sheet}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {msg && (
        <Animated.View pointerEvents="none" style={[st.toast, { bottom: ins.bottom + 84, opacity: op }]} accessibilityLiveRegion="polite">
          <Text style={{ color: colors.bg, fontFamily: fonts.medium, fontSize: 13.5 }}>{msg}</Text>
        </Animated.View>
      )}
    </>
  );
}

const st = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  pan: { marginTop: 'auto', backgroundColor: colors.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '86%', paddingHorizontal: 16, paddingTop: 8 },
  grab: { width: 40, height: 4, borderRadius: 9, backgroundColor: colors.line, alignSelf: 'center', marginTop: 4, marginBottom: 10 },
  toast: { position: 'absolute', left: 16, right: 16, backgroundColor: colors.ink, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 14 },
});
