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
import { useApp, type ToggleKey } from '@/store/app';
import { colors, size } from '@/theme';
import { Icon, type IconName } from './Icon';
import { MenuTile } from './MenuTile';
import { MyAvatar } from './MyAvatar';
import { openSheet, toast } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { confirmDeleteAccount, LangChip, openLanguagePicker, signOutAndLeave, switchDemoView } from './SettingsScreen';
import { Body, Button, Card, Col, Grid, Half, Header, Heading, List, ListRow, Pill, Row, Screen, Stat, T, Toggle } from './ui';

const soon = (l: string) => () => toast(`${l}: available at launch`);

type Social = { key: ToggleKey; icon: IconName; name: string; posts: number; reach: number };
/** Sample numbers belong to the demo. A real account starts at zero until sharing is tracked. */
const SOCIALS: Social[] = [
  { key: 'ig', icon: 'insta', name: 'Instagram', posts: 18, reach: 6400 },
  { key: 'wa', icon: 'wa', name: 'WhatsApp', posts: 42, reach: 2100 },
  { key: 'x', icon: 'xl', name: 'X', posts: 6, reach: 900 },
  { key: 'fb', icon: 'fb', name: 'Facebook', posts: 0, reach: 0 },
];
const MORE: [IconName, string][] = [['play', 'YouTube'], ['pint', 'Pinterest']];
const num = (n: number) => n.toLocaleString('en-IN');

function SocialSheet() {
  const t = useT();
  const toggles = useApp((s) => s.toggles);
  const toggle = useApp((s) => s.toggle);
  const demo = config.demoMode;
  const on = SOCIALS.filter((s) => toggles[s.key]);
  const posts = demo ? on.reduce((n, s) => n + s.posts, 0) : 0;
  const reach = demo ? on.reduce((n, s) => n + s.reach, 0) : 0;
  return (
    <>
      <Heading text={t('social')} info={INFO.share} />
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
          <ListRow key={name} icon={icon} title={name} last={i === MORE.length - 1} right={<Button small kind="outline" icon="plus" title="Add" onPress={soon(name)} />} />
        ))}
      </List>
      {demo && <Card tone="panel"><T v="footnote" tone="mute">Sample numbers until launch</T></Card>}
    </>
  );
}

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
          <Half><MenuTile icon="share" title={t('social')} sub={`${linked} linked · reach`} onPress={() => openSheet(<SocialSheet />)} /></Half>
          <Half><MenuTile icon="sliders" title={t('prefs')} sub={LANGS[lang].n} onPress={() => openSheet(<PrefsSheet />)} /></Half>
          <Half><MenuTile icon="truck" title={t('pickup')} sub="Address, checks" onPress={() => openSheet(<PickupSheet />)} /></Half>
          <Half><MenuTile icon="help" title={t('account')} sub="Privacy, log out" onPress={() => openSheet(<AccountSheet />)} /></Half>
        </Grid>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
