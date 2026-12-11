import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/Icon';
import { openLive, openVideo } from '@/components/media';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Col, Heading, Header, Hero, List, ListRow, Row, Screen, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { VIDEOS } from '@/data/sample';
import { useApp } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const TABS = ['All', 'Beginner', 'History', 'Live'];

export default function Learn() {
  const [tab, setTab] = useState(0);
  const subscribed = useApp((s) => s.subscribed);
  const set = useApp((s) => s.set);
  const vids = VIDEOS.filter((v) => tab === 0 || (tab === 1 && v.kind === 'b') || (tab === 2 && v.kind === 'h') || (tab === 3 && v.kind === 'l'));

  const book = () =>
    openSheet(
      <>
        <T v="title3">Madhubani for beginners</T>
        <T v="body">4 Sundays from 3 Jan · online</T>
        <T v="price">₹2,400</T>
        <Button title="Book" onPress={() => { closeSheet(); toast('Booked. Invite sent.'); }} />
      </>,
    );

  return (
    <Screen>
      <Header back={false} title="Learn" info={INFO.captions} />
      <Body>
        <Row gap="sm" style={st.search}>
          <Icon name="search" size={size.iconSm} color={colors.mute} />
          <TextInput placeholder="Learn a craft" placeholderTextColor={colors.mute} maxFontSizeMultiplier={maxFontScale} style={st.searchInput} accessibilityLabel="Search classes" />
        </Row>
        <Hero src={IMG.learn_hero} h="hero" tag="Masterclass" play title="Pochampally Ikat dyeing" sub="8 parts · ★ 4.9" onPress={() => openVideo('Pochampally Ikat dyeing')} />
        <UnderlineTabs items={TABS} value={tab} onChange={setTab} />
        <List>
          {vids.map((v, i) => (
            <ListRow key={v.title} img={IMG[v.img]} title={v.title} sub={v.meta} chevron last={i === vids.length - 1} onPress={() => (v.kind === 'l' ? openLive() : openVideo(v.title))} />
          ))}
        </List>
        <Heading text="Book a class" />
        <Card row>
          <Avatar src={IMG.ananya_av} />
          <Col gap="xxs" style={st.grow}><T v="headline">Madhubani basics</T><T v="subhead" tone="mute">Online · ₹2,400</T></Col>
          <Button small title="Book" onPress={book} />
        </Card>
        <Button kind="outline" title={subscribed ? 'Subscribed' : 'Support artisan teachers'} onPress={() => { set({ subscribed: true }); toast('Thank you!'); }} />
        <Button kind="soft" icon="share" title="Share a class" onPress={() => router.push('/share/ananya')} />
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  search: { minHeight: size.input, paddingHorizontal: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  searchInput: { ...type.body, flex: 1, minHeight: size.input },
});
