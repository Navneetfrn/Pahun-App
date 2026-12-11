import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { LangChip } from '@/components/SettingsScreen';
import { Avatar, Body, Button, Card, Col, Header, List, ListRow, Photo, Pill, Row, Screen, Stat, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, FOLLOWERS } from '@/data/sample';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { size, space } from '@/theme';

/**
 * The artisan's own page, like a social profile: follower count and list, and a big
 * "Notify followers" action that pushes an update to every follower's phone.
 */
export default function Followers() {
  const t = useT();
  const name = useApp((s) => s.displayName) || ARTISANS.ananya.name;
  const sent = useApp((s) => s.sentUpdates);
  const [tab, setTab] = useState(0);
  const me = ARTISANS.ananya;
  const fmt = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <Screen>
      <Header back={false} title={t('followers')} info={INFO.followers} right={<LangChip />} />
      <Body>
        <View>
          <Photo src={IMG[me.img]} h="cover" />
          <View style={st.avatar}><Avatar src={IMG[me.av]} size="xl" ring /></View>
        </View>
        <Col gap="xxs" style={st.name}>
          <T v="title1">{name}</T>
          <Pill text="Verified" icon="badge" />
        </Col>
        <Row gap="sm">
          <Stat value={me.followers} label={t('followers')} onPress={() => setTab(0)} />
          <Stat value="31" label="Shares this week" />
          <Stat value={String(sent.length)} label="Updates" onPress={() => setTab(1)} />
        </Row>
        <Button icon="bell" title={t('notify')} onPress={() => openNotifyFollowers()} />
        <Button kind="outline" icon="eye" title="See my public page" onPress={() => router.push(`/artisan/${me.id}`)} />

        <UnderlineTabs items={[t('followers'), 'Sent updates']} value={tab} onChange={setTab} />
        {tab === 0 ? (
          <List>
            {FOLLOWERS.map((f, i) => (
              <ListRow key={f.patron.name} img={IMG[f.patron.av]} title={f.patron.name} sub={`${f.shares} shares · since ${f.since}`} last={i === FOLLOWERS.length - 1}
                right={<Button small kind="soft" icon="heart" title="Thank" onPress={() => router.push({ pathname: '/thanks', params: { patron: f.patron.name } })} />} />
            ))}
          </List>
        ) : (
          <List>
            {sent.map((u, i) => <ListRow key={u.id} icon="bell" title={u.text} sub={`${fmt(u.at)} · ${u.reached.toLocaleString('en-IN')} reached`} last={i === sent.length - 1} />)}
          </List>
        )}
        <Card tone="panel"><T v="footnote" tone="mute">Sample followers until launch</T></Card>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  avatar: { position: 'absolute', left: space.lg, bottom: -size.avatarXl / 2 },
  name: { marginTop: size.avatarXl / 2 - space.sm },
});
