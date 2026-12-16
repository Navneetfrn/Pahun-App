import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router, useNavigation, usePreventRemove } from 'expo-router';
import { confirmAction } from '@/lib/confirm';
import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Body, Button, Card, Col, Field, Heading, Header, IconButton, InfoButton, LinkText, Row, Screen, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { PRODUCTS } from '@/data/sample';
import { inr, splitAmount } from '@/lib/money';
import { config } from '@/services/config';
import { payForCart, type Address } from '@/services/payments';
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
  const [addr, setAddr] = useState<Address>({ name: '', line1: '', city: '', state: '', pincode: '', phone: '' });
  const setA = (k: keyof Address) => (v: string) => setAddr((a) => ({ ...a, [k]: v }));
  // Back (button, swipe or the phone's Back) with an address half typed asks first (board 354, 381).
  const navigation = useNavigation();
  const typed = Object.values(addr).some((v) => v.trim());
  usePreventRemove(typed && !busy, ({ data }) => {
    confirmAction('Leave without paying?', 'The address you typed will be lost.', 'Leave', () => navigation.dispatch(data.action));
  });
  const addrOk = config.demoMode || (!!addr.name && !!addr.line1 && !!addr.city && /^\d{6}$/.test(addr.pincode) && addr.phone.replace(/\D/g, '').length >= 10);
  const total = cart.reduce((n, k) => n + (PRODUCTS[k]?.inr ?? 0), 0);
  const { artisan, fund } = splitAmount(total);

  const checkout = async () => {
    setBusy(true);
    try {
      const r = await payForCart(cart, { gift, method, address: config.demoMode ? undefined : addr });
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
            {!config.demoMode && (
              <>
                <Heading text="Deliver to" />
                <Field label="Name" value={addr.name} onChangeText={setA('name')} autoComplete="name" />
                <Field label="Address" value={addr.line1} onChangeText={setA('line1')} autoComplete="street-address" />
                <Field label="City" value={addr.city} onChangeText={setA('city')} />
                <Field label="State" value={addr.state} onChangeText={setA('state')} />
                <Field label="PIN code" value={addr.pincode} onChangeText={setA('pincode')} keyboardType="number-pad" maxLength={6} />
                <Field label="Phone for the courier" value={addr.phone} onChangeText={setA('phone')} keyboardType="phone-pad" autoComplete="tel" />
              </>
            )}
            <Heading text="Pay with" />
            {METHODS.map((m, i) => (
              <Card key={m[1]} row selected={method === i} onPress={() => setMethod(i)}>
                <Icon name={m[0]} />
                <Col gap="xxs" style={st.grow}><T v="headline">{m[1]}</T><T v="subhead" tone="mute">{m[2]}</T></Col>
                {method === i && <Icon name="check" size={size.iconSm} color={colors.red} />}
              </Card>
            ))}
            <Button title={busy ? 'Opening…' : addrOk ? `Pay ${inr(total)}` : 'Add your address'} onPress={checkout} disabled={busy || !addrOk} />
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
