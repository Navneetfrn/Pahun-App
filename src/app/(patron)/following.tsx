import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { ImpactChart } from '@/components/ImpactChart';
import { toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Col, Heading, Header, List, ListRow, Photo, Pill, Row, Screen, Stat, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS, UPDATES, craftById } from '@/data/sample';
import { setFollow } from '@/services/notifications';
import { useApp } from '@/store/app';
import { size, space } from '@/theme';

const KIND_LABEL = { work: 'New work', fair: 'At a mela', live: 'Live', class: 'Class' } as const;
const STEPS = ['Paid', 'Being made', 'Shipped', 'Confirm', 'Done'];

/**
 * The patron's own page, like a social profile: who they follow, updates from those
 * artisans (with Support and Share), their sharing impact and their orders.
 */
export default function Following() {
  const name = useApp((s) => s.displayName) || 'Patron';
  const follows = useApp((s) => s.follows);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const orders = useApp((s) => s.patronOrders);
  const [tab, setTab] = useState(0);
  const followed = Object.values(ARTISANS).filter((a) => follows[a.id]);
  const feed = UPDATES.filter((u) => follows[u.artisan]);

  return (
    <Screen>
      <Header back={false} title="Following" info={INFO.following} right={<NotifButton />} />
      <Body>
        <Row>
          <Avatar src={IMG.maya} size="xl" />
          <Col gap="xxs" style={st.grow}>
            <T v="title1">{name}</T>
            <Pill text="Heritage guardian" icon="award" />
          </Col>
        </Row>
        <Row gap="sm">
          <Stat value={String(followed.length)} label="Following" onPress={() => setTab(1)} />
          <Stat value="12" label="Shares" />
          <Stat value="24.8k" label="Reached" onPress={() => setTab(2)} />
        </Row>

        <UnderlineTabs items={['Updates', 'Artisans', 'Impact', 'Orders']} value={tab} onChange={setTab} />

        {tab === 0 && (
          feed.length ? feed.map((u) => {
            const a = ARTISANS[u.artisan];
            return (
              <Card key={u.id} flush>
                <Row style={st.feedHead}>
                  <Avatar src={IMG[a.av]} size="sm" />
                  <Col gap="xxs" style={st.grow}>
                    <T v="headline">{a.name}</T>
                    <T v="footnote" tone="mute">{KIND_LABEL[u.kind]} · {u.when}</T>
                  </Col>
                </Row>
                <Photo src={IMG[u.img]} h="banner" rounded={false} />
                <Col style={st.feedBody}>
                  <T v="body">{u.text}</T>
                  <Row gap="sm">
                    <Button flex small icon="heart" title="Support" onPress={() => router.push(u.product ? `/product/${u.product}` : `/artisan/${a.id}`)} />
                    <Button flex small kind="outline" icon="share" title="Share" onPress={() => router.push(`/share/${a.id}`)} />
                  </Row>
                </Col>
              </Card>
            );
          }) : (
            <Card tone="tint" center>
              <T v="headline">Follow artisans to see updates</T>
              <Button small title="Explore" onPress={() => router.navigate('/explore')} />
            </Card>
          )
        )}

        {tab === 1 && (
          <List>
            {followed.map((a, i) => (
              <ListRow key={a.id} img={IMG[a.av]} title={a.name} sub={craftById(a.craft)?.name} last={i === followed.length - 1} onPress={() => router.push(`/artisan/${a.id}`)}
                right={<Button small kind="soft" title="Following" onPress={() => { toggleFollow(a.id); setFollow(a.id, false).catch(() => null); toast(`Unfollowed ${a.name.split(' ')[0]}`); }} />} />
            ))}
            {!followed.length && <ListRow title="Not following anyone yet" last />}
          </List>
        )}

        {tab === 2 && (
          <>
            <Card>
              <Heading text="People reached" v="headline" info={INFO.impact} />
              <ImpactChart />
            </Card>
            <Button kind="outline" title="Patron network" icon="users" onPress={() => router.push('/network')} />
          </>
        )}

        {tab === 3 && (
          <List>
            {orders.map((o, i) => (
              <ListRow key={o.id} icon="truck" title={PRODUCTS[o.items[0]].name} sub={`${o.id} · ${STEPS[Math.min(o.stage, 4)]}`} chevron last={i === orders.length - 1} onPress={() => router.push(`/order/${o.id}`)} />
            ))}
          </List>
        )}
        <View style={st.end} />
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  feedHead: { padding: size.cardPad },
  feedBody: { padding: size.cardPad },
  end: { height: space.lg },
});
