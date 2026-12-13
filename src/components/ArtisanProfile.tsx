/**
 * The artisan's own profile, at the top of the artisan Profile tab: who they are and their craft,
 * their work, their sales, and their thank-yous and patron messages. Settings follow below it.
 *
 * The demo shows the sample artisan (Ananya). A real account shows its own name, photo, village
 * and state, and only its own work and orders.
 */
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { INFO } from '@/data/copy';
import { useT } from '@/i18n';
import { inr } from '@/lib/money';
import { loadMyProfile } from '@/services/auth';
import { config } from '@/services/config';
import { useApp } from '@/store/app';
import { border, colors, imageHeight, radius, size, space } from '@/theme';
import { MyAvatar } from './MyAvatar';
import { openSheet } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { Avatar, Button, Card, Col, Grid, Half, Heading, List, ListRow, Photo, Pill, Row, Stat, T, Tile } from './ui';

export function ArtisanProfile() {
  const t = useT();
  const demo = config.demoMode;
  const me = ARTISANS.ananya;
  const name = useApp((s) => s.displayName) || (demo ? me.name : '');
  const orders = useApp((s) => s.artisanOrders);
  const inbox = useApp((s) => s.inbox);
  const thanks = useApp((s) => s.thanksSent);
  const [place, setPlace] = useState(demo ? me.village : '');
  useEffect(() => {
    if (demo) return;
    loadMyProfile().then((p) => p && setPlace([p.city, p.state].filter(Boolean).join(', '))).catch(() => null);
  }, [demo]);

  const work = demo ? Object.values(PRODUCTS).filter((p) => p.by === me.id) : [];
  const toShip = orders.filter((o) => o.stage < 2).length;
  const sold = orders.length;
  const earned = orders.reduce((n, o) => n + (PRODUCTS[o.product]?.inr ?? 0), 0);
  const fresh = inbox.filter((m) => m.status === 'new').length;
  const edit = () => openSheet(<ProfileSheet />);

  return (
    <>
      <View>
        {demo ? <Photo src={IMG[me.img]} h="cover" /> : <View style={st.cover} />}
        <Pressable accessibilityRole="button" accessibilityLabel={t('editProfile')} onPress={demo ? undefined : edit} style={st.avatar}>
          {demo ? <Avatar src={IMG[me.av]} size="xl" ring /> : <View style={st.ring}><MyAvatar size="xl" camera /></View>}
        </Pressable>
      </View>
      <Col gap="xxs" style={st.name}>
        <T v="title1">{name || 'Add your name'}</T>
        <T v="subhead" tone="mute">{demo ? `${me.role} · ${me.years} years` : 'Artisan'}</T>
        <T v="subhead" tone="mute">{place || 'Add your village and state'}</T>
        <Row gap="xs">{demo ? <Pill text="Verified" icon="badge" /> : <Pill text="Verification visit pending" kind="panel" icon="shield" />}</Row>
      </Col>
      <Row gap="sm">
        {!demo && <Button flex small kind="outline" icon="user" title={t('editProfile')} onPress={edit} />}
        {demo && <Button flex small kind="outline" icon="eye" title="Public page" onPress={() => router.push(`/artisan/${me.id}`)} />}
        <Button flex small icon="upload" title="Add new work" onPress={() => router.navigate('/upload')} />
      </Row>

      <Heading text={t('myWork')} />
      {work.length ? (
        <Grid>
          {work.map((p) => <Half key={p.id}><Tile src={IMG[p.img]} title={p.name} sub={inr(p.inr)} onPress={() => router.push(`/product/${p.id}`)} /></Half>)}
        </Grid>
      ) : (
        <Card tone="panel"><T v="footnote" tone="mute">Work you upload shows here once the Pahun team has checked it.</T></Card>
      )}

      <Heading text={t('sales')} info={INFO.escrow} />
      <Row gap="sm">
        <Stat icon="box" value={String(sold)} label="Sold" onPress={() => router.push('/sales')} />
        <Stat icon="wallet" value={inr(earned)} label="Earned" onPress={() => router.push('/payouts')} />
      </Row>
      <List>
        <ListRow icon="box" title={t('orders')} right={toShip ? <Pill text={`${toShip} to ship`} /> : undefined} chevron onPress={() => router.push('/sales')} />
        <ListRow icon="bank" title={t('payouts')} chevron last onPress={() => router.push('/payouts')} />
      </List>

      <Heading text={t('messages')} info={INFO.requests} />
      <List>
        <ListRow icon="msg" title="Messages from patrons" right={fresh ? <Pill text={`${fresh} new`} /> : undefined} chevron onPress={() => router.navigate('/followers')} />
        <ListRow icon="heart" title="Thank-you cards sent" right={<T v="headline">{String(thanks)}</T>} chevron last onPress={() => router.navigate('/followers')} />
      </List>
    </>
  );
}

const st = StyleSheet.create({
  cover: { height: imageHeight.cover, borderRadius: radius.lg, backgroundColor: colors.tint },
  ring: { borderRadius: size.avatarXl / 2 + border.ring, borderWidth: border.ring, borderColor: colors.bg, backgroundColor: colors.bg },
  avatar: { position: 'absolute', left: space.lg, bottom: -size.avatarXl / 2 },
  name: { marginTop: size.avatarXl / 2 - space.sm },
});
