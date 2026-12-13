import { useEffect } from 'react';
import { Alert, Linking, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { INFO } from '@/data/copy';
import { MAP_CREDIT } from '@/data/indiaMap';
import { IMG } from '@/data/images';
import { LANGS } from '@/i18n';
import { RATES, type Currency } from '@/lib/money';
import { deleteAccount, loadMyProfile, signOutRemote } from '@/services/auth';
import { config } from '@/services/config';
import { useApp, type ToggleKey } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { LangGrid } from './LangGrid';
import { closeSheet, openSheet, toast } from './overlay';
import { MenuTile } from './MenuTile';
import { MyAvatar } from './MyAvatar';
import { ProfileSheet } from './ProfileSheet';
import { Avatar, Body, Button, Card, Chip, Col, Grid, Half, Header, Heading, List, ListRow, Pill, Row, Screen, Stat, T, Toggle } from './ui';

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
      <T v="callout">Famous craft masters: profiles are public information from Wikipedia. Photos are from Wikimedia Commons (CC BY, CC BY-SA or GODL-India for Government of India photos), cropped, with the author and licence shown on each profile.</T>
    </>,
  );
}

export const openLanguagePicker = () => openSheet(<LanguageSheet />);

export function LangChip() {
  const lang = useApp((s) => s.artisanLang);
  return (
    <Pressable onPress={openLanguagePicker} accessibilityRole="button" accessibilityLabel="App language" style={st.lang}>
      <Icon name="globe" size={size.iconSm} color={colors.red} />
      <T v="caption" tone="red">{LANGS[lang].n}</T>
    </Pressable>
  );
}

function CurrencySheet() {
  const cur = useApp((s) => s.currency);
  const setCurrency = useApp((s) => s.setCurrency);
  return (
    <>
      <Heading text="Second currency" info={INFO.paidInRupees} />
      <Row wrap gap="sm">
        {(Object.keys(RATES) as Currency[]).map((k) => <Chip key={k} text={k} on={k === cur} onPress={() => { setCurrency(k); closeSheet(); }} />)}
      </Row>
    </>
  );
}

export async function signOutAndLeave() {
  await signOutRemote();
  useApp.getState().signOut();
  router.replace('/welcome');
}
/** Both stores require that users can delete their account from inside the app. */
export function confirmDeleteAccount() {
  Alert.alert('Delete your account?', 'Your profile and saved details are removed. Open orders finish first.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      try { await deleteAccount(); useApp.getState().signOut(); router.replace('/welcome'); toast('Your account is deleted'); }
      catch (e) { toast((e as Error).message); }
    } },
  ]);
}
/** Demo only: flip between the patron and artisan apps. */
export function switchDemoView() {
  useApp.getState().switchRole();
  const role = useApp.getState().role;
  router.replace(role === 'patron' ? '/explore' : '/followers');
  toast(`Now viewing as ${role}`);
}

/** Patron Profile (settings). The artisan Profile is ArtisanProfile. */
type Social = { key: ToggleKey; icon: IconName; name: string; posts: number; reach: number };
/** Sample numbers belong to the demo. A real account starts at zero until sharing is tracked. */
export const SOCIALS: Social[] = [
  { key: 'ig', icon: 'insta', name: 'Instagram', posts: 18, reach: 6400 },
  { key: 'wa', icon: 'wa', name: 'WhatsApp', posts: 42, reach: 2100 },
  { key: 'x', icon: 'xl', name: 'X', posts: 6, reach: 900 },
  { key: 'fb', icon: 'fb', name: 'Facebook', posts: 0, reach: 0 },
];
const MORE: [IconName, string][] = [['play', 'YouTube'], ['pint', 'Pinterest']];
const num = (n: number) => n.toLocaleString('en-IN');

/** Linked social accounts with posts shared and people reached. Used on both Profiles. */
export function SocialSheet({ title }: { title: string }) {
  const toggles = useApp((s) => s.toggles);
  const toggle = useApp((s) => s.toggle);
  const demo = config.demoMode;
  const on = SOCIALS.filter((s) => toggles[s.key]);
  const posts = demo ? on.reduce((n, s) => n + s.posts, 0) : 0;
  const reach = demo ? on.reduce((n, s) => n + s.reach, 0) : 0;
  return (
    <>
      <Heading text={title} info={INFO.share} />
      <Row gap="sm">
        <Stat value={num(posts)} label="Posts shared" />
        <Stat value={num(reach)} label="People reached" />
      </Row>
      <List>
        {SOCIALS.map((s, i) => (
          <ListRow key={s.key} icon={s.icon} title={s.name} last={i === SOCIALS.length - 1}
            sub={!toggles[s.key] ? 'Not linked' : demo ? `${s.posts} posts · ${num(s.reach)} reached` : 'Linked · no posts yet'}
            right={<Toggle label={s.name} value={toggles[s.key]} onChange={() => toggle(s.key)} />} />
        ))}
      </List>
      <Heading text="Add more" v="headline" />
      <List>
        {MORE.map(([icon, name], i) => (
          <ListRow key={name} icon={icon} title={name} last={i === MORE.length - 1} right={<Button small kind="outline" icon="plus" title="Add" onPress={() => toast(`${name}: available at launch`)} />} />
        ))}
      </List>
      {demo && <Card tone="panel"><T v="footnote" tone="mute">Sample numbers until launch</T></Card>}
    </>
  );
}


function PatronPrefsSheet() {
  const st0 = useApp();
  const tg = (k: ToggleKey, l: string, icon: IconName, last?: boolean) => <ListRow icon={icon} title={l} last={last} right={<Toggle label={l} value={st0.toggles[k]} onChange={() => st0.toggle(k)} />} />;
  return (
    <>
      <Heading text="Preferences" />
      <List>
        {tg('notif', 'Notifications', 'bell')}
        <ListRow icon="wallet" title="Second currency" right={<Pill text={st0.currency} />} chevron onPress={() => openSheet(<CurrencySheet />)} />
        {tg('wall', 'Show me on patron walls', 'eye')}
        {tg('fsee', 'Friends see who I follow', 'users', true)}
      </List>
    </>
  );
}

function AddressesSheet() {
  const soon = (l: string) => () => toast(`${l}: available at launch`);
  return (
    <>
      <Heading text="Addresses & payments" />
      <List>
        <ListRow icon="home" title="Saved addresses" chevron onPress={soon('Saved addresses')} />
        <ListRow icon="card" title="Saved payments" chevron last onPress={soon('Saved payments')} />
      </List>
    </>
  );
}

function PatronAccountSheet() {
  return (
    <>
      <Heading text="Help & account" />
      <List>
        {/* Demo only: a real account is a patron or an artisan, as set on the server. */}
        {config.demoMode && <ListRow icon="users" title="Switch to artisan view" chevron onPress={switchDemoView} />}
        <ListRow icon="help" title="Help" chevron onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
        <ListRow icon="file" title="Terms" chevron onPress={() => Linking.openURL(config.termsUrl)} />
        <ListRow icon="shield" title="Privacy" chevron onPress={() => Linking.openURL(config.privacyUrl)} />
        <ListRow icon="file" title="Credits" chevron onPress={openCredits} />
        <ListRow icon="x" title="Delete account" chevron onPress={confirmDeleteAccount} />
        <ListRow icon="logout" iconColor={colors.red} title="Log out" last onPress={signOutAndLeave} />
      </List>
    </>
  );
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
  const linked = SOCIALS.filter((s) => st0.toggles[s.key]).length;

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
          <Half><MenuTile icon="share" title="Social accounts" sub={`${linked} linked · reach`} onPress={() => openSheet(<SocialSheet title="Social accounts" />)} /></Half>
          <Half><MenuTile icon="sliders" title="Preferences" sub={`Currency ${st0.currency}`} onPress={() => openSheet(<PatronPrefsSheet />)} /></Half>
          <Half><MenuTile icon="card" title="Addresses & payments" sub="Saved for checkout" onPress={() => openSheet(<AddressesSheet />)} /></Half>
          <Half><MenuTile icon="help" title="Help & account" sub="Privacy, log out" onPress={() => openSheet(<PatronAccountSheet />)} /></Half>
        </Grid>

        <Col gap="xs" style={st.center}>
          <Avatar src={IMG.icon} size="lg" />
          <T v="footnote" tone="mute">pahun.in · v{Constants.expoConfig?.version}{config.demoMode ? ' · demo' : ''}</T>
        </Col>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  center: { alignItems: 'center' },
  lang: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.tint, borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: size.buttonSmall - space.sm },
});
