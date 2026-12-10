import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { Icon } from '@/components/Icon';
import { openLive } from '@/components/media';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Chip, Field, Foot, Header, Hero, IconButton, List, ListRow, Note, Row, Screen, Segmented, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, CITIES, MELAS } from '@/data/sample';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

function stallMap(name: string) {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>{name}</T>
      <T v="sm" bold style={{ marginBottom: 6 }}>Stall map</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {Array.from({ length: 32 }, (_, i) => {
          const p = i === 13 || i === 23;
          return <View key={i} style={{ width: '11.5%', aspectRatio: 1, borderRadius: 4, backgroundColor: p ? colors.red : colors.line, alignItems: 'center', justifyContent: 'center' }}>{p && <T v="xs" style={{ color: colors.onRed }}>P</T>}</View>;
        })}
      </View>
      <T v="xs" mute style={{ marginVertical: 8 }}>P = Pahun artisans (stall 24 and B-42). Gate 1 is at the top left.</T>
      <Button title="RSVP & add to calendar" onPress={() => { closeSheet(); toast('RSVP saved. Directions sent to your phone.'); }} />
    </View>,
  );
}

function inviteArtisan(city: string) {
  openSheet(
    <View>
      <T v="h3" style={{ marginTop: 4 }}>Invite an artisan</T>
      <Field label="Your city" defaultValue={city} />
      <Field label="Craft you'd like" placeholder="e.g. Pattachitra" />
      <Field label="For" placeholder="Community meet, corporate workshop or school visit" />
      <Button title="Send request" onPress={() => { closeSheet(); toast('Thank you. Our team will be in touch.'); }} />
    </View>,
  );
}

export default function Melas() {
  const [seg, setSeg] = useState(0);
  const [mTab, setMTab] = useState(0);
  const [city, setCity] = useState('Bengaluru');
  const reserved = useApp((s) => s.reserved);
  const reminders = useApp((s) => s.reminders);
  const flip = useApp((s) => s.flip);
  const segCtl = <Segmented items={['Melas & festivals', 'City meets']} value={seg} onChange={setSeg} style={{ marginBottom: 12 }} />;

  if (seg === 1) {
    const c = CITIES[city];
    const r = !!reserved[city];
    return (
      <Screen>
        <Header back={false} title="City meets" sub="Meet the makers" right={<NotifButton />} />
        <Body>
          {segCtl}
          <T bold style={{ marginBottom: 6 }}>Artisans visiting your city:</T>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>{Object.keys(CITIES).map((k) => <Chip key={k} text={k} on={k === city} onPress={() => setCity(k)} />)}</Row>
          <Card style={{ padding: 0, overflow: 'hidden', marginTop: 12 }}>
            <Hero src={IMG.meet_hero} rounded={false} title={`Patron meet & craft demonstration · ${city}`} sub={`Featuring ${c.featuring}\nSunday, 13 Dec · 11 AM – 3 PM · ${c.venue}`} />
            <View style={{ padding: 12, gap: 8 }}>
              <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="cal" size={16} /><T v="sm" style={{ flex: 1 }}>Live demonstration, interactive story session and private viewing.</T></Row>
              <Row gap={8}><Icon name="home" size={16} /><T v="sm">Host: {c.host}</T></Row>
              <Row gap={8}><Icon name="users" size={16} /><T v="sm">{c.attending + (r ? 1 : 0)} patrons attending</T></Row>
              <Button kind={r ? 'ghost' : 'primary'} title={r ? 'Pass reserved · see you there' : 'Reserve free pass & meet artisan'} onPress={() => { if (flip('reserved', city)) toast('Free pass reserved. Show the QR at the door.'); }} />
            </View>
          </Card>
          <T v="h3">Artisan travel schedule</T>
          <List>
            <ListRow img={IMG.rameshwar_av} title="Rameshwar Lal (Jaipur blue pottery) → Mumbai" sub="18–20 Dec, Artisans Centre" />
            <ListRow img={IMG.sita_av} title="Sita Bai (Warli painting) → Pune" sub="22–24 Dec, community meet" last />
          </List>
          <Button kind="outline" title="Invite an artisan to your city or workplace" onPress={() => inviteArtisan(city)} style={{ marginTop: 12 }} />
        </Body>
      </Screen>
    );
  }

  const list = mTab === 0 ? MELAS.ongoing : mTab === 1 ? MELAS.upcoming : null;
  return (
    <Screen>
      <Header back={false} title="Melas & festivals" sub="Live cultural hub" />
      <Body>
        {segCtl}
        <T bold style={{ marginBottom: 8 }}>Craft melas & cultural exhibitions</T>
        <Hero src={IMG.mela_hero} height={170} title="Surajkund International Crafts Mela · Faridabad" sub={'1–15 Feb 2027 · Stall no. B-42\n38 Pahun artisans exhibiting'} />
        <Segmented items={['Ongoing melas', 'Upcoming festivals', 'Artisan stalls']} value={mTab} onChange={setMTab} style={{ marginTop: 10 }} />
        <View style={{ gap: 10, marginTop: 10 }}>
          {list
            ? list.map((m) => (
                <Card key={m.name + m.dates} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Image source={IMG[m.img]} style={{ width: 64, height: 52, borderRadius: 8 }} />
                  <View style={{ flex: 1 }}>
                    <T v="sm" bold>{m.name}</T>
                    <T v="xs" mute>{m.dates} · {m.text}</T>
                    <Pressable onPress={() => stallMap(m.name)}><T v="xs" red bold>View stall map & RSVP</T></Pressable>
                  </View>
                  <IconButton name="bell" label="Remind me" color={reminders[m.name] ? colors.red : colors.ink} onPress={() => toast(flip('reminders', m.name) ? 'We will remind you before it starts' : 'Reminder removed')} />
                </Card>
              ))
            : ([['ananya', 'Stall 24 · Surajkund'], ['rameshwar', 'Stall B-42 · Surajkund'], ['sita', 'Stall 7 · Shilpgram']] as const).map(([k, s]) => (
                <Card key={k} onPress={() => router.push(`/artisan/${k}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Avatar src={IMG[ARTISANS[k].av]} />
                  <View style={{ flex: 1 }}><T v="sm" bold>{ARTISANS[k].name}</T><T v="xs" mute>{s}</T></View>
                  <Icon name="right" size={16} color={colors.mute} />
                </Card>
              ))}
        </View>
        <Note onPress={openLive} style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar src={IMG.ananya_live} size={32} />
          <T v="sm" style={{ flex: 1 }}><T v="sm" bold>Ananya Devi</T> is live at Surajkund stall 24. Tap to watch her live painting demonstration!</T>
        </Note>
        <T v="xs" mute style={{ marginTop: 8 }}>Fair dates are planning dates; confirm with organisers.</T>
      </Body>
      <Foot inTabs><Button flex title="Plan your visit · get stall map" onPress={() => stallMap('Surajkund International Crafts Mela')} /></Foot>
    </Screen>
  );
}
