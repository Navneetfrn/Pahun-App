import { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { INFO } from '@/data/copy';
import { MAP_CREDIT } from '@/data/indiaMap';
import { MELA_PHOTO_CREDITS } from '@/data/melas';
import { IMG } from '@/data/images';
import { LANGS, translate, type LangKey } from '@/i18n';
import { deleteAccount, loadMyProfile, signOutRemote } from '@/services/auth';
import { config } from '@/services/config';
import { confirmAction } from '@/lib/confirm';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { LangGrid } from './LangGrid';
import { closeSheet, openSheet, toast } from './overlay';
import { MenuTile } from './MenuTile';
import { platformById } from '@/lib/sharePlatforms';
import { MyAvatar } from './MyAvatar';
import { ProfileSheet } from './ProfileSheet';
import { Avatar, Body, Card, Col, Grid, Half, Header, Heading, LinkText, Screen, T } from './ui';

function LanguageSheet() {
  const lang = useApp((s) => s.artisanLang);
  const setLang = useApp((s) => s.setLang);
  return (
    <>
      <Heading text="App language" info={INFO.languages} />
      <LangGrid value={lang} onPick={(c) => { setLang(c); closeSheet(); toast(`${LANGS[c].n} · ${LANGS[c].e}`); }} />
    </>
  );
}
/** Credits the open licences ask for (map boundaries, craft photos), kept here so screens stay clean. */
export function openCredits() {
  openSheet(
    <>
      <T v="title3">Credits</T>
      <T v="callout">{MAP_CREDIT}, github.com/datameet/maps.</T>
      <T v="callout">Craft photos are openly licensed (CC0, CC BY, CC BY-SA or public domain). Each photo's author and licence are shown under it on the craft's page.</T>
      <T v="callout">{`Mela pictures: ${Object.values(MELA_PHOTO_CREDITS).map((c) => c.replace('Photo: ', '')).filter((c, i, a) => a.indexOf(c) === i).join('; ')}.`}</T>
      <T v="callout">Famous craft masters: profiles are public information from Wikipedia. Photos are from Wikimedia Commons (CC BY, CC BY-SA or GODL-India for Government of India photos), cropped, with the author and licence shown on each profile.</T>
    </>,
  );
}

export const openLanguagePicker = () => openSheet(<LanguageSheet />);

export function LangChip() {
  const lang = useApp((s) => s.artisanLang);
  return (
    <Pressable onPress={openLanguagePicker} accessibilityRole="button" accessibilityLabel={`App language: ${LANGS[lang].n}`} style={st.lang}>
      <Icon name="globe" size={size.iconSm} color={colors.red} />
      <T v="caption" tone="red">{LANGS[lang].n}</T>
    </Pressable>
  );
}


async function signOutNow(everywhere = false) {
  await signOutRemote(everywhere);
  useApp.getState().signOut();
  router.replace('/welcome');
}

/** Artisans read these in their own language; patrons in English (board 355). */
function tr(k: LangKey) {
  const st = useApp.getState();
  return translate(st.role === 'artisan' ? st.artisanLang : 'en', k);
}

/** Asks first: signing out by mistake means waiting for a new code to get back in. */
export function signOutAndLeave() {
  confirmAction(tr('logout_q'), tr('logout_b'), tr('logout'), () => { signOutNow().catch(() => null); });
}
/** Ends the session on every device, for a lost phone or a shared computer. */
export function signOutEverywhere() {
  confirmAction(tr('logout_all') + '?', tr('logout_all_b'), tr('logout_all'), () => { signOutNow(true).catch(() => null); });
}
/** Both stores require that users can delete their account from inside the app. */
export function confirmDeleteAccount() {
  confirmAction(tr('del_q'), tr('del_b'), tr('del_acct'), async () => {
    try { await deleteAccount(); useApp.getState().signOut(); router.replace('/welcome'); toast('Your account is deleted'); }
    catch (e) { toast((e as Error).message); }
  });
}






/**
 * Patron Profile, in the same layout as the artisan Profile: a small photo card (tap to edit),
 * then tiles that each open their section. The artisan Profile is ArtisanProfile.
 */
export function SettingsScreen() {
  const st0 = useApp();
  // Show the saved name from the server (it may have been set on another device).
  useEffect(() => {
    if (config.demoMode) return;
    loadMyProfile().then((p) => p && useApp.setState({ displayName: p.name, photoUrl: p.photo })).catch(() => null);
  }, []);
  const shareOn = st0.sharePlatforms.map((id) => platformById(id)?.name).filter(Boolean);

  return (
    <Screen>
      <Header back={false} title="Profile" />
      <Body>
        <Card row onPress={config.demoMode ? () => toast('Edit profile: available at launch') : () => openSheet(<ProfileSheet />)}>
          {/* Sample photos belong to the demo; real people get their initials until photo upload arrives. */}
          <MyAvatar size="lg" camera={!config.demoMode} />
          <Col gap="xxs" style={st.grow}>
            <T v="headline">{st0.displayName || 'Add your name'}</T>
            <T v="subhead" tone="mute">Patron</T>
            <T v="footnote" tone="red">Edit profile</T>
          </Col>
          <Icon name="right" size={size.iconSm} color={colors.mute} />
        </Card>
        <Grid>
          <Half><MenuTile compact icon="share" title="Sharing platforms" sub={shareOn.length ? shareOn.join(', ') : 'Pick your share buttons'} onPress={() => router.push('/me/social')} /></Half>
          <Half><MenuTile compact icon="sliders" title="Preferences" sub={`Currency ${st0.currency}`} onPress={() => router.push('/me/prefs')} /></Half>
          <Half><MenuTile compact icon="card" title="Addresses & payments" sub="How checkout works" onPress={() => router.push('/me/addresses')} /></Half>
          <Half><MenuTile compact icon="help" title="Help & account" sub="Privacy, log out" onPress={() => router.push('/me/account')} /></Half>
        </Grid>

        <Col gap="xs" style={st.center}>
          <Avatar src={IMG.icon} size="lg" />
          <T v="footnote" tone="mute">pahun.in · v{Constants.expoConfig?.version}{config.demoMode ? ' · demo' : ''}</T>
          {config.demoMode && <LinkText onPress={() => router.push('/styles')}>Design system</LinkText>}
        </Col>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  center: { alignItems: 'center' },
  lang: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.tint, borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: size.touch },
});
