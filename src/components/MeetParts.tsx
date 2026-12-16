/**
 * Melas list rows, city meets and the two sheets patrons use from the Melas tab:
 * Organize a city meet, and Invite an artisan (a named one) to their city.
 * City meets belong to the community: patrons organise them, invite other patrons in their
 * city, and can share the cost of bringing an artisan through a paid pass.
 */
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { IMG, type ImgKey } from '@/data/images';
import { isOn, melaDates, melaPhotoKey, type Mela } from '@/data/melas';
import { craftById } from '@/data/crafts';
import { ARTISANS } from '@/data/sample';
import { inr } from '@/lib/money';
import { config } from '@/services/config';
import { inviteArtisan, listArtisans, organiseMeet, setGoing, type ArtisanPick, type CityMeet } from '@/services/meets';
import { useApp } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';
import { Icon } from './Icon';
import { openStallMap } from './MelaParts';
import { closeSheet, openSheet, toast } from './overlay';
import { Button, Card, Chip, Col, Field, Heading, IconButton, ListRow, Pill, Row, Segmented, T, Thumb, Toggle } from './ui';
import { LoadError } from './LoadState';
import { fmtDateTime, fmtWeekday } from '@/lib/format';

export const melaImg = (m: Mela) =>
  m.image.startsWith('https://') ? { uri: m.image } : IMG[melaPhotoKey(m.name) ?? ((m.image in IMG ? m.image : 'm1') as ImgKey)];

export function MelaCard({ m }: { m: Mela }) {
  const reminders = useApp((s) => s.reminders);
  const flip = useApp((s) => s.flip);
  const known = !!m.startsOn && melaDates(m).indexOf('Usually') !== 0;
  return (
    <Card row>
      {/* The card opens the stall map; the bell beside it is its own button, not inside it. */}
      <Pressable accessibilityRole="button" onPress={() => openStallMap(m.name)} style={st.melaMain}>
        <Thumb src={melaImg(m)} />
        <Col gap="xxs" style={st.grow}>
          <T v="headline" numberOfLines={2}>
            {m.name}
          </T>
          <T v="subhead" tone="mute" numberOfLines={1}>
            {m.place} · {melaDates(m)}
          </T>
          <Row gap="xs" wrap>
            {isOn(m) && <Pill text="On now" kind="solid" />}
            {known && !m.confirmed && !isOn(m) && <Pill text="Expected" kind="tint" />}
            {m.pahunArtisans > 0 && (
              <T v="footnote" tone="red">
                {m.pahunArtisans} Pahun artisans
              </T>
            )}
          </Row>
        </Col>
      </Pressable>
      <IconButton
        name="bell"
        label={known ? 'Remind me' : 'Tell me the dates'}
        selected={!!reminders[m.id]}
        color={reminders[m.id] ? colors.red : colors.ink}
        onPress={() => toast(flip('reminders', m.id) ? (known ? 'Reminder set' : 'We’ll tell you when dates are out') : 'Reminder removed')}
      />
    </Card>
  );
}

/* ---------- city meets ---------- */
const when = (iso: string) => fmtDateTime(iso);

export function MeetCard({ m, onChange }: { m: CityMeet; onChange: (m: CityMeet) => void }) {
  const [busy, setBusy] = useState(false);
  const full = m.going >= m.seats && !m.imGoing;
  const rsvp = async () => {
    setBusy(true);
    try {
      if (!config.demoMode) await setGoing(m.id, !m.imGoing);
      onChange({ ...m, imGoing: !m.imGoing, going: m.going + (m.imGoing ? -1 : 1) });
      toast(m.imGoing ? 'You’re no longer going' : 'You’re going. We’ll remind you the day before.');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <Col gap="xxs">
        <T v="headline">{m.title}</T>
        <T v="subhead" tone="mute">
          {when(m.starts_at)}
          {m.venue ? ` · ${m.venue}` : ''}
        </T>
        <T v="footnote" tone="mute">
          By {m.mine ? 'you' : m.host_name || 'a patron'}
          {m.artisan_name ? ` · with ${m.artisan_name}` : ''}
        </T>
      </Col>
      <Row gap="sm">
        <Pill text={m.pass_inr ? `${inr(m.pass_inr)} pass` : 'Free'} kind="tint" />
        <T v="subhead" tone="mute" style={st.grow}>
          {m.going} going · {Math.max(m.seats - m.going, 0)} seats left
        </T>
      </Row>
      {!m.mine && (
        <Button
          kind={m.imGoing ? 'soft' : 'primary'}
          icon={m.imGoing ? 'check' : undefined}
          disabled={busy || full}
          title={full ? 'Full' : m.imGoing ? 'Going' : m.pass_inr ? `RSVP · ${inr(m.pass_inr)}` : 'RSVP · free'}
          onPress={rsvp}
        />
      )}
    </Card>
  );
}

/** Popular cities to start from; anyone can type their own. */
export const MEET_CITIES = [
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Pune',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Jaipur',
  'Ahmedabad',
  'Lucknow',
  'Chandigarh',
  'Kochi',
  'Indore',
  'Bhopal',
  'Patna',
  'Guwahati',
  'Bhubaneswar',
  'Goa',
  'Gurugram',
  'Noida',
];

export function CitySearch({ city, onCity }: { city: string; onCity: (c: string) => void }) {
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const hits = needle ? MEET_CITIES.filter((c) => c.toLowerCase().startsWith(needle)) : MEET_CITIES.slice(0, 6);
  const typed = q.trim().replace(/\b\w/g, (x) => x.toUpperCase());
  const pick = (c: string) => {
    onCity(c);
    setQ('');
  };
  return (
    <Col gap="sm">
      <Row gap="sm" style={st.search}>
        <Icon name="search" size={size.iconSm} color={colors.mute} />
        <TextInput
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => typed && pick(typed)}
          returnKeyType="search"
          placeholder="Search your city"
          placeholderTextColor={colors.mute}
          maxFontSizeMultiplier={maxFontScale}
          style={st.searchInput}
          accessibilityLabel="Search your city"
        />
      </Row>
      <Row wrap gap="sm">
        {hits.map((c) => (
          <Chip key={c} text={c} on={c === city} onPress={() => pick(c)} />
        ))}
        {!!typed && !MEET_CITIES.some((c) => c.toLowerCase() === needle) && <Chip text={typed} onPress={() => pick(typed)} />}
      </Row>
    </Col>
  );
}

/* ---------- artisan picker (search by name or craft) ---------- */
const sampleArtisans = (): ArtisanPick[] =>
  Object.values(ARTISANS).map((a) => ({ id: a.id, name: a.name, craft: craftById(a.craft)?.name ?? a.craft, state: a.state }));

function ArtisanPicker({ value, onPick }: { value?: ArtisanPick; onPick: (a?: ArtisanPick) => void }) {
  const [all, setAll] = useState<ArtisanPick[] | null>(config.demoMode ? sampleArtisans() : null);
  const [q, setQ] = useState('');
  const [failed, setFailed] = useState<unknown>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!config.demoMode)
      listArtisans()
        .then(setAll)
        .catch((e) => setFailed(e ?? 'error'));
  }, [tries]);
  const hits = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (all ?? []).filter((a) => !n || `${a.name} ${a.craft} ${a.state}`.toLowerCase().includes(n)).slice(0, 5);
  }, [all, q]);
  if (value) {
    return (
      <ListRow
        icon="user"
        title={value.name}
        sub={[value.craft, value.state].filter(Boolean).join(' · ')}
        last
        right={<IconButton name="x" label="Change artisan" onPress={() => onPick(undefined)} />}
      />
    );
  }
  return (
    <Col gap="xs">
      <Field label="Artisan" value={q} onChangeText={setQ} placeholder="Name or craft, like Madhubani" />
      {failed ? (
        <LoadError
          error={failed}
          onRetry={() => {
            setFailed(null);
            setTries((n) => n + 1);
          }}
        />
      ) : all === null ? (
        <ActivityIndicator color={colors.red} />
      ) : !all.length ? (
        <T v="footnote" tone="mute">
          No artisans are on Pahun yet. You can still create the meet and invite one later.
        </T>
      ) : !hits.length ? (
        <T v="footnote" tone="mute">
          No artisan matches “{q.trim()}”.
        </T>
      ) : (
        hits.map((a, i) => (
          <ListRow
            key={a.id}
            icon="user"
            title={a.name}
            sub={[a.craft, a.state].filter(Boolean).join(' · ')}
            last={i === hits.length - 1}
            onPress={() => onPick(a)}
            chevron
          />
        ))
      )}
    </Col>
  );
}

/* ---------- Organize a city meet ---------- */
/** The next 8 weekend days, as the date choices. */
function weekendDays() {
  const out: Date[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < 8) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0 || d.getDay() === 6) out.push(new Date(d));
  }
  return out;
}
const TIMES: [string, number][] = [
  ['11 am', 11],
  ['4 pm', 16],
  ['6 pm', 18],
];

function OrganiseMeet({ city, onDone }: { city: string; onDone: (m: CityMeet) => void }) {
  const days = useMemo(() => weekendDays(), []);
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(1);
  const [paid, setPaid] = useState(0);
  const [pass, setPass] = useState('1000');
  const [seats, setSeats] = useState('20');
  const [artisan, setArtisan] = useState<ArtisanPick>();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const passInr = paid ? Math.max(0, Math.min(5000, Math.round(Number(pass) || 0))) : 0;
  const n = Math.max(2, Math.min(500, Math.round(Number(seats) || 0)));

  const save = async () => {
    setErr('');
    if (!title.trim()) return setErr('Give your meet a name');
    if (paid && !passInr) return setErr('Set the pass price');
    const at = new Date(days[day]);
    at.setHours(TIMES[time][1], 0, 0, 0);
    setBusy(true);
    try {
      const m: CityMeet = config.demoMode
        ? {
            id: `local-${at.getTime()}-${title.trim().length}`,
            host_name: 'You',
            city,
            title: title.trim(),
            venue: venue.trim(),
            starts_at: at.toISOString(),
            pass_inr: passInr,
            seats: n,
            artisan_name: artisan?.name ?? '',
            about: '',
            going: 1,
            mine: true,
            imGoing: true,
          }
        : await organiseMeet({
            city,
            title: title.trim(),
            venue: venue.trim(),
            startsAt: at.toISOString(),
            passInr,
            seats: n,
            about: '',
            artisanId: artisan?.id,
          });
      closeSheet();
      onDone(m);
      toast(`Meet created. Patrons in ${city} are being told.`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Heading
        text={`Organize a meet in ${city}`}
        info="Pick a day, a place and whether the pass is free or shared. Every patron in your city gets a notification and can RSVP. People going are reminded the day before."
      />
      <Field label="Name of the meet" value={title} onChangeText={setTitle} placeholder="Madhubani evening" maxLength={60} />
      <Heading text="Day" v="headline" />
      <Row wrap gap="sm">
        {days.map((d, i) => (
          <Chip key={d.toISOString()} text={fmtWeekday(d)} on={i === day} onPress={() => setDay(i)} />
        ))}
      </Row>
      <Row wrap gap="sm">
        {TIMES.map(([l], i) => (
          <Chip key={l} text={l} on={i === time} onPress={() => setTime(i)} />
        ))}
      </Row>
      <Field label="Place" value={venue} onChangeText={setVenue} placeholder="A café, park or someone’s home" maxLength={120} />
      <Heading
        text="Pass"
        v="headline"
        info="Free, or a shared pass when the group covers a cost together. For example, bringing an artisan for ₹20,000 shared by 20 patrons is ₹1,000 each."
      />
      <Segmented items={['Free', 'Shared cost']} value={paid} onChange={setPaid} />
      <Row gap="sm">
        {paid ? (
          <View style={st.grow}>
            <Field label="Each pass (₹)" value={pass} onChangeText={(t) => setPass(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" />
          </View>
        ) : null}
        <View style={st.grow}>
          <Field label="Seats" value={seats} onChangeText={(t) => setSeats(t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" />
        </View>
      </Row>
      {paid ? (
        <T v="footnote" tone="mute">
          {n} passes × {inr(passInr)} = {inr(n * passInr)} for the group
        </T>
      ) : null}
      <Heading text="Bring an artisan (optional)" v="headline" />
      <ArtisanPicker value={artisan} onPick={setArtisan} />
      {!!err && (
        <T v="subhead" tone="red" accessibilityLiveRegion="polite">
          {err}
        </T>
      )}
      <Button title={busy ? 'Creating…' : 'Create and invite patrons'} disabled={busy} onPress={save} />
    </>
  );
}
export const openOrganiseMeet = (city: string, onDone: (m: CityMeet) => void) => openSheet(<OrganiseMeet city={city} onDone={onDone} />);

/* ---------- Invite an artisan (by name) ---------- */
function InviteArtisan({ city: city0 }: { city: string }) {
  const [artisan, setArtisan] = useState<ArtisanPick>();
  const [city, setCity] = useState(city0);
  const [travel, setTravel] = useState(true);
  const [stay, setStay] = useState(true);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async () => {
    setErr('');
    if (!artisan) return setErr('Pick the artisan you want to invite');
    if (!city.trim()) return setErr('Add your city');
    setBusy(true);
    try {
      if (!config.demoMode) await inviteArtisan({ artisanId: artisan.id, city: city.trim(), coversTravel: travel, coversStay: stay, note: note.trim() });
      closeSheet();
      toast(`Invite sent. Pahun will call ${artisan.name.split(' ')[0]} and arrange it.`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading
        text="Invite an artisan"
        info="Invite a named artisan to your city. Say which costs your group will cover. Pahun talks to the artisan, books the travel and organises the meet with you."
      />
      <ArtisanPicker value={artisan} onPick={setArtisan} />
      <Field label="To city" value={city} onChangeText={setCity} maxLength={40} />
      <ListRow icon="truck" title="We cover travel" right={<Toggle label="We cover travel" value={travel} onChange={setTravel} />} />
      <ListRow icon="home" title="We cover the stay" last right={<Toggle label="We cover the stay" value={stay} onChange={setStay} />} />
      <Field label="Note (optional)" value={note} onChangeText={setNote} placeholder="About 20 of us will chip in" maxLength={500} multiline />
      {!!err && (
        <T v="subhead" tone="red" accessibilityLiveRegion="polite">
          {err}
        </T>
      )}
      <Button title={busy ? 'Sending…' : 'Send invite'} disabled={busy} onPress={send} />
    </>
  );
}
export const openInviteArtisan = (city: string) => openSheet(<InviteArtisan city={city} />);

/** Sample meets for the demo build. */
export function sampleMeets(city: string): CityMeet[] {
  const d = (days: number, h: number) => {
    const x = new Date();
    x.setDate(x.getDate() + days);
    x.setHours(h, 0, 0, 0);
    return x.toISOString();
  };
  const all: Record<string, CityMeet[]> = {
    Bengaluru: [
      {
        id: 's-blr1',
        host_name: 'Rohit Verma',
        city,
        title: 'Weavers and patrons brunch',
        venue: 'Cubbon Park bandstand',
        starts_at: d(6, 11),
        pass_inr: 0,
        seats: 40,
        artisan_name: '',
        about: '',
        going: 32,
        mine: false,
        imGoing: false,
      },
      {
        id: 's-blr2',
        host_name: 'Maya Sharma',
        city,
        title: 'Pattachitra evening',
        venue: 'Karnataka Chitrakala Parishath',
        starts_at: d(13, 18),
        pass_inr: 1000,
        seats: 20,
        artisan_name: 'Rameshwar Lal',
        about: '',
        going: 14,
        mine: false,
        imGoing: false,
      },
    ],
    Mumbai: [
      {
        id: 's-bom1',
        host_name: 'Karan Nair',
        city,
        title: 'Blue pottery chai meet',
        venue: 'Artisans Centre, Kala Ghoda',
        starts_at: d(7, 16),
        pass_inr: 0,
        seats: 30,
        artisan_name: '',
        about: '',
        going: 21,
        mine: false,
        imGoing: false,
      },
    ],
    Delhi: [
      {
        id: 's-del1',
        host_name: 'Dr. Priya Sen',
        city,
        title: 'Madhubani with Ananya',
        venue: 'Dilli Haat, INA',
        starts_at: d(9, 16),
        pass_inr: 800,
        seats: 50,
        artisan_name: 'Ananya Devi',
        about: '',
        going: 48,
        mine: false,
        imGoing: false,
      },
    ],
  };
  return all[city] ?? [];
}

export function MeetsLoading() {
  return (
    <Card center>
      <ActivityIndicator color={colors.red} />
    </Card>
  );
}

const st = StyleSheet.create({
  melaMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  search: { minHeight: size.input, paddingHorizontal: space.md, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.md },
  searchInput: { ...type.body, flex: 1, minHeight: size.input },
});
