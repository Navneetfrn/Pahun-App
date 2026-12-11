import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Col, Heading, Header, IconButton, InfoButton, LinkText, Row, Screen, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { inr, splitAmount } from '@/lib/money';
import { payForCart } from '@/services/payments';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';

const METHODS: [IconName, string, string][] = [
  ['wallet', 'UPI', 'GPay, PhonePe, any UPI app'],
  ['card', 'Card', 'Indian and international'],
  ['bank', 'Netbanking', 'All major banks'],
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
      const s = useApp.getState();
      s.addPatronOrder({ id: r.orderId, items: [...cart], gift: !!gift, stage: 0, createdAt: Date.now() });
      s.clearCart();
      router.replace(`/order/${r.orderId}`);
    } catch (e) {
      const msg = (e as { description?: string; message?: string }).description ?? (e as Error).message;
      toast(msg ? `Not paid: ${msg}` : 'Payment cancelled');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen bottom>
      <Header title="Checkout" info={INFO.escrow} />
      <Body>
        {cart.length ? (
          <>
            {gift && <Card tone="tint"><T v="headline">Gift for {gift.recipient || 'someone'}</T></Card>}
            <Card>
              {cart.map((k, i) => (
                <Row key={`${k}-${i}`}>
                  <Thumb src={IMG[PRODUCTS[k].img]} />
                  <Col gap="xxs" style={st.grow}>
                    <T v="headline" numberOfLines={2}>{PRODUCTS[k].name}</T>
                    <T v="callout">{inr(PRODUCTS[k].inr)}</T>
                  </Col>
                  <IconButton name="x" label="Remove" onPress={() => remove(i)} />
                </Row>
              ))}
              <Row style={st.total}>
                <T v="headline" style={st.grow}>Total</T>
                <T v="price">{inr(total)}</T>
              </Row>
              <Row gap="xs">
                <T v="subhead" tone="mute">To artisan {inr(artisan)} · fund {inr(fund)}</T>
                <InfoButton title="Where your money goes" body={INFO.split} />
              </Row>
            </Card>
            <Heading text="Pay with" />
            {METHODS.map((m, i) => (
              <Card key={m[1]} row selected={method === i} onPress={() => setMethod(i)}>
                <Icon name={m[0]} />
                <Col gap="xxs" style={st.grow}><T v="headline">{m[1]}</T><T v="subhead" tone="mute">{m[2]}</T></Col>
                {method === i && <Icon name="check" size={size.iconSm} color={colors.red} />}
              </Card>
            ))}
            <Button title={busy ? 'Opening…' : `Pay ${inr(total)}`} onPress={checkout} disabled={busy} />
            <Row gap="xs" style={st.center}>
              <Icon name="shield" size={size.iconSm} color={colors.mute} />
              <T v="footnote" tone="mute">Held safely until delivery</T>
              <InfoButton title="Held payment" body={INFO.escrow} />
            </Row>
          </>
        ) : (
          <Card tone="tint" center>
            <T v="headline">Your cart is empty</T>
            <LinkText onPress={() => router.replace('/explore')}>Explore crafts</LinkText>
          </Card>
        )}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  center: { justifyContent: 'center' },
  total: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: size.cardPad },
});
