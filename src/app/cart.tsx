import { useState } from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Header, IconButton, LinkText, List, ListRow, Note, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { inr, splitAmount } from '@/lib/money';
import { payForCart } from '@/services/payments';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

const METHODS: [IconName, string, string][] = [
  ['wallet', 'UPI / GPay / PhonePe', 'Pay instantly with any UPI app'],
  ['card', 'Debit / credit cards', 'Visa, Mastercard, RuPay, international cards'],
  ['bank', 'Netbanking', 'All major Indian banks'],
];

export default function Cart() {
  const cart = useApp((s) => s.cart);
  const gift = useApp((s) => s.gift);
  const remove = useApp((s) => s.removeFromCart);
  const [method, setMethod] = useState(0);
  const [busy, setBusy] = useState(false);
  const total = cart.reduce((n, k) => n + PRODUCTS[k].inr, 0);
  const { artisan, fund } = splitAmount(total);

  const checkout = async () => {
    setBusy(true);
    try {
      const r = await payForCart(cart, { gift, method });
      const st = useApp.getState();
      st.addPatronOrder({ id: r.orderId, items: [...cart], gift: !!gift, stage: 0, createdAt: Date.now() });
      st.clearCart();
      router.replace(`/order/${r.orderId}`);
    } catch (e) {
      const msg = (e as { description?: string; message?: string }).description ?? (e as Error).message;
      toast(msg ? `Payment not completed: ${msg}` : 'Payment cancelled');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="Checkout" sub="Direct-to-artisan payout" right={<Image source={IMG.logo} style={{ width: 64, height: 35 }} contentFit="contain" />} />
      <Body>
        {cart.length ? (
          <>
            {gift && <Note style={{ marginBottom: 10 }}><T v="sm"><T v="sm" bold>Gift</T> for {gift.recipient || 'your recipient'} · prices hidden on the packing slip</T></Note>}
            <Card style={{ backgroundColor: colors.panel }}>
              <T bold style={{ marginBottom: 8 }}>Order summary</T>
              {cart.map((k, i) => (
                <Row key={`${k}-${i}`} style={{ marginBottom: 6 }}>
                  <Image source={IMG[PRODUCTS[k].img]} style={{ width: 36, height: 36, borderRadius: 6 }} />
                  <T v="sm" style={{ flex: 1 }}>{PRODUCTS[k].name}</T>
                  <T v="sm">{inr(PRODUCTS[k].inr)}</T>
                  <IconButton name="x" label="Remove" onPress={() => remove(i)} />
                </Row>
              ))}
              <Row style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 }}>
                <T style={{ flex: 1 }}>Total amount</T><T bold>{inr(total)}</T>
              </Row>
              <Row style={{ marginTop: 6 }}><T v="sm" mute style={{ flex: 1 }}>● Direct to artisan (92%)</T><T v="sm" mute>{inr(artisan)}</T></Row>
              <Row><T v="sm" mute style={{ flex: 1 }}>● Craft community fund (8%)</T><T v="sm" mute>{inr(fund)}</T></Row>
            </Card>
            <T v="h3">Payment method</T>
            <View style={{ gap: 8 }}>
              {METHODS.map((m, i) => (
                <Card key={m[1]} selected={method === i} onPress={() => setMethod(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name={m[0]} />
                  <View style={{ flex: 1 }}><T v="sm" bold>{m[1]}</T><T v="xs" mute>{m[2]}</T></View>
                  {method === i && <Icon name="check" size={16} color={colors.red} />}
                </Card>
              ))}
            </View>
            <Button title={busy ? 'Opening secure payment…' : `Pay securely ${inr(total)}`} onPress={checkout} disabled={busy} style={{ marginTop: 12 }} />
            <Row gap={6} style={{ marginTop: 8, alignItems: 'flex-start' }}>
              <Icon name="shield" size={16} color={colors.mute} />
              <T v="xs" mute style={{ flex: 1 }}>Pahun holds your payment until you confirm delivery, then releases it to the artisan. Payments by Razorpay.</T>
            </Row>
          </>
        ) : (
          <Note center style={{ marginVertical: 30 }}>
            <T v="sm">Your cart is empty. <LinkText onPress={() => router.replace('/explore')}>Explore crafts</LinkText></T>
          </Note>
        )}
        <T v="h3">Recent payouts to artisans</T>
        <List>
          {([['ananya_av', 'Madhubani paintings', '₹3,450', '19 Nov 2026'], ['rameshwar_av', 'Craft blue pottery', '₹3,250', '29 Nov 2026'], ['sita_av', 'Warli textiles', '₹2,450', '4 Dec 2026']] as const).map((r, i) => (
            <ListRow key={r[1]} img={IMG[r[0]]} title={r[1]} sub={r[3]} last={i === 2} right={<View style={{ alignItems: 'flex-end' }}><T v="sm" bold>{r[2]}</T><T v="xs" mute>To artisan's bank</T></View>} />
          ))}
        </List>
        <T v="xs" mute style={{ textAlign: 'center', marginTop: 10 }}>Sample payouts shown until live data is connected.</T>
      </Body>
    </Screen>
  );
}
