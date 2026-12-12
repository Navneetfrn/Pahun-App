import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { MyAvatar } from '@/components/MyAvatar';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Button, Card, Chip, Col, Grid, Half, Heading, Header, ListRow, List, Pill, Row, Screen, Stat, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { useT } from '@/i18n';
import { inr } from '@/lib/money';
import { createShipment, markPacked } from '@/services/shipping';
import { useApp } from '@/store/app';

const STAGES = ['New · paid', 'Packed', 'Shipped'];
const ACTIONS = ['Mark packed', 'Ship'];

function ShipSheet({ orderId }: { orderId: string }) {
  const [courier, setCourier] = useState('Recommended');
  const [busy, setBusy] = useState(false);
  const ship = async () => {
    setBusy(true);
    try {
      const r = await createShipment(orderId, { courier });
      useApp.getState().setArtisanOrderStage(orderId, 2);
      closeSheet();
      toast(`Pickup booked · ${r.awb}`);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text={`Ship ${orderId}`} info={INFO.shipping} />
      <Row wrap gap="sm">{['Recommended', 'Fastest', 'India Post', 'Abroad'].map((c) => <Chip key={c} text={c} on={c === courier} onPress={() => setCourier(c)} />)}</Row>
      <Button title={busy ? 'Booking…' : 'Book pickup'} onPress={ship} disabled={busy} />
    </>
  );
}

export default function Dashboard() {
  const t = useT();
  const name = useApp((s) => s.displayName) || 'Artisan';
  const orders = useApp((s) => s.artisanOrders);
  const setStage = useApp((s) => s.setArtisanOrderStage);
  const held = orders.filter((o) => o.stage < 3).reduce((n, o) => n + PRODUCTS[o.product].inr, 0);

  const act = async (id: string, stage: number) => {
    if (stage === 0) {
      await markPacked(id);
      setStage(id, 1);
      toast('Marked packed');
    } else openSheet(<ShipSheet orderId={id} />);
  };

  return (
    <Screen>
      <Header back={false} left={<MyAvatar size="sm" />} title={`Namaste, ${name.split(' ')[0]}`} right={<><LangChip /><NotifButton badge={3} /></>} />
      <Body>
        <Grid>
          <Half><Stat icon="box" value="14" label="Sold this month" /></Half>
          <Half><Stat icon="clock" value="5" label="Pre-orders" /></Half>
          <Half><Stat icon="shield" value={inr(held)} label="Held" onPress={() => router.push('/payouts')} /></Half>
          <Half><Stat icon="wallet" value="₹1.2L" label="Paid out" onPress={() => router.push('/payouts')} /></Half>
        </Grid>
        <Heading text={t('orders')} info={INFO.escrow} />
        {orders.map((o) => {
          const p = PRODUCTS[o.product];
          return (
            <Card key={o.id}>
              <Row>
                <Thumb src={IMG[p.img]} />
                <Col gap="xxs" style={st.grow}>
                  <T v="headline" numberOfLines={1}>{p.name}</T>
                  <T v="subhead" tone="mute">{o.patron} · {inr(p.inr)}</T>
                  <Pill text={STAGES[o.stage]} kind={o.stage >= 2 ? 'outline' : 'panel'} />
                </Col>
              </Row>
              {o.stage < 2 ? <Button small title={ACTIONS[o.stage]} onPress={() => act(o.id, o.stage)} /> : <T v="footnote" tone="mute">Waiting for patron</T>}
            </Card>
          );
        })}
        <Heading text="Grow" />
        <List>
          <ListRow icon="upload" title="Add new work" chevron onPress={() => router.navigate('/upload')} />
          <ListRow icon="bell" title={t('notify')} chevron onPress={() => openNotifyFollowers()} />
          <ListRow icon="heart" title="Thank a patron" chevron onPress={() => router.navigate('/followers')} />
          <ListRow icon="wallet" title={t('payouts')} chevron last onPress={() => router.push('/payouts')} />
        </List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
