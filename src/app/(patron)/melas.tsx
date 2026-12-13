import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { openLive } from '@/components/media';
import { openStallMap } from '@/components/MelaParts';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Chip, Col, Field, Heading, Header, Hero, IconButton, List, ListRow, Row, Screen, Segmented, T, Thumb, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, CITIES, MELAS } from '@/data/sample';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

function inviteArtisan(city: string) {
  openSheet(
    <>
      <T v="title3">Invite an artisan</T>
      <Field label="City" defaultValue={city} />
      <Field label="Craft" placeholder="Pattachitra" />
      <Button title="Send request" onPress={() => { closeSheet(); toast('Request sent'); }} />
    </>,
  );
}

export default function Melas() {
  const [seg, setSeg] = useState(0);
  const [mTab, setMTab] = useState(0);
  const [city, setCity] = useState('Bengaluru');
  const reserved = useApp((s) => s.reserved);
  const reminders = useApp((s) => s.reminders);
  const flip = useApp((s) => s.flip);

  const c = CITIES[city];
  const r = !!reserved[city];
  const list = mTab === 0 ? MELAS.ongoing : mTab === 1 ? MELAS.upcoming : null;

  return (
    <Screen>
      <Header back={false} title={seg ? 'City meets' : 'Melas'} info={seg ? INFO.cityMeets : INFO.melas} />
      <Body>
        <Segmented items={['Melas', 'City meets']} value={seg} onChange={setSeg} />
        {seg === 1 ? (
          <>
            <Row wrap gap="sm">{Object.keys(CITIES).map((k) => <Chip key={k} text={k} on={k === city} onPress={() => setCity(k)} />)}</Row>
            <Hero src={IMG.meet_hero} h="hero" title={`Meet the makers · ${city}`} sub={`Sun 13 Dec · ${c.venue}`} />
            <Card>
              <T v="callout">{c.featuring}</T>
              <T v="subhead" tone="mute">{c.attending + (r ? 1 : 0)} going</T>
              <Button kind={r ? 'soft' : 'primary'} title={r ? 'Pass reserved' : 'Reserve free pass'} onPress={() => { if (flip('reserved', city)) toast('Pass reserved'); }} />
            </Card>
            <Heading text="Artisans travelling" />
            <List>
              <ListRow img={IMG.rameshwar_av} title="Rameshwar Lal → Mumbai" sub="18–20 Dec" />
              <ListRow img={IMG.sita_av} title="Sita Bai → Pune" sub="22–24 Dec" last />
            </List>
            <Button kind="outline" title="Invite an artisan" onPress={() => inviteArtisan(city)} />
          </>
        ) : (
          <>
            <Hero src={IMG.mela_hero} h="hero" title="Surajkund Crafts Mela" sub="1–15 Feb 2027 · 38 artisans" onPress={() => openStallMap('Surajkund Crafts Mela')} />
            <UnderlineTabs items={['Now', 'Upcoming', 'Stalls']} value={mTab} onChange={setMTab} />
            {list
              ? list.map((m) => (
                  <Card key={m.name + m.dates} row onPress={() => openStallMap(m.name)}>
                    <Thumb src={IMG[m.img]} />
                    <Col gap="xxs" style={st.grow}>
                      <T v="headline" numberOfLines={2}>{m.name}</T>
                      <T v="subhead" tone="mute">{m.dates}</T>
                    </Col>
                    <IconButton name="bell" label="Remind me" color={reminders[m.name] ? colors.red : colors.ink} onPress={() => toast(flip('reminders', m.name) ? 'Reminder set' : 'Reminder removed')} />
                  </Card>
                ))
              : (
                <List>
                  {([['ananya', 'Stall 24 · Surajkund'], ['rameshwar', 'Stall B-42 · Surajkund'], ['sita', 'Stall 7 · Shilpgram']] as const).map(([k, s], i) => (
                    <ListRow key={k} img={IMG[ARTISANS[k].av]} title={ARTISANS[k].name} sub={s} chevron last={i === 2} onPress={() => router.push(`/artisan/${k}`)} />
                  ))}
                </List>
              )}
            <Card row tone="tint" onPress={openLive}>
              <Avatar src={IMG.ananya_live} size="sm" />
              <T v="headline" style={st.grow}>Ananya is live at stall 24</T>
            </Card>
          </>
        )}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
