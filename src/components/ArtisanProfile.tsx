/**
 * Top of the artisan Profile tab, kept settings-style: a small card with their photo, name and
 * craft (tap to edit), then sales, orders and payouts. Their public face (cover, work, followers)
 * lives in My Network, so it is not repeated here. Settings follow below.
 */
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ARTISANS } from '@/data/sample';
import { INFO } from '@/data/copy';
import { useT } from '@/i18n';
import { loadMyProfile } from '@/services/auth';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';
import { Icon } from './Icon';
import { MyAvatar } from './MyAvatar';
import { openSheet, toast } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { Card, Col, Heading, List, ListRow, Pill, T } from './ui';

export function ArtisanProfile() {
  const t = useT();
  const demo = config.demoMode;
  const me = ARTISANS.ananya;
  const name = useApp((s) => s.displayName) || (demo ? me.name : '');
  const orders = useApp((s) => s.artisanOrders);
  const [place, setPlace] = useState(demo ? me.village : '');
  useEffect(() => {
    if (demo) return;
    loadMyProfile().then((p) => p && setPlace([p.city, p.state].filter(Boolean).join(', '))).catch(() => null);
  }, [demo]);
  const toShip = orders.filter((o) => o.stage < 2).length;
  const sub = [demo ? me.role : 'Artisan', place].filter(Boolean).join(' · ');

  return (
    <>
      <Card row onPress={demo ? () => toast('Edit profile: available at launch') : () => openSheet(<ProfileSheet />)}>
        <MyAvatar size="lg" camera={!demo} />
        <Col gap="xxs" style={st.grow}>
          <T v="headline">{name || 'Add your name'}</T>
          <T v="subhead" tone="mute" numberOfLines={2}>{sub}</T>
          <T v="footnote" tone="red">{t('editProfile')}</T>
        </Col>
        <Icon name="right" size={size.iconSm} color={colors.mute} />
      </Card>

      <Heading text={t('sales')} info={INFO.escrow} />
      <List>
        <ListRow icon="trend" title={`${t('sales')} & ${t('orders')}`} right={toShip ? <Pill text={`${toShip} to ship`} /> : undefined} chevron onPress={() => router.push('/sales')} />
        <ListRow icon="bank" title={t('payouts')} chevron last onPress={() => router.push('/payouts')} />
      </List>
    </>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
