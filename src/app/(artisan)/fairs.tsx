import { StyleSheet } from 'react-native';
import { openStallMap } from '@/components/MelaParts';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Button, Card, Col, Field, Heading, Header, Hero, List, ListRow, Screen, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { MELAS } from '@/data/sample';
import { useT } from '@/i18n';

function openClass() {
  openSheet(
    <>
      <T v="title3">Create a class</T>
      <Field label="Title" defaultValue="Madhubani for beginners" />
      <Field label="Price per seat (₹)" defaultValue="2400" keyboardType="number-pad" />
      <Button title="Publish class" onPress={() => { closeSheet(); toast('Class published'); }} />
    </>,
  );
}

/** Artisan's fairs and classes: announce a stall, see upcoming melas, run classes. */
export default function Fairs() {
  const t = useT();
  return (
    <Screen>
      <Header back={false} title={t('melas')} info={INFO.melas} right={<LangChip />} />
      <Body>
        <Hero src={IMG.mela_hero} h="hero" title="Surajkund Crafts Mela" sub="1–15 Feb · your stall 24" onPress={() => openStallMap('Surajkund Crafts Mela')} />
        <Button icon="mega" title="Announce my stall" onPress={() => openNotifyFollowers('Visit me at Surajkund, stall 24')} />
        <Heading text="Upcoming melas" />
        {MELAS.upcoming.map((m) => (
          <Card key={m.name} row onPress={() => openStallMap(m.name)}>
            <Thumb src={IMG[m.img]} />
            <Col gap="xxs" style={st.grow}><T v="headline" numberOfLines={2}>{m.name}</T><T v="subhead" tone="mute">{m.dates}</T></Col>
          </Card>
        ))}
        <Heading text="Classes" />
        <List>
          <ListRow icon="book" title="Create a class" chevron onPress={openClass} />
          <ListRow icon="mega" title="Go live" chevron last onPress={() => openNotifyFollowers('I am live now, come watch')} />
        </List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
