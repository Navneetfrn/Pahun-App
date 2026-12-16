import { useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { toast } from '@/components/overlay';
import { Body, Button, Foot, Header, List, ListRow, Pill, Row, Screen, Stat, T, UnderlineTabs } from '@/components/ui';
import { IMG } from '@/data/images';
import { PATRONS } from '@/data/sample';
import { config } from '@/services/config';

/** The demo's patron network. Its numbers are made up, so a real build shows a short note instead. */
export default function Network() {
  if (!config.demoMode) return <ComingSoon />;
  return <DemoNetwork />;
}

function ComingSoon() {
  return (
    <Screen>
      <Header title="Patron network" />
      <Body>
        <T v="callout" tone="mute">City patron groups open once enough patrons are on Pahun.</T>
      </Body>
    </Screen>
  );
}

function DemoNetwork() {
  const [tab, setTab] = useState(0);
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const lists = [PATRONS.slice(0, 4), [PATRONS[4], PATRONS[3], PATRONS[1]]];
  const chapters = [['Bengaluru', '820'], ['Delhi', '760'], ['Mumbai', '610'], ['Hyderabad', '340']] as const;
  return (
    <Screen>
      <Header title="Patron network" />
      <Body>
        <Row gap="sm">
          <Stat value="4,820" label="Patrons" />
          <Stat value="124K" label="Reach" />
          <Stat value="₹8.4L" label="Raised" />
        </Row>
        <UnderlineTabs items={['Top sharers', 'Recent', 'Chapters']} value={tab} onChange={setTab} />
        <List>
          {tab < 2
            ? lists[tab].map((p, i) => <ListRow key={p.name} img={IMG[p.av]} title={p.name} sub={p.city} right={<Pill text={p.badge} kind="panel" />} last={i === lists[tab].length - 1} />)
            : chapters.map(([c, n], i) => (
                <ListRow key={c} icon="pin" title={c} sub={`${n} patrons`} last={i === chapters.length - 1}
                  right={<Button small kind={joined[c] ? 'soft' : 'outline'} title={joined[c] ? 'Joined' : 'Join'} onPress={() => setJoined({ ...joined, [c]: true })} />} />
              ))}
        </List>
      </Body>
      <Foot><Button flex title="Invite a friend" icon="plus" onPress={async () => { await Clipboard.setStringAsync('https://pahun.in/invite'); toast('Invite link copied'); }} /></Foot>
    </Screen>
  );
}
