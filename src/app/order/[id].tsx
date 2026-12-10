import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Header, IconButton, Note, Row, Screen, T } from '@/components/ui';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { config } from '@/services/config';
import { confirmDelivery } from '@/services/payments';
import { ORDER_STEPS, useApp } from '@/store/app';
import { colors } from '@/theme';

/** Order tracking with escrow status. Stages 0–2 come from the backend (webhooks); 3–4 are the patron confirming delivery. */
export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useApp((s) => s.patronOrders.find((o) => o.id === id));
  const setStage = useApp((s) => s.setPatronOrderStage);
  const [busy, setBusy] = useState(false);
  if (!order) return <Screen><Header title="Order not found" /></Screen>;
  const p = PRODUCTS[order.items[0]];
  const a = ARTISANS[p.by];
  const st = order.stage;

  const confirm = async () => {
    setBusy(true);
    try {
      await confirmDelivery(order.id);
      setStage(order.id, 4);
      toast('Payment released to the artisan');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Header back={false} title={`Order ${order.id}`} sub={order.gift ? 'Gift order' : 'Payment held by Pahun'} right={<IconButton name="x" label="Close" onPress={() => router.replace('/explore')} />} />
      <Body>
        <Note center><T v="sm" red><T v="sm" bold red>Payment received.</T> {a.name} has been told about your order.</T></Note>
        <Card style={{ marginTop: 12, gap: 4 }}>
          {ORDER_STEPS.map((s, i) => {
            const done = i <= st;
            return (
              <Row key={s} style={{ paddingVertical: 6, alignItems: 'flex-start' }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: done || i === st + 1 ? colors.red : colors.line, backgroundColor: done ? colors.red : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                  {done && <Icon name="check" size={13} color={colors.onRed} />}
                </View>
                <T v="sm" bold={done} style={{ flex: 1 }}>{s}{i === 2 && order.awb ? ` · ${order.awb}` : ''}</T>
              </Row>
            );
          })}
        </Card>
        {st === 2 && <Button kind="outline" title={busy ? 'Releasing…' : 'I received it, release payment'} onPress={confirm} disabled={busy} style={{ marginTop: 10 }} />}
        {st < 2 && config.demoMode && (
          <Button kind="outline" title={st === 0 ? 'Demo: artisan packs it' : 'Demo: shipped (tracking IN829104)'} onPress={() => setStage(order.id, st + 1, st === 1 ? 'IN829104' : undefined)} style={{ marginTop: 10 }} />
        )}
        {st >= 4 && <Note center style={{ marginTop: 10 }}><T v="sm">Done. The artisan has been paid in full.</T></Note>}
        <T v="xs" mute style={{ marginTop: 8 }}>If you don't confirm, payment releases automatically 7 days after the courier marks it delivered, unless you raise an issue.</T>
        <T v="h3">Say thanks with a share</T>
        <Button icon="share" title="Share the artisan's story" onPress={() => router.push(`/share/${a.id}`)} />
      </Body>
    </Screen>
  );
}
