import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { MyAvatar } from '@/components/MyAvatar';
import { ThanksCard } from '@/components/Community';
import { TitleNudge, useMyTitle } from '@/components/TitleNudge';
import { ASK_KINDS, openAsk, openAskTo } from '@/components/AskSheet';
import { ImpactChart } from '@/components/ImpactChart';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Avatar, Body, Button, Card, Col, Heading, Header, List, ListRow, Photo, Pill, Row, Screen, Stat, T, UnderlineTabs } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { craftById } from '@/data/crafts';
import { ARTISANS, PATRONS, PRODUCTS, UPDATES } from '@/data/sample';
import { myFollowing } from '@/services/artisans';
import { config } from '@/services/config';
import { loadArtisan, type LiveArtisan } from '@/services/stalls';
import { setConnection } from '@/services/network';
import { setFollow } from '@/services/notifications';
import { useApp } from '@/store/app';
import { size, space } from '@/theme';

const KIND_LABEL = { work: 'New work', fair: 'At a mela', live: 'Live', class: 'Class' } as const;
const STEPS = ['Paid', 'Being made', 'Shipped', 'Confirm', 'Done'];

const STATUS = { sent: 'Sent', accepted: 'Accepted', declined: 'Declined', new: 'New' } as const;

function pickArtisan(ids: string[]) {
  openSheet(
    <>
      <T v="title3">Who would you like to reach?</T>
      <List>
        {ids.map((id, i) => (
          <ListRow key={id} img={IMG[ARTISANS[id].av]} title={ARTISANS[id].name} sub={ARTISANS[id].hosts ? 'Hosts visits' : ARTISANS[id].role} chevron last={i === ids.length - 1} onPress={() => { closeSheet(); setTimeout(() => openAsk(id, 'visit'), 300); }} />
        ))}
      </List>
    </>,
  );
}

/**
 * My Network: the patron's community. Artisans they follow (with updates, messages, calls
 * and village visits), other patrons they connect with, their impact and their orders.
 * Framed as patronage: what royal courts once did for artisans, we the people do now.
 */
export default function MyNetwork() {
  const name = useApp((s) => s.displayName) || 'Patron';
  const follows = useApp((s) => s.follows);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const orders = useApp((s) => s.patronOrders);
  const connections = useApp((s) => s.connections);
  const toggleConnection = useApp((s) => s.toggleConnection);
  const asks = useApp((s) => s.asks);
  const [tab, setTab] = useState(0);
  const title = useMyTitle();
  const demo = config.demoMode;
  // Sample patrons and reach numbers belong to the demo; a real account sees only its own.
  const others = demo ? PATRONS.filter((p) => p.name !== name) : [];
  const connected = others.filter((p) => connections[p.name]);
  const connect = (p: string) => {
    const on = !connections[p];
    toggleConnection(p);
    setConnection(p, on).catch(() => null);
    toast(on ? `Connected with ${p.split(' ')[0]}` : 'Disconnected');
  };
  const followed = Object.values(ARTISANS).filter((a) => follows[a.id]);
  // Real artisans this account follows (from the server, so it matches on every device).
  const [liveFollowed, setLiveFollowed] = useState<LiveArtisan[]>([]);
  useEffect(() => {
    if (demo) return;
    myFollowing()
      .then((ids) => Promise.all(ids.map((id) => loadArtisan(id).catch(() => null))))
      .then((l) => setLiveFollowed(l.filter((a): a is LiveArtisan => !!a)))
      .catch(() => null);
  }, [demo, follows]);
  const liveName = (id: string) => liveFollowed.find((a) => a.id === id)?.name;
  const feed = UPDATES.filter((u) => follows[u.artisan]);

  return (
    <Screen>
      <Header back={false} title="My Network" info={INFO.network} right={<NotifButton />} />
      <Body>
        <Row>
          <MyAvatar size="xl" />
          <Col gap="xxs" style={st.grow}>
            <T v="title1">{name}</T>
            <Pill text={title.title} icon="award" />
          </Col>
        </Row>
        <TitleNudge title={title} shareId={followed[0]?.id} />
        <ThanksCard />
        <Card tone="tint">
          <Heading text="Today, we are the patrons" v="headline" info={INFO.patronage} />
          <T v="subhead" tone="mute">Keep crafts alive, together</T>
        </Card>
        <Row gap="sm">
          <Stat value={String(followed.length + liveFollowed.length)} label="Artisans" onPress={() => setTab(1)} />
          <Stat value={String(connected.length)} label="Patrons" onPress={() => setTab(2)} />
          <Stat value={demo ? '24.8k' : '0'} label="Reached" onPress={() => setTab(5)} />
        </Row>

        <UnderlineTabs items={['Updates', 'Artisans', 'Patrons', 'Messages', 'Orders', 'Impact']} value={tab} onChange={setTab} />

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
          <>
            <List>
              {followed.map((a, i) => (
                <ListRow key={a.id} img={IMG[a.av]} title={a.name} sub={craftById(a.craft)?.name} last={i === followed.length - 1} onPress={() => router.push(`/artisan/${a.id}`)}
                  right={<Button small kind="soft" icon="msg" title="Message" onPress={() => openAsk(a.id)} />} />
              ))}
              {liveFollowed.map((a, i) => (
                <ListRow key={a.id} img={a.avatar ? { uri: a.avatar } : undefined} icon={a.avatar ? undefined : 'user'} title={a.name} sub={a.craft ?? undefined} last={i === liveFollowed.length - 1} onPress={() => router.push(`/artisan/${a.slug || a.id}`)}
                  right={<Button small kind="soft" icon="msg" title="Message" onPress={() => openAskTo(a)} />} />
              ))}
              {!followed.length && !liveFollowed.length && <ListRow title="Not following anyone yet" last />}
            </List>
            {followed.length > 0 && (
              <Button small kind="outline" title="Unfollow someone" onPress={() => openSheet(
                <List>
                  {followed.map((a, i) => (
                    <ListRow key={a.id} title={a.name} last={i === followed.length - 1} right={<Button small kind="soft" title="Unfollow" onPress={() => { closeSheet(); toggleFollow(a.id); setFollow(a.id, false).catch(() => null); toast(`Unfollowed ${a.name.split(' ')[0]}`); }} />} />
                  ))}
                </List>,
              )} />
            )}
            <Button icon="users" title="Find artisans to support" onPress={() => router.push('/discover')} />
          </>
        )}

        {tab === 2 && (
          <>
            <Heading text="Connected" v="headline" info={INFO.connect} />
            <List>
              {connected.map((p, i) => (
                <ListRow key={p.name} img={IMG[p.av]} title={p.name} sub={p.city} last={i === connected.length - 1} right={<Button small kind="soft" title="Connected" icon="check" onPress={() => connect(p.name)} />} />
              ))}
              {!connected.length && <ListRow title="No connections yet" last />}
            </List>
            {others.length > 0 && <Heading text="Patrons like you" v="headline" />}
            {others.length > 0 && <List>
              {others.filter((p) => !connections[p.name]).map((p, i, arr) => (
                <ListRow key={p.name} img={IMG[p.av]} title={p.name} sub={p.text} last={i === arr.length - 1} right={<Button small title="Connect" icon="plus" onPress={() => connect(p.name)} />} />
              ))}
            </List>}
            {demo && <Button kind="outline" icon="users" title="City patron communities" onPress={() => router.push('/network')} />}
          </>
        )}

        {tab === 3 && (
          <>
            <Row gap="sm">
              <Button flex small icon="map" title="Plan a visit" onPress={() => (followed.length ? pickArtisan(followed.map((a) => a.id)) : liveFollowed[0] ? openAskTo(liveFollowed[0], 'visit') : toast('Follow an artisan first'))} />
              <Button flex small kind="outline" icon="play" title="Book a call" onPress={() => (followed[0] ? openAsk(followed[0].id, 'call') : liveFollowed[0] ? openAskTo(liveFollowed[0], 'call') : toast('Follow an artisan first'))} />
            </Row>
            <List>
              {asks.map((m, i) => {
                const k = ASK_KINDS.find((x) => x.id === m.kind)!;
                const who = ARTISANS[m.with]?.name ?? liveName(m.with) ?? 'Artisan';
                return (
                  <ListRow key={m.id} icon={k.icon} title={`${k.label} · ${who}`} sub={[m.when, m.stay ? 'Homestay' : undefined, m.text].filter(Boolean).join(' · ')} last={i === asks.length - 1}
                    onPress={() => router.push(`/artisan/${m.with}`)} right={<Pill text={STATUS[m.status]} kind={m.status === 'accepted' ? 'solid' : 'outline'} />} />
                );
              })}
              {!asks.length && <ListRow title="No messages yet" last />}
            </List>
          </>
        )}

        {tab === 5 && (
          <>
            <Card>
              <Heading text="People reached" v="headline" info={INFO.impact} />
              {/* The chart's numbers are the demo's; a real account has no reach history yet. */}
              {demo ? <ImpactChart /> : <T v="callout" tone="mute">Your reach shows here once people open the links you share.</T>}
            </Card>
            {demo && <Button kind="outline" title="Patron network" icon="users" onPress={() => router.push('/network')} />}
          </>
        )}

        {tab === 4 && (
          <List>
            {!orders.length && <ListRow title="No orders yet" last />}
            {orders.map((o, i) => (
              <ListRow key={o.id} icon="truck" title={PRODUCTS[o.items[0]]?.name ?? 'Order'} sub={`${o.id} · ${STEPS[Math.min(o.stage, 4)]}`} chevron last={i === orders.length - 1} onPress={() => router.push(`/order/${o.id}`)} />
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
