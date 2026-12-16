import { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { openLive } from '@/components/media';
import { ClassCard } from '@/components/ClassParts';
import { openStallMap } from '@/components/MelaParts';
import { CitySearch, MeetCard, MelaCard, melaImg, openInviteArtisan, openOrganiseMeet, sampleMeets } from '@/components/MeetParts';
import { Avatar, Body, Button, Card, Heading, Header, Hero, List, ListRow, Screen, Segmented, T, UnderlineTabs } from '@/components/ui';
import { CLASSES } from '@/data/classes';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { byNextMonth, isOn, isUpcoming, melaDates, MELAS_BUNDLED, type Mela } from '@/data/melas';
import { ARTISANS } from '@/data/sample';
import { config } from '@/services/config';
import { loadMyProfile } from '@/services/auth';
import { listMeets, loadMelas, type CityMeet } from '@/services/meets';
import { useApp } from '@/store/app';

const MELA_TABS = ['Now', 'Upcoming', 'Every year', 'Stalls'];

export default function Melas() {
  const { meet } = useLocalSearchParams<{ meet?: string }>();
  const [seg, setSeg] = useState(meet ? 2 : 0);
  const [mTab, setMTab] = useState(1);
  const [melas, setMelas] = useState<Mela[]>(MELAS_BUNDLED);
  useEffect(() => { loadMelas().then(setMelas).catch(() => null); }, []);

  const now = useMemo(() => melas.filter(isOn), [melas]);
  const upcoming = useMemo(() => melas.filter(isUpcoming).sort((a, b) => a.startsOn!.localeCompare(b.startsOn!)), [melas]);
  const yearly = useMemo(() => byNextMonth(melas), [melas]);
  const hero = [...now, ...upcoming].sort((a, b) => b.pahunArtisans - a.pahunArtisans)[0];
  const list = mTab === 0 ? now : mTab === 1 ? upcoming : mTab === 2 ? yearly : null;

  return (
    <Screen>
      <Header back={false} title={['Melas', 'Classes', 'City meets'][seg]} info={[INFO.melas, INFO.classes, INFO.cityMeets][seg]} />
      <Body>
        <Segmented items={['Melas', 'Classes', 'City meets']} value={seg} onChange={setSeg} />
        {seg === 1 ? (
          <ClassesList />
        ) : seg === 2 ? (
          <CityMeets />
        ) : (
          <>
            {hero && <Hero src={melaImg(hero)} h="hero" title={hero.name} sub={`${melaDates(hero)}${hero.pahunArtisans ? ` · ${hero.pahunArtisans} artisans` : ''}`} onPress={() => openStallMap(hero.name)} />}
            <UnderlineTabs items={MELA_TABS} value={mTab} onChange={setMTab} />
            {list ? (
              list.length ? list.map((m) => <MelaCard key={m.id} m={m} />) : <Card tone="panel"><T v="callout" tone="mute">{mTab === 0 ? 'No mela on right now.' : 'Dates for the next melas come soon.'}</T></Card>
            ) : !config.demoMode ? (
              <Card tone="panel"><T v="callout" tone="mute">Artisans' fair stalls show here once they add them.</T></Card>
            ) : (
              <List>
                {([['ananya', 'Stall 24 · Surajkund'], ['rameshwar', 'Stall B-42 · Surajkund'], ['sita', 'Stall 7 · Shilpgram']] as const).map(([k, s], i) => (
                  <ListRow key={k} img={IMG[ARTISANS[k].av]} title={ARTISANS[k].name} sub={s} chevron last={i === 2} onPress={() => router.push(`/artisan/${k}`)} />
                ))}
              </List>
            )}
            {config.demoMode && (
              <Card row tone="tint" onPress={openLive}>
                <Avatar src={IMG.ananya_live} size="sm" />
                <T v="headline" style={st.grow}>Ananya is live at stall 24</T>
              </Card>
            )}
          </>
        )}
      </Body>
    </Screen>
  );
}

/** City meets: organised by patrons in their own city, open to every patron there. */
function CityMeets() {
  const [city, setCity0] = useState('Bengaluru');
  const [meets, setMeets] = useState<CityMeet[] | null>(null);
  // Start on the person's own city from their profile.
  useEffect(() => { if (!config.demoMode) loadMyProfile().then((p) => { if (p?.city) { setMeets(null); setCity0(p.city); } }).catch(() => null); }, []);
  const setCity = (c: string) => { if (c !== city) { setMeets(null); setCity0(c); } };
  useEffect(() => {
    let live = true;
    (config.demoMode ? Promise.resolve(sampleMeets(city)) : listMeets(city))
      .then((m) => { if (live) setMeets(m); })
      .catch(() => { if (live) setMeets([]); }); // not signed in or offline: just the button shows
    return () => { live = false; };
  }, [city]);
  const put = (m: CityMeet) => setMeets((l) => (l ?? []).map((x) => (x.id === m.id ? m : x)));
  // Organising and inviting need an account: sign in first, then come back here.
  const signedIn = useApp((s) => s.signedIn);
  const setAfterSignIn = useApp((s) => s.setAfterSignIn);
  const signInFirst = (label: string) => {
    if (signedIn || config.demoMode) return false;
    setAfterSignIn({ href: '/melas?meet=1', label });
    router.push('/welcome');
    return true;
  };
  const added = (m: CityMeet) => setMeets((l) => [m, ...(l ?? [])].sort((a, b) => a.starts_at.localeCompare(b.starts_at)));

  return (
    <>
      <CitySearch city={city} onCity={setCity} />
      <Button icon="plus" title={`Organize a meet in ${city}`} onPress={() => !signInFirst('organise a city meet') && openOrganiseMeet(city, added)} />
      {/* Owner's call (17 Dec): the meets list only appears once a meet exists. Until then, and if
          the list can't load, there is just the button above: never an empty box or an error. */}
      {!!meets?.length && (
        <>
          <Heading text={`Meets in ${city}`} />
          {meets.map((m) => <MeetCard key={m.id} m={m} onChange={put} />)}
        </>
      )}
      {config.demoMode && (
        <>
          <Heading text="Artisans travelling" />
          <List>
            <ListRow img={IMG.rameshwar_av} title="Rameshwar Lal → Mumbai" sub="18–20 Dec" />
            <ListRow img={IMG.sita_av} title="Sita Bai → Pune" sub="22–24 Dec" last />
          </List>
        </>
      )}
      <Button kind="outline" icon="user" title="Invite an artisan" onPress={() => !signInFirst('invite an artisan') && openInviteArtisan(city)} />
    </>
  );
}

/** Offline classes artisans teach in cities. Upcoming first; past ones you attended after. */
function ClassesList() {
  const seats = useApp((s) => s.seats);
  const shown = config.demoMode ? CLASSES : [];
  const upcoming = shown.filter((c) => c.daysLeft > 0);
  const attended = shown.filter((c) => c.daysLeft === 0 && seats[c.id]);
  if (!shown.length) return <Hero src={IMG.mela_madhubani} h="banner" title="Learn from the maker" sub="Classes in your city start soon" />;
  return (
    <>
      <Hero src={IMG.meet_hero} h="banner" title="Learn from the maker" sub="In person · seats are limited" />
      {upcoming.map((c) => <ClassCard key={c.id} c={c} />)}
      {attended.length > 0 && (
        <>
          <Heading text="Classes you attended" />
          {attended.map((c) => <ClassCard key={c.id} c={c} />)}
        </>
      )}
    </>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
