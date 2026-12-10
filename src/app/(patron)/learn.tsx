import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';
import { openLive, openVideo } from '@/components/media';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Hero, Header, LinkText, Row, Screen, T, UnderlineTabs, s as ui } from '@/components/ui';
import { IMG } from '@/data/images';
import { VIDEOS } from '@/data/sample';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

const TABS = ['All video series', 'Beginner', 'Craft history', 'Live workshops'];

export default function Learn() {
  const [tab, setTab] = useState(0);
  const subscribed = useApp((s) => s.subscribed);
  const set = useApp((s) => s.set);
  const vids = VIDEOS.filter((v) => tab === 0 || (tab === 1 && v.kind === 'b') || (tab === 2 && v.kind === 'h') || (tab === 3 && v.kind === 'l'));

  const book = () =>
    openSheet(
      <View>
        <T v="h3" style={{ marginTop: 4 }}>Book: Madhubani for beginners</T>
        <T v="sm" style={{ marginBottom: 12 }}>4 Sundays from 3 Jan 2027, 10–11:30 AM IST, online. ₹2,400 goes to Ananya Devi.</T>
        <Button title="Book for ₹2,400" onPress={() => { closeSheet(); toast('Booked. A calendar invite is on its way.'); }} />
      </View>,
    );

  return (
    <Screen>
      <Header back={false} title="Learn" sub="Masterclasses & art tutorials" />
      <Body>
        <Row gap={8} style={[ui.inp, { height: 44, paddingVertical: 0 }]}>
          <Icon name="search" size={16} color={colors.mute} />
          <TextInput placeholder="Learn a traditional craft" placeholderTextColor={colors.mute} style={{ flex: 1, fontSize: 14, color: colors.ink }} accessibilityLabel="Search classes" />
        </Row>
        <View style={{ marginTop: 12 }}>
          <Hero src={IMG.learn_hero} tag="Live recording" play title="Pochampally Ikat: the art of resist dyeing (8-part masterclass)" sub="Watch artisans teach · ★ 4.9 (1.2k learners)" onPress={() => openVideo('Pochampally Ikat: the art of resist dyeing')} />
        </View>
        <View style={{ marginTop: 10 }}><UnderlineTabs items={TABS} value={tab} onChange={setTab} /></View>
        <View style={{ gap: 10, marginTop: 10 }}>
          {vids.map((v) => (
            <Pressable key={v.title} onPress={() => (v.kind === 'l' ? openLive() : openVideo(v.title))} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Image source={IMG[v.img]} style={{ width: 84, height: 50, borderRadius: 8 }} />
              <View style={{ flex: 1 }}>
                <T v="sm" red>{v.label}:</T>
                <T v="sm" bold>{v.title}</T>
                <T v="xs" mute>{v.meta}</T>
              </View>
            </Pressable>
          ))}
        </View>
        <T v="h3">Book a class</T>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar src={IMG.ananya_av} />
          <View style={{ flex: 1 }}><T v="sm" bold>Madhubani for beginners</T><T v="xs" mute>4 Sundays · online · ₹2,400</T></View>
          <Button small title="Book" onPress={book} />
        </Card>
        <Button kind="outline" title={subscribed ? 'Subscribed · thank you' : 'Subscribe to support artisan teachers'} onPress={() => { set({ subscribed: true }); toast('Thank you for supporting artisan teachers'); }} style={{ marginTop: 14 }} />
        <T v="sm" style={{ textAlign: 'center', marginTop: 12 }}><LinkText onPress={() => router.push('/share/ananya')}>Learn & share on socials</LinkText></T>
      </Body>
    </Screen>
  );
}
