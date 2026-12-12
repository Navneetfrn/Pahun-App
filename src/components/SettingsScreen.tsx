import { useEffect } from 'react';
import { Alert, Linking, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { INFO } from '@/data/copy';
import { MAP_CREDIT } from '@/data/indiaMap';
import { IMG } from '@/data/images';
import { LANGS, useT } from '@/i18n';
import { RATES, type Currency } from '@/lib/money';
import { deleteAccount, loadMyProfile, signOutRemote } from '@/services/auth';
import { config } from '@/services/config';
import { useApp, type ToggleKey } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { LangGrid } from './LangGrid';
import { closeSheet, openSheet, toast } from './overlay';
import { MyAvatar } from './MyAvatar';
import { ProfileSheet } from './ProfileSheet';
import { Avatar, Body, Card, Chip, Col, Header, Heading, List, ListRow, Pill, Row, Screen, Stat, T, Toggle } from './ui';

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
function openCredits() {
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

export function SettingsScreen() {
  const st0 = useApp();
  const t = useT();
  const pat = st0.role === 'patron';
  const open = st0.artisanOrders.filter((o) => o.stage < 2).length;
  // Show the saved name from the server (it may have been set on another device).
  useEffect(() => {
    if (config.demoMode) return;
    loadMyProfile().then((p) => p && useApp.setState({ displayName: p.name, photoUrl: p.photo })).catch(() => null);
  }, []);
  const soon = (l: string) => () => toast(`${l}: available at launch`);

  const tg = (k: ToggleKey, l: string, last?: boolean) => <ListRow title={l} last={last} right={<Toggle label={l} value={st0.toggles[k]} onChange={() => st0.toggle(k)} />} />;
  const soc = (k: ToggleKey, i: IconName, l: string, last?: boolean) => <ListRow icon={i} title={l} last={last} right={<Toggle label={l} value={st0.toggles[k]} onChange={() => st0.toggle(k)} />} />;

  const logout = async () => {
    await signOutRemote();
    st0.signOut();
    router.replace('/welcome');
  };
  // Both stores require that users can delete their account from inside the app.
  const confirmDelete = () =>
    Alert.alert('Delete your account?', 'Your profile and saved details are removed. Open orders finish first.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await deleteAccount(); st0.signOut(); router.replace('/welcome'); toast('Your account is deleted'); }
        catch (e) { toast((e as Error).message); }
      } },
    ]);
  const switchView = () => {
    st0.switchRole();
    const role = useApp.getState().role;
    router.replace(role === 'patron' ? '/explore' : '/followers');
    toast(`Now viewing as ${role}`);
  };

  return (
    <Screen>
      <Header back={false} title={pat ? 'Profile' : t('profile')} right={pat ? undefined : <LangChip />} />
      <Body>
        <Card row onPress={config.demoMode ? soon('Edit profile') : () => openSheet(<ProfileSheet />)}>
          {/* Sample photos belong to the demo; real people get their initials until photo upload arrives. */}
          <MyAvatar size="lg" camera={!config.demoMode} />
          <Col gap="xxs" style={st.grow}>
            <T v="headline">{st0.displayName || 'Add your name'}</T>
            <T v="subhead" tone="mute">{pat ? 'Patron' : 'Artisan'}{config.demoMode ? '' : ' · Edit profile'}</T>
          </Col>
          <Icon name="right" size={size.iconSm} color={colors.mute} />
        </Card>

        {/* Artisans: sales sit here, not on the first screen. */}
        {!pat && (
          <>
            <Heading text={t('sales')} info={INFO.escrow} />
            <Row gap="sm">
              <Stat icon="box" value="14" label="Sold this month" onPress={() => router.push('/sales')} />
              <Stat icon="wallet" value="₹1.2L" label="Paid out" onPress={() => router.push('/payouts')} />
            </Row>
            <List>
              <ListRow icon="box" title={t('orders')} right={open ? <Pill text={`${open} to ship`} /> : undefined} chevron onPress={() => router.push('/sales')} />
              <ListRow icon="bank" title={t('payouts')} chevron last onPress={() => router.push('/payouts')} />
            </List>
          </>
        )}

        <Heading text="Social accounts" info={INFO.share} />
        <List>
          {soc('ig', 'insta', 'Instagram')}
          {soc('wa', 'wa', 'WhatsApp')}
          {soc('x', 'xl', 'X')}
          {soc('fb', 'fb', 'Facebook', true)}
        </List>

        <Heading text="Preferences" />
        <List>
          {tg('notif', 'Notifications')}
          {!pat && <ListRow icon="globe" title={t('lang')} right={<Pill text={LANGS[st0.artisanLang].n} />} chevron onPress={openLanguagePicker} />}
          {pat && <ListRow icon="wallet" title="Second currency" right={<Pill text={st0.currency} />} chevron onPress={() => openSheet(<CurrencySheet />)} />}
          {pat ? (
            <>
              {tg('wall', 'Show me on patron walls')}
              {tg('fsee', 'Friends see who I follow', true)}
            </>
          ) : (
            <ListRow icon="wand" title="Auto-clean photos" last right={<Toggle label="Auto-clean photos" value={st0.toggles.clean} onChange={() => st0.toggle('clean')} />} />
          )}
        </List>

        <Heading text={pat ? 'Addresses & payments' : 'Pickup & verification'} />
        <List>
          {pat ? (
            <>
              <ListRow icon="home" title="Saved addresses" chevron onPress={soon('Saved addresses')} />
              <ListRow icon="card" title="Saved payments" chevron last onPress={soon('Saved payments')} />
            </>
          ) : (
            <>
              <ListRow icon="truck" title="Pickup address" chevron onPress={soon('Pickup address')} />
              <ListRow icon="shield" title="Verification" chevron last onPress={soon('Verification')} />
            </>
          )}
        </List>

        <Heading text="Support" />
        <List>
          {/* Demo only: a real account is a patron or an artisan, as set on the server. */}
          {config.demoMode && <ListRow icon="users" title={pat ? 'Switch to artisan view' : 'Switch to patron view'} chevron onPress={switchView} />}
          <ListRow icon="help" title="Help" chevron onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
          <ListRow icon="file" title="Terms" chevron onPress={() => Linking.openURL(config.termsUrl)} />
          <ListRow icon="shield" title="Privacy" chevron onPress={() => Linking.openURL(config.privacyUrl)} />
          {pat && <ListRow icon="file" title="Credits" chevron onPress={openCredits} />}
          <ListRow icon="x" title="Delete account" chevron onPress={confirmDelete} />
          <ListRow icon="logout" iconColor={colors.red} title="Log out" last onPress={logout} />
        </List>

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
