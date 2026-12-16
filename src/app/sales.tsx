import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Chip, Col, Grid, Half, Heading, Header, Pill, Row, Screen, Stat, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { useT } from '@/i18n';
import { inr } from '@/lib/money';
import { config } from '@/services/config';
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

/**
 * The artisan's sales: how much sold, money held and paid out, and the orders to pack and ship.
 * Opened from Profile, so the first screen an artisan sees is My Network, not numbers.
 */
export default function Sales() {
  const t = useT();
  const orders = useApp((s) => s.artisanOrders);
  const demo = config.demoMode; // the fixed numbers below are the demo's
  const setStage = useApp((s) => s.setArtisanOrderStage);
  const held = orders.filter((o) => o.stage < 3).reduce((n, o) => n + (PRODUCTS[o.product]?.inr ?? 0), 0);

  const act = async (id: string, stage: number) => {
    if (stage === 0) {
      await markPacked(id);
      setStage(id, 1);
      toast('Marked packed');
    } else openSheet(<ShipSheet orderId={id} />);
  };

  return (
    <Screen bottom>
      <Header title={t('sales')} />
      <Body>
        <Grid>
          <Half><Stat icon="box" value={demo ? '14' : String(orders.length)} label="Sold this month" /></Half>
          <Half><Stat icon="clock" value={demo ? '5' : '0'} label="Pre-orders" /></Half>
          <Half><Stat icon="shield" value={inr(held)} label="Held" onPress={() => router.push('/payouts')} /></Half>
          <Half><Stat icon="wallet" value={demo ? '₹1.2L' : inr(0)} label="Paid out" onPress={() => router.push('/payouts')} /></Half>
        </Grid>
        <Heading text={t('orders')} info={INFO.escrow} />
        {!orders.length && <Card tone="panel"><T v="footnote" tone="mute">No orders yet. When a patron buys your work, it shows here to pack and ship.</T></Card>}
        {orders.map((o) => {
          const p = PRODUCTS[o.product];
          if (!p) return null;
          return (
            <Card key={o.id}>
              <Row>
                <Thumb src={IMG[p.img]} />
                <Col gap="xxs" style={st.grow}>
                  <T v="headline" numberOfLines={1}>{p.name}</T>
                  <T v="code" tone="mute">{o.id}</T>
                  <T v="subhead" tone="mute">{o.patron} · {inr(p.inr)}</T>
                  <Pill text={STAGES[o.stage]} kind={o.stage >= 2 ? 'outline' : 'panel'} />
                </Col>
              </Row>
              {o.stage < 2 ? <Button small title={ACTIONS[o.stage]} onPress={() => act(o.id, o.stage)} /> : <T v="footnote" tone="mute">Waiting for patron</T>}
            </Card>
          );
        })}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
