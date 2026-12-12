import { useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LangChip } from '@/components/SettingsScreen';
import { openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Col, Heading, Header, HItem, HScroll, List, ListRow, Note, Pill, Row, Screen, T, Thumb } from '@/components/ui';
import type { IconName } from '@/components/Icon';
import { Icon } from '@/components/Icon';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { craftById } from '@/data/crafts';
import { ARTISANS, MELAS } from '@/data/sample';
import { LANGS, useT } from '@/i18n';
import { config } from '@/services/config';
import { setConnection } from '@/services/network';
import { useApp } from '@/store/app';
import { colors, size } from '@/theme';

type Guide = { id: string; icon: IconName; title: string; sub: string; steps: string[]; link?: [string, string] };

/**
 * Short how-to guides for artisans. Each will get a short video in the artisan's own language;
 * until then the steps are written out. Scheme details are summaries: always link to the official page.
 */
const GUIDES: Guide[] = [
  {
    id: 'stall', icon: 'store', title: 'Get a stall at a mela', sub: 'Dilli Haat, Surajkund and other government melas',
    steps: [
      'Get your Pehchan artisan card from the Development Commissioner (Handicrafts). Most government melas ask for it.',
      'Look for upcoming marketing events on the Indian Handicrafts portal and apply online before the last date.',
      'Keep your Aadhaar, bank details and a few good photos of your work ready.',
      'Once you get a stall, tell your followers from the Melas tab so they come and meet you.',
    ],
    link: ['Indian Handicrafts portal', 'https://indian.handicrafts.gov.in'],
  },
  {
    id: 'bank', icon: 'bank', title: 'Open a bank account', sub: 'Needed to get paid for every sale',
    steps: [
      'Go to any bank branch or bank mitra near you with your Aadhaar card and a photo.',
      'Ask for a zero-balance savings account under PM Jan Dhan Yojana. It costs nothing to open.',
      'Link your mobile number so you get a message for every payment.',
      'Add the account in Pahun under Profile, Payouts. Your sales money goes straight there.',
    ],
  },
  {
    id: 'sell', icon: 'trend', title: 'Sell your work online', sub: 'Price it, describe it, ship it',
    steps: [
      'Price each piece for your material, your days of work and packing. Do not sell below cost.',
      'Write a short story: what it is, how you made it, and what the patterns mean.',
      'Say if it is ready to ship or made to order, and how many days you need.',
      'Pahun books the courier. You only pack it well and hand it over.',
    ],
  },
  {
    id: 'show', icon: 'cam', title: 'Photograph and showcase your work', sub: 'Good photos sell more',
    steps: [
      'Take photos in daylight near a window or outside in the shade. No flash.',
      'Use a plain wall or cloth behind the piece.',
      'Take one photo of the full piece, one close-up of the detail, and one of you making it.',
      'A short video of your hands at work helps patrons trust and remember you.',
    ],
  },
  {
    id: 'scheme', icon: 'award', title: 'Government help for artisans', sub: 'PM Vishwakarma: training, toolkit, loans',
    steps: [
      'PM Vishwakarma is for traditional artisans and craftspeople who work with their hands and tools.',
      'It gives skill training with a daily stipend, a toolkit grant, and loans without collateral.',
      'Register at a Common Service Centre (CSC) near you with your Aadhaar and bank account.',
      'Ask your local panchayat or the Pahun team if you need help with the form.',
    ],
    link: ['PM Vishwakarma official page', 'https://pmvishwakarma.gov.in'],
  },
];

const CIRCLES = [
  { id: 'women', title: 'Women artisans circle', sub: 'Share orders, childcare and travel to melas' },
  { id: 'painters', title: 'Painters of Bihar and Odisha', sub: 'Madhubani, Pattachitra and more' },
  { id: 'first', title: 'First-time sellers', sub: 'Ask anything about selling online' },
  { id: 'mela', title: 'Mela travel group', sub: 'Plan trips and share stall costs' },
];

function GuideSheet({ g }: { g: Guide }) {
  const lang = useApp((s) => s.artisanLang);
  return (
    <>
      <Row><Icon name={g.icon} color={colors.red} /><T v="title3" style={st.grow}>{g.title}</T></Row>
      <Note tone="panel"><T v="footnote">Short video in {LANGS[lang].n}: coming soon</T></Note>
      <Col gap="sm">
        {g.steps.map((s, i) => (
          <Row key={s} align="flex-start" gap="sm"><Pill text={String(i + 1)} /><T v="callout" style={st.grow}>{s}</T></Row>
        ))}
      </Col>
      {g.link && <Button kind="outline" icon="link" title={g.link[0]} onPress={() => Linking.openURL(g.link![1])} />}
    </>
  );
}

/**
 * Artisan Explore: a support hub, not the patron craft catalogue. How-to guides (melas, bank
 * account, selling, photos, schemes), upcoming melas, artisan circles, and fellow artisans to follow.
 */
export default function ArtisanExplore() {
  const t = useT();
  const connections = useApp((s) => s.connections);
  const toggleConnection = useApp((s) => s.toggleConnection);
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const peers = config.demoMode ? Object.values(ARTISANS).filter((a) => a.id !== 'ananya') : [];

  return (
    <Screen>
      <Header back={false} title={t('explore')} right={<LangChip />} />
      <Body>
        <Heading text={t('guides')} />
        <HScroll>
          {GUIDES.map((g) => (
            <HItem key={g.id}>
              <Card tone="panel" onPress={() => openSheet(<GuideSheet g={g} />)}>
                <Icon name={g.icon} color={colors.red} size={size.icon} />
                <T v="headline" numberOfLines={2}>{g.title}</T>
                <T v="footnote" tone="mute" numberOfLines={2}>{g.sub}</T>
                <Row gap="xs"><Icon name="play" size={size.iconSm} color={colors.mute} /><T v="caption" tone="mute">Video soon</T></Row>
              </Card>
            </HItem>
          ))}
        </HScroll>

        <Heading text="Melas coming up" info={INFO.melas} />
        {MELAS.upcoming.slice(0, 2).map((m) => (
          <Card key={m.name} row onPress={() => openSheet(<GuideSheet g={GUIDES[0]} />)}>
            <Thumb src={IMG[m.img]} />
            <Col gap="xxs" style={st.grow}>
              <T v="headline" numberOfLines={2}>{m.name}</T>
              <T v="subhead" tone="mute">{m.dates} · How to get a stall</T>
            </Col>
          </Card>
        ))}
        <Button kind="outline" icon="store" title="See all melas" onPress={() => router.navigate('/fairs')} />

        <Heading text={t('circles')} info={INFO.peers} />
        <List>
          {CIRCLES.map((c, i) => (
            <ListRow key={c.id} icon="users" title={c.title} sub={c.sub} last={i === CIRCLES.length - 1}
              right={<Button small kind={joined[c.id] ? 'soft' : 'outline'} icon={joined[c.id] ? 'check' : undefined} title={joined[c.id] ? 'Joined' : 'Join'}
                onPress={() => {
                  if (!config.demoMode) return toast('Circles start soon. We will tell you when this one opens.');
                  setJoined({ ...joined, [c.id]: !joined[c.id] });
                  if (!joined[c.id]) toast('Joined. You can ask and help here.');
                }} />} />
          ))}
        </List>

        <Heading text="Artisans to follow" info={INFO.peers} />
        {peers.length > 0 ? (
          <List>
            {peers.map((a, i) => (
              <ListRow key={a.id} img={IMG[a.av]} title={a.name} sub={`${craftById(a.craft)?.name} · ${a.state}`} last={i === peers.length - 1}
                right={<Button small kind={connections[a.id] ? 'soft' : 'primary'} icon={connections[a.id] ? 'check' : 'plus'} title={connections[a.id] ? 'Following' : 'Follow'}
                  onPress={() => { toggleConnection(a.id); setConnection(a.id, !connections[a.id]).catch(() => null); }} />} />
            ))}
          </List>
        ) : (
          <Card tone="panel"><T v="footnote" tone="mute">Fellow artisans on Pahun will show here, so you can follow and help each other.</T></Card>
        )}
        {config.demoMode && <Card tone="panel"><T v="footnote" tone="mute">Sample circles and artisans until launch</T></Card>}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
