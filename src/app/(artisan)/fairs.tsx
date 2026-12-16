import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { openStallMap } from '@/components/MelaParts';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Button, Card, Col, Heading, Header, Hero, List, ListRow, Pill, Screen, T, Thumb } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { melaImg } from '@/components/MeetParts';
import { isUpcoming, melaDates, MELAS_BUNDLED } from '@/data/melas';
import { useT } from '@/i18n';
import { config } from '@/services/config';
import { useApp } from '@/store/app';

/** Artisan's fairs and classes: announce a stall, see upcoming melas, run classes. */
export default function Fairs() {
  const t = useT();
  const myClasses = useApp((s) => s.myClasses);
  const stage = { asked: t('clsAsked'), venue: t('clsVenue'), open: t('clsOpen'), done: t('clsDone') };
  // The demo shows a sample stall; a real artisan sees the next mela, with no stall until they announce one.
  const next = MELAS_BUNDLED.filter(isUpcoming)[0];
  return (
    <Screen>
      <Header back={false} title={t('melas')} info={INFO.melas} right={<LangChip />} />
      <Body>
        {config.demoMode ? (
          <Hero src={IMG.mela_hero} h="hero" title="Surajkund Crafts Mela" sub="1–15 Feb · your stall 24" onPress={() => openStallMap('Surajkund Crafts Mela')} />
        ) : next ? (
          <Hero src={melaImg(next)} h="hero" title={next.name} sub={`${next.place} · ${melaDates(next)}`} onPress={() => openStallMap(next.name)} />
        ) : null}
        <Button icon="mega" title="Announce my stall" onPress={() => openNotifyFollowers(config.demoMode ? 'Visit me at Surajkund, stall 24' : next ? `Visit my stall at ${next.name}` : 'Visit my stall')} />
        <Heading text={t('classes')} info={INFO.organizeClass} />
        <Card tone="tint" row onPress={() => router.push('/class/new')}>
          <Thumb src={IMG.meet_hero} />
          <Col gap="xxs" style={st.grow}>
            <T v="headline">{t('clsOrganize')}</T>
            <T v="subhead" tone="mute" numberOfLines={2}>{t('clsStep2')} · {t('clsStep3')}</T>
          </Col>
        </Card>
        {myClasses.length > 0 && (
          <List>
            {myClasses.map((c, i) => (
              <ListRow key={c.id} icon="book" title={c.title} sub={c.when ? `${c.when} · ${c.booked}/${c.seats} ${t('clsBooked')}` : c.city}
                right={<Pill text={stage[c.stage]} kind={c.stage === 'open' ? 'solid' : 'tint'} />} last={i === myClasses.length - 1}
                onPress={() => router.push(`/class/${c.id}`)} />
            ))}
          </List>
        )}
        <Heading text="Upcoming melas" />
        {MELAS_BUNDLED.filter(isUpcoming).slice(0, 4).map((m) => (
          <Card key={m.id} row onPress={() => openStallMap(m.name)}>
            <Thumb src={melaImg(m)} />
            <Col gap="xxs" style={st.grow}><T v="headline" numberOfLines={2}>{m.name}</T><T v="subhead" tone="mute">{melaDates(m)}</T></Col>
          </Card>
        ))}
        <List>
          <ListRow icon="mega" title="Go live" chevron last onPress={() => openNotifyFollowers('I am live now, come watch')} />
        </List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
