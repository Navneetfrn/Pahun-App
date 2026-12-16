import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Heading, Header, IconButton, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { config } from '@/services/config';
import { confirmDelivery } from '@/services/payments';
import { useApp } from '@/store/app';
import { border, colors, radius, size } from '@/theme';

const STEPS = ['Paid · held by Pahun', 'Being made or packed', 'Shipped', 'You confirm delivery', 'Artisan paid'];

/** Order tracking with held-payment status. Stages 0–2 come from the backend; 3–4 are the patron confirming. */
export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useApp((s) => s.patronOrders.find((o) => o.id === id));
  const setStage = useApp((s) => s.setPatronOrderStage);
  const [busy, setBusy] = useState(false);
  const a = order ? ARTISANS[PRODUCTS[order.items[0]]?.by ?? ''] : undefined;
  if (!order || !a) return <Screen><Header title="Not found" /></Screen>;
  const s = order.stage;

  const confirm = async () => {
    setBusy(true);
    try {
      await confirmDelivery(order.id);
      setStage(order.id, 4);
      toast('Artisan paid. Thank you!');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen bottom>
      <Header back={false} title={`Order ${order.id}`} info={INFO.escrow} right={<IconButton name="x" label="Close" onPress={() => router.replace('/explore')} />} />
      <Body>
        <Card tone="tint"><T v="headline" tone="red">Paid. {a.name.split(' ')[0]} has been told.</T></Card>
        <Card>
          {STEPS.map((step, i) => (
            <Row key={step}>
              <View style={[st.dot, (i <= s || i === s + 1) && st.dotNext, i <= s && st.dotDone]}>{i <= s && <Icon name="check" size={size.iconSm - 4} color={colors.onRed} />}</View>
              <T v={i <= s ? 'headline' : 'body'}>{step}{i === 2 && order.awb ? <>{' · '}<T v="code">{order.awb}</T></> : null}</T>
            </Row>
          ))}
        </Card>
        {s === 2 && <Button title={busy ? 'Releasing…' : 'I received it'} onPress={confirm} disabled={busy} />}
        {s < 2 && config.demoMode && <Button kind="outline" title={s === 0 ? 'Demo: packed' : 'Demo: shipped'} onPress={() => setStage(order.id, s + 1, s === 1 ? 'IN829104' : undefined)} />}
        {s === 2 && <Heading text="Not confirming?" v="footnote" info={INFO.autoRelease} />}
        <Heading text="Say thanks" />
        <Button kind="outline" icon="share" title="Share their story" onPress={() => router.push(`/share/${a.id}`)} />
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  dot: { width: size.iconLg - 4, height: size.iconLg - 4, borderRadius: radius.pill, borderWidth: border.selected, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  dotNext: { borderColor: colors.red },
  dotDone: { backgroundColor: colors.red },
});
