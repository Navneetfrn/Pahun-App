import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SeatMeter, StageSteps } from '@/components/ClassParts';
import { openNotifyFollowers } from '@/components/NotifyFollowers';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Body, Button, Card, Col, Foot, Heading, Header, Hero, IconButton, List, ListRow, Note, Pill, Row, Screen, T } from '@/components/ui';
import { classById, type OfflineClass } from '@/data/classes';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS } from '@/data/sample';
import { useT } from '@/i18n';
import { setFollow } from '@/services/notifications';
import { useApp } from '@/store/app';

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Choose how many seats, then confirm. Payment for paid seats is created on the server. */
function BookSheet({ c, first }: { c: OfflineClass; first: string }) {
  const book = useApp((s) => s.bookSeats);
  const left = c.seats - c.booked;
  const [n, setN] = useState(1);
  const max = Math.min(4, left);
  return (
    <>
      <T v="title3">Book a seat</T>
      <T v="subhead" tone="mute">{c.when} · {c.hours} · {c.venue}</T>
      <Row>
        <T v="headline" style={st.grow}>Seats</T>
        <IconButton name="minus" label="One less seat" onPress={() => setN(Math.max(1, n - 1))} />
        <T v="title2">{n}</T>
        <IconButton name="plus" label="One more seat" onPress={() => setN(Math.min(max, n + 1))} />
      </Row>
      <T v="footnote" tone="mute">{c.inr ? `${rupees(c.inr * n)} · goes to ${first}, less 8% craft fund` : 'Free. Come with an open mind.'}</T>
      <Button
        icon="check"
        title={c.inr ? `Book and pay ${rupees(c.inr * n)}` : n > 1 ? `Book ${n} seats` : 'Book my seat'}
        onPress={() => { book(c.id, n); closeSheet(); toast(`See you on ${c.when}`); }}
      />
    </>
  );
}

/**
 * One offline class. Patrons see where and when, how many seats are left and book one.
 * After the class, the page invites them to become the artisan's patron.
 * The artisan who asked for the class sees where it stands and can tell their followers.
 */
export default function ClassPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useT();
  const role = useApp((s) => s.role);
  const myClasses = useApp((s) => s.myClasses);
  const mine = useApp((s) => s.seats[id] ?? 0);
  const book = useApp((s) => s.bookSeats);
  const followed = useApp((s) => !!s.follows[classById(id)?.by ?? '']);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const became = useApp((s) => !!s.becamePatron[id]);
  const flip = useApp((s) => s.flip);

  const own = role === 'artisan' ? myClasses.find((x) => x.id === id) : undefined;
  const c = own ?? classById(id);
  if (!c) return <Screen bottom><Header title="Class" /><Body><T v="callout" tone="mute">This class has ended or moved.</T></Body></Screen>;

  /* ---------- artisan: their own class ---------- */
  if (own) {
    const labels = { asked: t('clsAsked'), venue: t('clsVenue'), open: t('clsOpen'), done: t('clsDone') };
    return (
      <Screen bottom>
        <Header title={c.title} info={INFO.organizeClass} />
        <Body>
          <Card tone="panel"><StageSteps stage={c.stage} labels={labels} /></Card>
          <List>
            <ListRow icon="pin" title={c.venue || c.city} sub={c.venue ? c.city : t('clsStep2')} />
            <ListRow icon="cal" title={c.when ? `${c.when} · ${c.hours}` : '—'} sub={c.closes ? `Booking closes ${c.closes}` : undefined} />
            <ListRow icon="wallet" title={c.inr ? rupees(c.inr) : t('clsFree')} last />
          </List>
          <Heading text={`${c.booked}/${c.seats} ${t('clsBooked')}`} />
          <SeatMeter c={c} />
        </Body>
        {c.stage === 'open' && (
          <Foot>
            <Button flex icon="mega" title={t('notify')} onPress={() => openNotifyFollowers(`Learn ${c.title.toLowerCase()} with me in ${c.city}, ${c.when}. Book a seat on Pahun.`)} />
          </Foot>
        )}
      </Screen>
    );
  }

  /* ---------- patron ---------- */
  const a = ARTISANS[c.by];
  const first = a?.name.split(' ')[0] ?? 'the artisan';
  const over = c.daysLeft === 0;
  const full = c.booked + mine >= c.seats && !mine;

  const becomePatron = () => {
    if (!followed) { toggleFollow(c.by); setFollow(c.by, true).catch(() => null); }
    flip('becamePatron', c.id);
    toast(`You are now ${first}'s patron`);
  };

  return (
    <Screen bottom>
      <Header title="Class" info={INFO.classes} />
      <Body>
        <Hero src={IMG[c.img]} h="hero" title={c.title} sub={`${a?.name} · ${c.city}`} tag={c.inr ? rupees(c.inr) : 'Free'} />

        {over && mine > 0 ? (
          <Card tone="tint">
            <T v="title3">Thank you for coming</T>
            {became ? (
              <>
                <Row gap="xs"><Pill text={`${first}'s patron`} icon="heart" kind="solid" /></Row>
                <T v="callout">You will hear first about {first}'s new work.</T>
                <Row gap="sm">
                  <Button flex small kind="outline" icon="share" title="Share story" onPress={() => router.push(`/share/${c.by}`)} />
                  <Button flex small kind="soft" title="See work" onPress={() => router.push(`/artisan/${c.by}`)} />
                </Row>
              </>
            ) : (
              <>
                <Row gap="xs" align="center"><T v="callout" style={st.grow}>Keep {first}'s craft going.</T></Row>
                <Button icon="heart" title={`Become ${first}'s patron`} onPress={becomePatron} />
                <Heading text="What a patron does" info={INFO.becomePatron} v="footnote" />
              </>
            )}
          </Card>
        ) : null}

        <List>
          {a && <ListRow img={IMG[a.av]} title={a.name} sub={a.role} chevron onPress={() => router.push(`/artisan/${a.id}`)} />}
          <ListRow icon="cal" title={c.when} sub={c.hours} />
          <ListRow icon="pin" title={c.venue} sub={`${c.city} · arranged by Pahun`} />
          <ListRow icon="gift" title="You take home" sub={c.takeHome} last />
        </List>

        {!over && (
          <Col gap="sm">
            <SeatMeter c={c} mine={mine} />
            <Note tone="panel"><T v="footnote">Booking closes {c.closes} · {c.daysLeft} days left</T></Note>
          </Col>
        )}
        {mine > 0 && !over && (
          <Card tone="tint" row>
            <T v="headline" style={st.grow}>{mine > 1 ? `${mine} seats booked` : 'Your seat is booked'}</T>
            <Button small kind="outline" title="Cancel" onPress={() => {
              openSheet(
                <>
                  <T v="title3">Cancel your seat?</T>
                  <T v="callout" tone="mute">Someone else can take it.</T>
                  <Button kind="outline" title="Cancel seat" onPress={() => { book(c.id, 0); closeSheet(); toast('Seat cancelled'); }} />
                </>,
              );
            }} />
          </Card>
        )}
      </Body>
      {!over && !mine && (
        <Foot>
          <Button flex icon="check" disabled={full} title={full ? 'All seats booked' : c.inr ? `Book a seat · ${rupees(c.inr)}` : 'Book a free seat'} onPress={() => openSheet(<BookSheet c={c} first={first} />)} />
        </Foot>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
