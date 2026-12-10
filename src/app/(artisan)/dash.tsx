import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { Icon, type IconName } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Avatar, Body, Button, Card, Chip, Field, Header, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { useT } from '@/i18n';
import { inr } from '@/lib/money';
import { createShipment, markPacked } from '@/services/shipping';
import { useApp } from '@/store/app';

const STAGES = ['New order · payment held', 'Packed', 'Shipped'];
const ACTIONS = ['Mark as packed', 'Ship with Shiprocket', 'Waiting for patron to confirm'];

function ShipSheet({ orderId }: { orderId: string }) {
  const [courier, setCourier] = useState('Cheapest recommended');
  const [busy, setBusy] = useState(false);
  const ship = async () => {
    setBusy(true);
    try {
      const r = await createShipment(orderId, { courier });
      useApp.getState().setArtisanOrderStage(orderId, 2);
      closeSheet();
      toast(`Pickup booked. Tracking ${r.awb}. The patron can track it now.`);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Ship order {orderId}</T>
      <T v="sm" mute style={{ marginBottom: 8 }}>Pahun books the courier through Shiprocket and a pickup from your saved address. You only pack and hand it over.</T>
      <T v="sm" bold style={{ marginBottom: 6 }}>Courier</T>
      <Row gap={8} style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {['Cheapest recommended', 'Fastest', 'India Post', 'International (DHL)'].map((c) => <Chip key={c} text={c} on={c === courier} onPress={() => setCourier(c)} />)}
      </Row>
      <Button title={busy ? 'Booking pickup…' : 'Book pickup & ship'} onPress={ship} disabled={busy} />
    </View>
  );
}

function openFair() {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Announce a fair</T>
      <Field label="Fair" defaultValue="Surajkund International Crafts Mela" />
      <Field label="Dates and stall" defaultValue="1–15 Feb 2027 · Stall 24" />
      <T v="sm" mute style={{ marginBottom: 12 }}>Your followers get a reminder a day before.</T>
      <Button title="Announce" onPress={() => { closeSheet(); toast('Announced to your followers'); }} />
    </View>,
  );
}

function openClass() {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Create a class</T>
      <Field label="Title" defaultValue="Madhubani for beginners" />
      <Field label="Where" defaultValue="Online (video call)" />
      <Field label="Price per seat (₹)" defaultValue="2400" keyboardType="number-pad" />
      <Button title="Publish class" onPress={() => { closeSheet(); toast('Class published on Pahun Learn'); }} />
    </View>,
  );
}

export default function Dashboard() {
  const t = useT();
  const name = useApp((s) => s.displayName) || 'Artisan';
  const orders = useApp((s) => s.artisanOrders);
  const setStage = useApp((s) => s.setArtisanOrderStage);
  const held = orders.reduce((n, o) => n + PRODUCTS[o.product].inr, 0);

  const act = async (id: string, stage: number) => {
    if (stage === 0) {
      await markPacked(id);
      setStage(id, 1);
      toast('Marked as packed');
    } else openSheet(<ShipSheet orderId={id} />);
  };

  const stats: [IconName, string, string][] = [['box', 'Sold this month', '14'], ['clock', 'Pre-orders', '5'], ['shield', 'Payment held', inr(held)], ['wallet', 'Paid out', '₹1,24,500']];
  const grow: [IconName, string, string, () => void][] = [
    ['upload', 'Add new work', 'Photo clean-up included', () => router.push('/upload')],
    ['heart', 'Thank a patron', 'They shared you 12 times', () => router.push('/thanks')],
    ['mega', 'Announce a fair', 'Surajkund, 1–15 Feb', openFair],
    ['book', 'Create a class', 'Teach online or in your village', openClass],
  ];

  return (
    <Screen>
      <Header back={false} left={<Avatar src={IMG.ananya_av} size={38} />} title={`Namaste, ${name.split(' ')[0]}`} sub={t('dash')} right={<><LangChip /><NotifButton badge={3} /></>} />
      <Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {stats.map(([i, l, v]) => (
            <Card key={l} style={{ width: '48.5%' }}>
              <Row gap={6}><Icon name={i} size={16} /><T v="xs" mute>{l}</T></Row>
              <T bold style={{ fontSize: 20, marginTop: 4 }}>{v}</T>
            </Card>
          ))}
        </View>
        <T v="h3">{t('orders')}</T>
        <View style={{ gap: 10 }}>
          {orders.map((o) => {
            const p = PRODUCTS[o.product];
            return (
              <Card key={o.id}>
                <Row>
                  <Image source={IMG[p.img]} style={{ width: 48, height: 48, borderRadius: 8 }} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <T v="sm" bold>{p.name}</T>
                    <T v="xs" mute>{o.id} · {o.patron} · {inr(p.inr)}</T>
                    <Pill text={STAGES[o.stage]} kind={o.stage >= 2 ? 'outline' : 'panel'} />
                  </View>
                </Row>
                {o.stage < 2 ? (
                  <Button small title={ACTIONS[o.stage]} onPress={() => act(o.id, o.stage)} style={{ marginTop: 8 }} />
                ) : (
                  <T v="xs" mute style={{ marginTop: 6 }}>{ACTIONS[2]}. Payment releases when they do.</T>
                )}
              </Card>
            );
          })}
        </View>
        <T v="h3">Grow your reach</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {grow.map(([i, title, sub, fn]) => (
            <Card key={title} onPress={fn} style={{ width: '48.5%' }}>
              <Icon name={i} />
              <T v="sm" bold style={{ marginTop: 4 }}>{title}</T>
              <T v="xs" mute>{sub}</T>
            </Card>
          ))}
        </View>
        <T v="xs" mute style={{ marginTop: 12 }}>Figures are sample content until your shop goes live.</T>
      </Body>
    </Screen>
  );
}
