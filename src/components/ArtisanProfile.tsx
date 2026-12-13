/**
 * The artisan Profile tab, kept settings-style: a small card with their photo, name and craft
 * (tap to edit), then a grid of tiles. Each tile opens its section: sales, payouts, social
 * accounts (with posts shared and reach), preferences, pickup and verification, help and account.
 * Their public face (cover, work, followers) lives in My Network, so it is not repeated here.
 */
import { useEffect, useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ARTISANS } from '@/data/sample';
import { INFO } from '@/data/copy';
import { LANGS, useT } from '@/i18n';
import { loadMyProfile } from '@/services/auth';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';
import { Icon } from './Icon';
import { MenuTile } from './MenuTile';
import { MyAvatar } from './MyAvatar';
import { openSheet, toast } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { confirmDeleteAccount, LangChip, openLanguagePicker, signOutAndLeave, SOCIALS, SocialSheet, switchDemoView } from './SettingsScreen';
import { Body, Card, Col, Grid, Half, Header, Heading, List, ListRow, Pill, Screen, T, Toggle } from './ui';

const soon = (l: string) => () => toast(`${l}: available at launch`);

function PrefsSheet() {
  const t = useT();
  const toggles = useApp((s) => s.toggles);
  const toggle = useApp((s) => s.toggle);
  const lang = useApp((s) => s.artisanLang);
  return (
    <>
      <Heading text={t('prefs')} />
      <List>
        <ListRow icon="bell" title="Notifications" right={<Toggle label="Notifications" value={toggles.notif} onChange={() => toggle('notif')} />} />
        <ListRow icon="globe" title={t('lang')} right={<Pill text={LANGS[lang].n} />} chevron onPress={openLanguagePicker} />
        <ListRow icon="wand" title="Auto-clean photos" last right={<Toggle label="Auto-clean photos" value={toggles.clean} onChange={() => toggle('clean')} />} />
      </List>
    </>
  );
}

function PickupSheet() {
  const t = useT();
  return (
    <>
      <Heading text={t('pickup')} info={INFO.shipping} />
      <List>
        <ListRow icon="truck" title="Pickup address" chevron onPress={soon('Pickup address')} />
        <ListRow icon="shield" title="Verification" sub={config.demoMode ? 'Verified' : 'Visit pending'} chevron last onPress={soon('Verification')} />
      </List>
    </>
  );
}

function AccountSheet() {
  const t = useT();
  return (
    <>
      <Heading text={t('account')} />
      <List>
        {config.demoMode && <ListRow icon="users" title="Switch to patron view" chevron onPress={switchDemoView} />}
        <ListRow icon="help" title="Help" chevron onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
        <ListRow icon="file" title="Terms" chevron onPress={() => Linking.openURL(config.termsUrl)} />
        <ListRow icon="shield" title="Privacy" chevron onPress={() => Linking.openURL(config.privacyUrl)} />
        <ListRow icon="x" title="Delete account" chevron onPress={confirmDeleteAccount} />
        <ListRow icon="logout" iconColor={colors.red} title="Log out" last onPress={signOutAndLeave} />
      </List>
    </>
  );
}

export function ArtisanProfile() {
  const t = useT();
  const demo = config.demoMode;
  const me = ARTISANS.ananya;
  const name = useApp((s) => s.displayName) || (demo ? me.name : '');
  const orders = useApp((s) => s.artisanOrders);
  const toggles = useApp((s) => s.toggles);
  const lang = useApp((s) => s.artisanLang);
  const [place, setPlace] = useState(demo ? me.village : '');
  useEffect(() => {
    if (demo) return;
    loadMyProfile()
      .then((p) => {
        if (!p) return;
        useApp.setState({ displayName: p.name, photoUrl: p.photo });
        setPlace([p.city, p.state].filter(Boolean).join(', '));
      })
      .catch(() => null);
  }, [demo]);
  const toShip = orders.filter((o) => o.stage < 2).length;
  const linked = SOCIALS.filter((s) => toggles[s.key]).length;
  const sub = [demo ? me.role : 'Artisan', place].filter(Boolean).join(' · ');

  return (
    <Screen>
      <Header back={false} title={t('profile')} right={<LangChip />} />
      <Body>
        <Card row onPress={demo ? soon('Edit profile') : () => openSheet(<ProfileSheet />)}>
          <MyAvatar size="lg" camera={!demo} />
          <Col gap="xxs" style={st.grow}>
            <T v="headline">{name || 'Add your name'}</T>
            <T v="subhead" tone="mute" numberOfLines={2}>{sub}</T>
            <T v="footnote" tone="red">{t('editProfile')}</T>
          </Col>
          <Icon name="right" size={size.iconSm} color={colors.mute} />
        </Card>
        <Grid>
          <Half><MenuTile icon="trend" title={t('sales')} sub={`${t('orders')} · ${orders.length}`} badge={toShip ? `${toShip} to ship` : undefined} onPress={() => router.push('/sales')} /></Half>
          <Half><MenuTile icon="bank" title={t('payouts')} sub="Bank and money" onPress={() => router.push('/payouts')} /></Half>
          <Half><MenuTile icon="share" title={t('social')} sub={`${linked} linked · reach`} onPress={() => openSheet(<SocialSheet title={t('social')} />)} /></Half>
          <Half><MenuTile icon="sliders" title={t('prefs')} sub={LANGS[lang].n} onPress={() => openSheet(<PrefsSheet />)} /></Half>
          <Half><MenuTile icon="truck" title={t('pickup')} sub="Address, checks" onPress={() => openSheet(<PickupSheet />)} /></Half>
          <Half><MenuTile icon="help" title={t('account')} sub="Privacy, log out" onPress={() => openSheet(<AccountSheet />)} /></Half>
        </Grid>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
