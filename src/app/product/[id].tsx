import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CartButton } from '@/components/common';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Col, Field, Foot, Grid, Half, Heading, Header, HItem, HScroll, IconButton, InfoButton, Photo, Pill, Row, Screen, T, Tile } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS } from '@/data/sample';
import { dualPrice, inr } from '@/lib/money';
import { useApp } from '@/store/app';
import { colors, radius, size } from '@/theme';

function GiftSheet({ id }: { id: string }) {
  const [to, setTo] = useState('');
  const [msg, setMsg] = useState('Happy birthday!');
  return (
    <>
      <Heading text="Send as a gift" info={INFO.gift} />
      <Field label="Recipient" placeholder="Name" value={to} onChangeText={setTo} />
      <Field label="Message" multiline value={msg} onChangeText={setMsg} />
      <Button title="Continue to payment" onPress={() => {
        const s = useApp.getState();
        if (!s.cart.includes(id)) s.addToCart(id);
        s.setGift({ productId: id, recipient: to, message: msg });
        closeSheet();
        router.push('/cart');
      }} />
    </>
  );
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = PRODUCTS[id];
  const cur = useApp((s) => s.currency);
  const addToCart = useApp((s) => s.addToCart);
  const [saved, setSaved] = useState(false);
  const a = p ? ARTISANS[p.by] : undefined;
  if (!p || !a) return <Screen><Header title="Not found" /></Screen>;
  const more = Object.values(PRODUCTS).filter((x) => x.by === p.by && x.id !== p.id);

  const preorder = () =>
    openSheet(
      <>
        <Heading text="Pre-order" info={INFO.preorder} />
        <T v="body">Ready in about {p.days + 10} days</T>
        <T v="price">{inr(Math.round(p.inr * 0.3))} now</T>
        <Button title="Place pre-order" onPress={() => { closeSheet(); toast('Pre-order placed'); }} />
      </>,
    );

  return (
    <Screen>
      <Header right={<><IconButton name="heart" label="Save" selected={saved} color={saved ? colors.red : colors.ink} onPress={() => { setSaved(!saved); toast(saved ? 'Removed from saved' : 'Saved'); }} /><CartButton /></>} />
      <Body>
        <Photo src={IMG[p.img]} h="hero" label={p.name} />
        <Col gap="xs">
          <Row align="flex-start">
            <T v="title2" style={st.grow}>{p.name}</T>
            {p.gi && <Pill text="GI" kind="solid" />}
          </Row>
          <T v="callout" tone="mute" onPress={() => router.push(`/artisan/${a.id}`)}>by {a.name}</T>
          <Row gap="xs">
            <T v="price">{dualPrice(p.inr, cur)}</T>
            <View style={st.infoNudge}><InfoPrice /></View>
          </Row>
        </Col>
        <Card>
          <Row gap="sm"><Icon name="ruler" size={size.iconSm} /><T v="callout">{p.dims}</T></Row>
          <Row gap="sm"><Icon name="truck" size={size.iconSm} /><T v="callout">Ships worldwide</T></Row>
          <Row gap="sm"><Icon name="cal" size={size.iconSm} /><T v="callout">Ready in {p.days} days</T></Row>
          <Row gap="sm"><Icon name="palette" size={size.iconSm} /><T v="callout">{p.mat}</T></Row>
        </Card>

        <Heading text="Story of this piece" info={`${p.why} — ${a.name}\n\n${p.detail}`} />
        <Heading text="What it means" v="headline" />
        <Grid>
          {p.sym.map((s) => (
            <Half key={s[0]}><Card><T v="headline">{s[0]}</T><T v="subhead" tone="mute">{s[1]}</T></Card></Half>
          ))}
        </Grid>
        <Heading text="How it was made" v="headline" info={p.timeline.map((t) => `${t[0]}: ${t[1]}`).join('\n')} />
        <Card>
          {p.timeline.map((t) => (
            <Row key={t[0]}>
              <View style={st.dot}><Icon name="check" size={size.iconSm - 4} color={colors.onRed} /></View>
              <T v="headline">{t[0]}</T>
            </Row>
          ))}
        </Card>
        <Row gap="sm">
          <Button flex small kind="soft" icon="clock" title="Pre-order" onPress={preorder} />
          <Button flex small kind="soft" icon="gift" title="Gift" onPress={() => openSheet(<GiftSheet id={p.id} />)} />
          <Button flex small kind="soft" icon="share" title="Share" onPress={() => router.push(`/share/${a.id}`)} />
        </Row>
        {more.length > 0 && (
          <>
            <Heading text={`More by ${a.name.split(' ')[0]}`} />
            <HScroll>{more.map((x) => <HItem key={x.id}><Tile src={IMG[x.img]} h="card" title={x.name} onPress={() => router.push(`/product/${x.id}`)} /></HItem>)}</HScroll>
          </>
        )}
      </Body>
      <Foot>
        <Button flex kind="outline" icon="cart" title="Add" onPress={() => { addToCart(p.id); toast('Added to cart'); }} />
        <Button flex title="Buy now" onPress={() => { if (!useApp.getState().cart.includes(p.id)) addToCart(p.id); router.push('/cart'); }} />
      </Foot>
    </Screen>
  );
}

const InfoPrice = () => <InfoButton title="Prices" body={INFO.paidInRupees} />;

const st = StyleSheet.create({
  grow: { flex: 1 },
  infoNudge: { alignSelf: 'flex-start' },
  dot: { width: size.iconLg - 4, height: size.iconLg - 4, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
});
