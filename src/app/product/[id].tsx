import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { CartButton } from '@/components/common';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Field, Foot, Header, IconButton, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { dualPrice, inr } from '@/lib/money';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { useState } from 'react';

function GiftSheet({ id }: { id: string }) {
  const [to, setTo] = useState('');
  const [msg, setMsg] = useState('Happy birthday! This was painted by hand in Madhubani.');
  return (
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Send as a gift</T>
      <Field label="Recipient" placeholder="Name" value={to} onChangeText={setTo} />
      <Field label="Gift message" multiline value={msg} onChangeText={setMsg} />
      <T v="sm" mute style={{ marginBottom: 12 }}>The piece ships with a printed story card about the artisan. Prices are hidden from the recipient.</T>
      <Button title="Continue to payment" onPress={() => {
        const st = useApp.getState();
        if (!st.cart.includes(id)) st.addToCart(id);
        st.setGift({ productId: id, recipient: to, message: msg });
        closeSheet();
        router.push('/cart');
      }} />
    </View>
  );
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PRODUCTS[id];
  const cur = useApp((s) => s.currency);
  const addToCart = useApp((s) => s.addToCart);
  if (!p) return <Screen><Header title="Not found" /></Screen>;
  const a = ARTISANS[p.by];
  const more = Object.values(PRODUCTS).filter((x) => x.by === p.by && x.id !== p.id);

  const preorder = () =>
    openSheet(
      <View>
        <T v="h3" style={{ marginTop: 4 }}>Pre-order</T>
        <T v="sm" style={{ marginBottom: 12 }}>
          {a.name.split(' ')[0]} makes a new piece just for you. Est. {p.days + 10} days. Pay 30% now ({inr(Math.round(p.inr * 0.3))}), the rest when it ships. Pahun holds both payments until delivery.
        </T>
        <Button title="Place pre-order" onPress={() => { closeSheet(); toast('Pre-order placed. You will see making updates in your feed.'); }} />
      </View>,
    );

  return (
    <Screen>
      <Header right={<><IconButton name="heart" label="Save" onPress={() => toast('Saved to your wishlist')} /><CartButton /></>} />
      <Body style={{ paddingTop: 8 }}>
        <Image source={IMG[p.img]} style={{ height: 240, borderRadius: 14 }} contentFit="cover" accessibilityLabel={p.name} />
        <Row style={{ marginTop: 12, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <T v="h2" style={{ fontSize: 19 }}>{p.name}</T>
            <T v="sm" mute onPress={() => router.push(`/artisan/${a.id}`)}>by <T v="sm" mute style={{ textDecorationLine: 'underline' }}>{a.name}</T></T>
          </View>
          {p.gi && <Pill text="GI tagged" kind="solid" />}
        </Row>
        <T red bold style={{ fontSize: 18, marginTop: 4 }}>{dualPrice(p.inr, cur)}</T>
        <T v="xs" mute>{p.mat} · artisan is paid in ₹</T>
        <View style={{ gap: 5, marginTop: 10 }}>
          <Row gap={6}><Icon name="ruler" size={16} /><T v="sm">Dimensions: {p.dims}</T></Row>
          <Row gap={6}><Icon name="truck" size={16} /><T v="sm">Shipping: worldwide from {a.loc.split(',').slice(0, 2).join(',')}</T></Row>
          <Row gap={6}><Icon name="cal" size={16} /><T v="sm">Est. {p.days} days</T></Row>
        </View>
        <Card style={{ marginTop: 10, backgroundColor: colors.panel }}>
          <Row gap={6}><Icon name="palette" size={16} /><T v="sm" bold>Craft details</T></Row>
          <T v="sm" mute style={{ marginTop: 4 }}>{p.detail}</T>
        </Card>
        <T v="h3">The story of this piece</T>
        <T v="sm" style={{ fontStyle: 'italic', marginBottom: 8 }}>{p.why} <T v="sm" mute>— {a.name}</T></T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {p.sym.map((s) => (
            <Card key={s[0]} style={{ width: '48.5%', padding: 9 }}><T v="sm" bold>{s[0]}</T><T v="xs" mute>{s[1]}</T></Card>
          ))}
        </View>
        <Card style={{ marginTop: 10, gap: 6 }}>
          {p.timeline.map((t) => (
            <Row key={t[0]} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={14} color={colors.onRed} /></View>
              <View style={{ flex: 1 }}><T v="sm" bold>{t[0]}</T><T v="xs" mute>{t[1]}</T></View>
            </Row>
          ))}
        </Card>
        <Row gap={8} style={{ marginTop: 10 }}>
          <Button small flex kind="ghost" icon="clock" title="Pre-order" onPress={preorder} />
          <Button small flex kind="ghost" icon="gift" title="Gift" onPress={() => openSheet(<GiftSheet id={p.id} />)} />
          <Button small flex kind="ghost" icon="share" title="Share" onPress={() => router.push(`/share/${a.id}`)} />
        </Row>
        {more.length > 0 && (
          <>
            <T v="h3">More by {a.name}</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
              {more.map((x) => (
                <Card key={x.id} onPress={() => router.push(`/product/${x.id}`)} style={{ width: 140, padding: 0, overflow: 'hidden' }}>
                  <Image source={IMG[x.img]} style={{ height: 90 }} contentFit="cover" />
                  <T v="xs" bold style={{ padding: 8 }}>{x.name}</T>
                </Card>
              ))}
            </ScrollView>
          </>
        )}
      </Body>
      <Foot>
        <Button flex kind="outline" icon="cart" title="Add to cart" onPress={() => { addToCart(p.id); toast('Added to cart'); }} />
        <Button flex title="Buy from artisan" onPress={() => { if (!useApp.getState().cart.includes(p.id)) addToCart(p.id); router.push('/cart'); }} />
      </Foot>
    </Screen>
  );
}
