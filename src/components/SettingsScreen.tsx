import { Alert, Linking, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { LANGS, useT } from '@/i18n';
import { IMG } from '@/data/images';
import { RATES, type Currency } from '@/lib/money';
import { deleteAccount, signOutRemote } from '@/services/auth';
import { config } from '@/services/config';
import { useApp, type ToggleKey } from '@/store/app';
import { colors } from '@/theme';
import { Icon, type IconName } from './Icon';
import { LangGrid } from './LangGrid';
import { closeSheet, openSheet, toast } from './overlay';
import { Avatar, Body, Card, Chip, Header, List, ListRow, Pill, Row, Screen, T, Toggle } from './ui';

export function openLanguagePicker() {
  const Picker = () => {
    const lang = useApp((s) => s.artisanLang);
    const setLang = useApp((s) => s.setLang);
    return (
      <View>
        <T v="h3" style={{ marginTop: 4 }}>App language</T>
        <T v="sm" mute style={{ marginBottom: 10 }}>Choose the language for your Pahun screens. Patron messages are translated into it for you.</T>
        <LangGrid value={lang} onPick={(c) => { setLang(c); closeSheet(); toast(`${LANGS[c].n} · ${LANGS[c].e}`); }} />
        <T v="xs" mute style={{ marginTop: 10 }}>Draft translations; each needs a native speaker's review.</T>
      </View>
    );
  };
  openSheet(<Picker />);
}

export function LangChip() {
  const lang = useApp((s) => s.artisanLang);
  return (
    <Pressable onPress={openLanguagePicker} accessibilityLabel="App language" style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.tint, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 }}>
      <Icon name="globe" size={14} color={colors.red} />
      <T v="xs" red bold>{LANGS[lang].n}</T>
    </Pressable>
  );
}

function openCurrency() {
  const C = () => {
    const cur = useApp((s) => s.currency);
    const setCurrency = useApp((s) => s.setCurrency);
    return (
      <View>
        <T v="h3" style={{ marginTop: 4 }}>Second currency for prices</T>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          {(Object.keys(RATES) as Currency[]).map((k) => <Chip key={k} text={k} on={k === cur} onPress={() => { setCurrency(k); closeSheet(); toast(`Prices now show ${k} and ₹`); }} />)}
        </Row>
        <T v="xs" mute style={{ marginTop: 10 }}>Artisans are always paid in ₹. Rates update daily.</T>
      </View>
    );
  };
  openSheet(<C />);
}

export function SettingsScreen() {
  const st = useApp();
  const t = useT();
  const pat = st.role === 'patron';
  const soon = (l: string) => () => toast(`${l} connects to your account once the backend is live`);

  const tg = (k: ToggleKey, l: string, sub?: string, last?: boolean) => (
    <ListRow title={l} sub={sub} last={last} right={<Toggle label={l} value={st.toggles[k]} onChange={() => st.toggle(k)} />} />
  );
  const soc = (k: ToggleKey, i: IconName, l: string) => (
    <ListRow icon={i} title={l} right={<Row gap={8}><T v="xs" red={!st.toggles[k]} mute={st.toggles[k]}>{st.toggles[k] ? 'Connected' : 'Link account'}</T><Toggle label={l} value={st.toggles[k]} onChange={() => st.toggle(k)} /></Row>} />
  );

  const logout = async () => {
    await signOutRemote();
    st.signOut();
    router.replace('/welcome');
  };
  // Required by the App Store and Play: users can delete their account from inside the app.
  const confirmDelete = () =>
    Alert.alert('Delete your account?', 'Your profile, follows and saved details are removed. Open orders are completed first and records we must keep by law are retained.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await deleteAccount(); st.signOut(); router.replace('/welcome'); toast('Your account is scheduled for deletion'); }
        catch (e) { toast((e as Error).message); }
      } },
    ]);
  const switchView = () => {
    st.switchRole();
    const role = useApp.getState().role;
    router.replace(role === 'patron' ? '/explore' : '/dash');
    toast('Now viewing as ' + (role === 'patron' ? 'patron' : 'artisan'));
  };

  return (
    <Screen>
      <Header back={false} title={pat ? 'Settings' : t('settings')} right={pat ? undefined : <LangChip />} />
      <Body>
        <Card onPress={soon('Edit profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar src={IMG[pat ? 'maya' : 'ananya_av']} size={56} />
          <View style={{ flex: 1 }}>
            <T bold style={{ fontSize: 16 }}>{st.displayName}</T>
            <T v="xs" mute>{pat ? 'Patron · Heritage guardian' : 'Artisan · Verification visit pending'}</T>
            <T v="xs" red>Edit profile</T>
          </View>
          <Icon name="right" size={16} color={colors.mute} />
        </Card>

        <T v="h3">Connect social accounts (for amplification)</T>
        <List>
          {soc('ig', 'insta', 'Instagram')}
          {soc('wa', 'wa', 'WhatsApp Business')}
          {soc('x', 'xl', 'X / Twitter')}
          {soc('fb', 'fb', 'Facebook & Pinterest')}
        </List>

        <T v="h3">Preferences</T>
        <List>
          {tg('notif', 'Notifications', 'Push, SMS, order updates, live mela alerts')}
          {!pat && <ListRow icon="globe" title={t('lang')} sub="16 Indian languages · captions and messages follow this" right={<Pill text={LANGS[st.artisanLang].n} />} chevron onPress={openLanguagePicker} />}
          {pat && <ListRow icon="wallet" title="Second currency for prices" sub="Artisans are always paid in ₹" right={<Pill text={st.currency} />} chevron onPress={openCurrency} />}
          {tg('impact', pat ? 'Artisan impact notifications' : 'Patron share notifications', 'Weekly summary', !pat ? false : false)}
          {pat ? (
            <>
              {tg('wall', 'Show me on patron walls', 'Artisans can thank you publicly')}
              {tg('fsee', 'Friends see who I follow', undefined, true)}
            </>
          ) : (
            tg('clean', 'Auto-clean photos', 'Background removal and colour correction', true)
          )}
        </List>

        <T v="h3">{pat ? 'Addresses & payments' : 'Payouts & pickup'}</T>
        <List>
          {pat ? (
            <>
              <ListRow icon="home" title="Saved addresses" sub="Add a delivery address" chevron onPress={soon('Saved addresses')} />
              <ListRow icon="card" title="Saved payments" sub="Managed securely by Razorpay" chevron last onPress={soon('Saved payments')} />
            </>
          ) : (
            <>
              <ListRow icon="bank" title="Payout account" sub="Bank account for Razorpay Route payouts · paid in ₹" chevron onPress={soon('Payout account')} />
              <ListRow icon="truck" title="Pickup address" sub="Where the courier collects your parcels" chevron onPress={soon('Pickup address')} />
              <ListRow icon="shield" title="Verification status" sub="Visit pending · GI-tag craft" chevron last onPress={soon('Verification')} />
            </>
          )}
        </List>

        <T v="h3">Support & legal</T>
        <List>
          <ListRow icon="users" title={pat ? 'Switch to artisan view' : 'Switch to patron view'} chevron onPress={switchView} />
          <ListRow icon="help" title="Help centre" sub={config.supportEmail} chevron onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
          <ListRow icon="file" title="Terms of service" chevron onPress={() => Linking.openURL(config.termsUrl)} />
          <ListRow icon="shield" title="Privacy policy" chevron onPress={() => Linking.openURL(config.privacyUrl)} />
          <ListRow icon="x" title="Delete my account" sub="Removes your profile and data" chevron onPress={confirmDelete} />
          <Pressable onPress={logout} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
            <Icon name="logout" color={colors.red} />
            <T v="sm" bold red>Log out</T>
          </Pressable>
        </List>

        <View style={{ alignItems: 'center', marginTop: 18 }}>
          <Image source={IMG.icon} style={{ width: 56, height: 56, borderRadius: 13 }} accessibilityLabel="Pahun app icon" />
          <T v="xs" mute style={{ marginTop: 6 }}>pahun.in · version {Constants.expoConfig?.version}{config.demoMode ? ' · demo data' : ''}</T>
        </View>
      </Body>
    </Screen>
  );
}
