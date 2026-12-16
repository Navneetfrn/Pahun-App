import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { IMG } from '@/data/images';
import { translate } from '@/i18n';
import { canLock, unlock } from '@/services/appLock';
import { useApp } from '@/store/app';
import { colors, layer, size, space } from '@/theme';
import { signOutAndLeave } from './SettingsScreen';
import { Button, T } from './ui';

/** Away longer than this, and Pahun asks to be unlocked when it comes back. */
const AWAY_MS = 60_000;

/**
 * Covers the app until the phone's face, fingerprint or PIN check passes: when Pahun starts and
 * when it comes back after a minute away. Only for someone signed in with the lock on.
 */
export function AppLock() {
  const signedIn = useApp((s) => s.signedIn);
  const on = useApp((s) => s.toggles.lock !== false);
  const hydrated = useApp((s) => s.hydrated);
  const lang = useApp((s) => (s.role === 'artisan' ? s.artisanLang : 'en'));
  const [locked, setLocked] = useState(false);
  const away = useRef<number | null>(null);
  const asking = useRef(false);

  const tryUnlock = useCallback(async () => {
    if (asking.current) return;
    asking.current = true;
    const ok = await unlock(translate(lang, 'lock_prompt'), translate(lang, 'not_now'));
    asking.current = false;
    if (ok) setLocked(false);
  }, [lang]);
  const unlockRef = useRef(tryUnlock);
  useEffect(() => {
    unlockRef.current = tryUnlock;
  }, [tryUnlock]);
  /** Cover the app and show the phone's unlock prompt straight away. */
  const lockNow = useCallback(() => {
    setLocked(true);
    unlockRef.current();
  }, []);

  // When Pahun starts.
  useEffect(() => {
    if (!hydrated || !signedIn || !on) return;
    let live = true;
    canLock().then((yes) => {
      if (live && yes) setLocked(true);
    });
    return () => {
      live = false;
    };
    // Only once, at start: later locks come from the app going to the background.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Back after a minute or more away.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') away.current = Date.now();
      if (s === 'active' && away.current && Date.now() - away.current > AWAY_MS) {
        away.current = null;
        const st = useApp.getState();
        if (st.signedIn && st.toggles.lock !== false) canLock().then((yes) => yes && lockNow());
      }
    });
    return () => sub.remove();
  }, [lockNow]);

  if (!locked || !signedIn || !on) return null;
  return (
    <View style={st.cover} accessibilityViewIsModal>
      <Image source={IMG.logo} accessibilityLabel="Pahun" style={st.logo} contentFit="contain" />
      <T v="title3" center>
        {translate(lang, 'lock_t')}
      </T>
      <Button icon="eye" title={translate(lang, 'lock_btn')} onPress={tryUnlock} />
      {/* Forgot the phone's PIN, or someone else's phone: sign out and sign in again with a code (board 343). */}
      <Button kind="outline" icon="logout" title={translate(lang, 'logout')} onPress={signOutAndLeave} />
    </View>
  );
}

const st = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    zIndex: layer.modal,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xl,
    padding: space.xl,
  },
  logo: { width: size.hCard, height: size.touch * 2 },
});
