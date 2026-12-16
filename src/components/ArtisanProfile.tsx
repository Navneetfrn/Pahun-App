/**
 * The artisan Profile tab, kept settings-style: a small card with their photo, name and craft
 * (tap to edit), then a grid of tiles. Each tile opens its section: sales, payouts, social
 * accounts (with posts shared and reach), preferences, pickup and verification, help and account.
 * Their public face (cover, work, followers) lives in My Network, so it is not repeated here.
 */
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { DEMO_ME, type Artisan } from '@/data/sample';
import { LANGS, useT } from '@/i18n';
import { loadMyProfile } from '@/services/auth';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { MenuTile } from './MenuTile';
import { StickerScan } from './StickerScan';
import { MyAvatar } from './MyAvatar';
import { openSheet, toast } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { LangChip } from './SettingsScreen';
import { SOCIALS } from './Sections';
import { Body, Card, Col, Grid, Half, Header, Row, Screen, T } from './ui';

const soon = (l: string) => () => toast(`${l}: available at launch`);




export function ArtisanProfile() {
  const t = useT();
  const demo = config.demoMode;
  const me = DEMO_ME as Artisan; // read only when demo is true
  const name = useApp((s) => s.displayName) || (demo ? me.name : '');
  const orders = useApp((s) => s.artisanOrders);
  const toggles = useApp((s) => s.toggles);
  const lang = useApp((s) => s.artisanLang);
  const photo = useApp((s) => s.photoUrl);
  const updates = useApp((s) => s.sentUpdates.length);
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
  // Zeigarnik + goal-gradient: how much of their page is set up, and the one next step.
  const edit = demo ? soon('Edit profile') : () => openSheet(<ProfileSheet />);
  const steps = [
    { ok: !!name, key: 'pgNextName' as const, go: edit },
    { ok: demo || !!photo, key: 'pgNextPhoto' as const, go: edit },
    { ok: !!place, key: 'pgNextPlace' as const, go: edit },
    { ok: linked === SOCIALS.length, key: 'pgNextSocial' as const, go: () => router.push('/me/social') },
    { ok: updates > 0, key: 'pgNextUpdate' as const, go: () => router.push('/followers') },
  ];
  const done = steps.filter((s) => s.ok).length;
  const next = steps.find((s) => !s.ok);

  return (
    <Screen>
      <Header back={false} title={t('profile')} right={<LangChip />} />
      <Body>
        <Card row onPress={edit}>
          <MyAvatar size="lg" camera={!demo} />
          <Col gap="xxs" style={st.grow}>
            <T v="headline">{name || 'Add your name'}</T>
            <T v="subhead" tone="mute" numberOfLines={2}>{sub}</T>
            <T v="footnote" tone="red">{t('editProfile')}</T>
          </Col>
          <Icon name="right" size={size.iconSm} color={colors.mute} />
        </Card>
        {next && (
          <Card tone="tint" onPress={next.go}>
            <Row>
              <T v="headline" style={st.grow}>{t('pageDone').replace('{n}', String(done)).replace('{of}', String(steps.length))}</T>
              <T v="subhead" tone="red">{t('finish')}</T>
            </Row>
            <View style={st.track}><View style={[st.fill, { width: `${(done / steps.length) * 100}%` }]} /></View>
            <T v="subhead" tone="mute">{t(next.key)}</T>
          </Card>
        )}
        <Grid>
          <Half><MenuTile compact icon="trend" title={t('sales')} sub={`${t('orders')} · ${orders.length}`} badge={toShip ? `${toShip} to ship` : undefined} onPress={() => router.push('/sales')} /></Half>
          <Half><MenuTile compact icon="bank" title={t('payouts')} sub="Bank and money" onPress={() => router.push('/payouts')} /></Half>
          <Half><MenuTile compact icon="share" title={t('social')} sub={`${linked} linked · reach`} onPress={() => router.push('/me/social')} /></Half>
          <Half><MenuTile compact icon="sliders" title={t('prefs')} sub={LANGS[lang].n} onPress={() => router.push('/me/prefs')} /></Half>
          <Half><MenuTile compact icon="truck" title={t('pickup')} sub="Address, checks" onPress={() => router.push('/me/pickup')} /></Half>
          <Half><MenuTile compact icon="help" title={t('account')} sub="Privacy, log out" onPress={() => router.push('/me/account')} /></Half>
          <Half><MenuTile compact icon="link" title={t('stkMine')} sub={t('stkSub')} onPress={() => openSheet(<StickerScan />)} /></Half>
        </Grid>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  track: { height: space.xs, borderRadius: radius.pill, backgroundColor: colors.bg, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.red },
});
