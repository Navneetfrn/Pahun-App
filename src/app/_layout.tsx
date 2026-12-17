import { useEffect } from 'react';
import { router, Stack } from 'expo-router';
import { GlobalNav } from '@/components/TabBar';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Fraunces_500Medium, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat';
import { OverlayHost, toast } from '@/components/overlay';
import { AppLock } from '@/components/AppLock';
import { refreshCatalogue } from '@/services/content';
import { listenForNotificationTaps } from '@/services/notifications';
import { AppState } from 'react-native';
import { checkAppConfig, onUpdateNeeded, openStore } from '@/services/api';
import { flushOutbox } from '@/services/offline';
import { confirmAction } from '@/lib/confirm';
import { translate } from '@/i18n';
import { loadMyProfile, markActive, signingOutOnPurpose } from '@/services/auth';
import { config } from '@/services/config';
import { supabase } from '@/services/supabase';
import { installErrorReporting, setErrorReporting } from '@/services/errors';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();
installErrorReporting();
// Preferences > Send crash reports (off stops every report from this phone).
useApp.subscribe((s) => setErrorReporting(s.toggles.errs !== false));
SplashScreen.setOptions({ duration: 250, fade: true });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Fraunces_500Medium, Fraunces_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Montserrat_600SemiBold });
  const hydrated = useApp((s) => s.hydrated);
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    // The native splash is a plain #EFECE4 screen; the animated logo video takes over in src/app/index.tsx.
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    if (ready) return listenForNotificationTaps();
  }, [ready]);

  // Crafts published from the admin panel since this build.
  useEffect(() => {
    refreshCatalogue();
  }, []);

  // Signed in: bring in the person's own name and photo, so every screen shows them (not a sample person).
  const signedIn = useApp((s) => s.signedIn);
  useEffect(() => {
    if (!hydrated || !signedIn) return;
    loadMyProfile()
      .then((p) => {
        if (!p) return;
        const was = useApp.getState().role;
        // The server decides whether someone is a patron or an artisan; a stale saved view gives way to it.
        const role = p.role ?? was;
        useApp.setState({ role, displayName: p.name || useApp.getState().displayName, photoUrl: p.photo });
        if (role !== was) router.replace(role === 'patron' ? '/explore' : '/followers');
      })
      .catch(() => null);
  }, [hydrated, signedIn]);

  // The session ended while the app was open (expired, or signed out on another device):
  // go to sign-in with a short note, never leave an empty screen behind.
  useEffect(() => {
    if (config.demoMode) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== 'SIGNED_OUT' || signingOutOnPurpose() || !useApp.getState().signedIn) return;
      useApp.getState().signOut();
      router.replace('/welcome');
      toast('You were signed out. Please sign in again.');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // An app older than the server still supports asks once for an update (artisans in their language).
  useEffect(() => {
    onUpdateNeeded(() => {
      const st = useApp.getState();
      const lang = st.role === 'artisan' ? st.artisanLang : 'en';
      confirmAction(translate(lang, 'upd_title'), translate(lang, 'upd_body'), translate(lang, 'upd_ok'), openStore, false);
    });
    checkAppConfig();
  }, []);

  // Back on screen: send changes made offline, and count today's visit once.
  useEffect(() => {
    const wake = () => { flushOutbox().catch(() => {}); markActive().catch(() => {}); };
    wake();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') wake(); });
    return () => sub.remove();
  }, []);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" options={{ animation: 'none', contentStyle: { backgroundColor: colors.panel } }} />
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="(patron)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(artisan)" options={{ animation: 'fade' }} />
        <Stack.Screen name="order/[id]" options={{ gestureEnabled: false }} />
      </Stack>
      <GlobalNav />
      <OverlayHost />
      <AppLock />
    </SafeAreaProvider>
  );
}
