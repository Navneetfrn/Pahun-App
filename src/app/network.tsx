import { useState } from 'react';
import { View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Foot, Header, Pill, Row, Screen, T, UnderlineTabs } from '@/components/ui';
import { IMG } from '@/data/images';
import { PATRONS } from '@/data/sample';
import { colors } from '@/theme';

export default function Network() {
  const [tab, setTab] = useState(0);
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const lists = [PATRONS.slice(0, 4), [PATRONS[4], PATRONS[3], PATRONS[1]]];
  return (
    <Screen>
      <Header title="Patron network" sub="Community supporters" />
      <Body>
        <Card style={{ backgroundColor: colors.panel, alignItems: 'center' }}>
          <T bold red style={{ fontSize: 34, lineHeight: 40 }}>4,820</T>
          <T>Patrons amplifying art</T>
          <Row style={{ borderTopWidth: 1, borderTopColor: colors.line, marginTop: 10, paddingTop: 10, alignSelf: 'stretch' }}>
            <View style={{ flex: 1, alignItems: 'center' }}><T bold style={{ fontSize: 17 }}>124K</T><T v="xs" mute>Total social reach</T></View>
            <View style={{ flex: 1, alignItems: 'center', borderLeftWidth: 1, borderLeftColor: colors.line }}><T bold style={{ fontSize: 17 }}>₹8.4L</T><T v="xs" mute>Raised for artisans</T></View>
          </Row>
        </Card>
        <View style={{ marginTop: 10 }}><UnderlineTabs items={['Top amplifiers', 'Recent supporters', 'City chapters']} value={tab} onChange={setTab} /></View>
        <View style={{ gap: 10, marginTop: 10 }}>
          {tab < 2
            ? lists[tab].map((p) => (
                <Card key={p.name} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Avatar src={IMG[p.av]} />
                  <View style={{ flex: 1, gap: 2 }}><T bold>{p.name}</T><Pill text={p.badge} kind="panel" /><T v="xs" mute>{p.text} · {p.city}</T></View>
                </Card>
              ))
            : ([['Bengaluru', 820, 'Meet on 13 Dec'], ['Delhi', 760, 'Dilli Haat walk'], ['Mumbai', 610, 'Kala Ghoda, Jan'], ['Hyderabad', 340, 'Ikat weavers visit']] as const).map(([c, n, m]) => (
                <Card key={c} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                  <Icon name="pin" />
                  <View style={{ flex: 1 }}><T bold>{c} chapter</T><T v="xs" mute>{n} patrons · {m}</T></View>
                  <Button small kind={joined[c] ? 'ghost' : 'outline'} title={joined[c] ? 'Joined' : 'Join'} onPress={() => setJoined({ ...joined, [c]: true })} />
                </Card>
              ))}
        </View>
        <T v="xs" mute style={{ marginTop: 8 }}>Sample community figures.</T>
      </Body>
      <Foot><Button flex title="Invite a friend to become a patron" onPress={async () => { await Clipboard.setStringAsync('https://pahun.in/invite'); toast('Copied pahun.in/invite'); }} /></Foot>
    </Screen>
  );
}
