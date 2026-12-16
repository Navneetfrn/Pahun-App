/**
 * Full-page sections opened from the Profile and My Network tiles (route /me/[section]).
 * Each renders its body only; the page header carries the title.
 */
import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { craftById } from '@/data/crafts';
import { ARTISANS, DEMO_ME, FOLLOWERS, type Artisan } from '@/data/sample';
import { LANGS, useT } from '@/i18n';
import { useSavedFlash } from '@/lib/useSaved';
import { LoadError, Loading } from './LoadState';
import { openSafety } from './SafetySheet';
import { RATES, type Currency } from '@/lib/money';
import { config } from '@/services/config';
import { answerAsk, setConnection } from '@/services/network';
import { myFollowers, type Follower } from '@/services/community';
import { useApp, type ToggleKey } from '@/store/app';
import { colors } from '@/theme';
import { ASK_KINDS } from './AskSheet';
import { Icon, type IconName } from './Icon';
import { LangGrid } from './LangGrid';
import { openNotifyFollowers } from './NotifyFollowers';
import { closeSheet, openSheet, toast, useSheetDirty } from './overlay';
import { confirmDeleteAccount, openCredits, signOutAndLeave, signOutEverywhere } from './SettingsScreen';
import { Button, Card, Chip, Col, Field, Heading, IconButton, List, ListRow, Pill, Row, Stat, T, Toggle } from './ui';
import { fmtDay, fmtNum } from '@/lib/format';
import { profileUrl } from '@/lib/sharePlatforms';

const me = DEMO_ME as Artisan; // read only on demo branches
export const followersList = () => (config.demoMode ? FOLLOWERS : []);
export const followedArtisans = (connections: Record<string, boolean>) =>
  config.demoMode ? Object.values(ARTISANS).filter((a) => a.id !== me.id && connections[a.id]) : [];
const fmt = fmtDay;

type Social = { key: ToggleKey; icon: IconName; name: string; posts: number; reach: number };
/** Sample numbers belong to the demo. A real account starts at zero until sharing is tracked. */
export const SOCIALS: Social[] = [
  { key: 'ig', icon: 'insta', name: 'Instagram', posts: 18, reach: 6400 },
  { key: 'wa', icon: 'wa', name: 'WhatsApp', posts: 42, reach: 2100 },
  { key: 'x', icon: 'xl', name: 'X', posts: 6, reach: 900 },
  { key: 'fb', icon: 'fb', name: 'Facebook', posts: 0, reach: 0 },
];
/** Every other platform people use. Tap + to add one to your accounts. */
const MORE: [IconName, string][] = [
  ['play', 'YouTube'], ['pint', 'Pinterest'], ['link', 'LinkedIn'], ['msg', 'Reddit'], ['msg', 'Threads'], ['msg', 'Telegram'],
  ['cam', 'Snapchat'], ['play', 'Moj'], ['play', 'Josh'], ['msg', 'ShareChat'], ['globe', 'Bluesky'], ['globe', 'Mastodon'],
  ['palette', 'Behance'], ['palette', 'Dribbble'], ['cam', 'Flickr'], ['play', 'Vimeo'], ['file', 'Tumblr'], ['file', 'Medium'],
  ['file', 'Substack'], ['help', 'Quora'], ['msg', 'Discord'], ['msg', 'Signal'], ['store', 'Etsy'], ['play', 'TikTok'],
  ['msg', 'WeChat'], ['msg', 'Line'], ['globe', 'Website or blog'],
];
const num = fmtNum;

export function PrefsSection() {
  const t = useT();
  const toggles = useApp((s) => s.toggles);
  const toggle = useApp((s) => s.toggle);
  const lang = useApp((s) => s.artisanLang);
  const setLang = useApp((s) => s.setLang);
  return (
    <>
      <List>
        <ListRow icon="bell" title="Notifications" right={<Toggle label="Notifications" value={toggles.notif} onChange={() => toggle('notif')} />} />
        <ListRow icon="wand" title="Auto-clean photos" right={<Toggle label="Auto-clean photos" value={toggles.clean} onChange={() => toggle('clean')} />} />
        {Platform.OS !== 'web' && <ListRow icon="shield" title={t('lock_set')} right={<Toggle label={t('lock_set')} value={toggles.lock !== false} onChange={() => toggle('lock')} />} />}
        <ListRow icon="file" title={t('err_set')} last right={<Toggle label={t('err_set')} value={toggles.errs !== false} onChange={() => toggle('errs')} />} />
      </List>
      <Heading text={t('lang')} info={INFO.languages} />
      <LangGrid value={lang} onPick={(c) => { setLang(c); toast(`${LANGS[c].n} · ${LANGS[c].e}`); }} />
    </>
  );
}

export function PickupSection() {
  return (
    <>
      <List>
        <ListRow icon="shield" title="Verification" sub={config.demoMode ? 'Verified' : 'Visit pending'} last />
      </List>
    </>
  );
}

export function AccountSection() {
  const t = useT();
  return (
    <>
      <List>
        <ListRow icon="help" title={t('helpT')} chevron onPress={() => router.push('/help')} />
        <ListRow icon="lock" title={t('data_t')} sub={t('data_s')} chevron onPress={() => router.push('/me/data')} />
        <ListRow icon="file" title={t('terms')} chevron onPress={() => Linking.openURL(config.termsUrl)} />
        <ListRow icon="shield" title={t('privacy')} chevron onPress={() => Linking.openURL(config.privacyUrl)} />
        <ListRow icon="x" title={t('del_acct')} chevron onPress={confirmDeleteAccount} />
        <ListRow icon="logout" title={t('logout_all')} chevron onPress={signOutEverywhere} />
        <ListRow icon="logout" iconColor={colors.red} title={t('logout')} last onPress={signOutAndLeave} />
      </List>
    </>
  );
}

/** Add or change the artisan's own page on one platform, and open it. */
function SocialLinkSheet({ name }: { name: string }) {
  const t = useT();
  const saved = useApp((s) => s.socialLinks[name] ?? '');
  const setApp = useApp((s) => s.set);
  const [v, setV] = useState(saved);
  const url = profileUrl(name, v);
  const { saved: done, flash } = useSavedFlash(900);
  useSheetDirty(!done && v.trim() !== saved);
  const save = () => {
    const links = { ...useApp.getState().socialLinks };
    if (v.trim()) links[name] = v.trim(); else delete links[name];
    setApp({ socialLinks: links });
    flash(closeSheet);
  };
  return (
    <>
      <T v="title3">{name}</T>
      <Field label={t('sl_hint')} value={v} onChangeText={setV} autoCapitalize="none" autoCorrect={false} placeholder="@" />
      <Row gap="sm">
        <Button flex icon={done ? 'check' : undefined} title={done ? t('saved_ok') : t('sl_save')} onPress={save} disabled={done} />
        {!!url && <Button flex kind="outline" icon="link" title={t('sl_open')} onPress={() => { Linking.openURL(url).catch(() => null); }} />}
      </Row>
    </>
  );
}

/** Linked social accounts with posts shared and people reached. Used on both Profiles. */
export function SocialSection() {
  const toggles = useApp((s) => s.toggles);
  const toggle = useApp((s) => s.toggle);
  const links = useApp((s) => s.socialLinks);
  const t = useT();
  const demo = config.demoMode;
  const on = SOCIALS.filter((s) => toggles[s.key]);
  const openLink = (name: string) => openSheet(<SocialLinkSheet name={name} />);
  const more = useApp((s) => s.moreSocials);
  const setApp = useApp((s) => s.set);
  const setMore = (m: string[]) => setApp({ moreSocials: m });
  const added = MORE.filter(([, n]) => more.includes(n));
  const rest = MORE.filter(([, n]) => !more.includes(n));
  const posts = demo ? on.reduce((n, s) => n + s.posts, 0) : 0;
  const reach = demo ? on.reduce((n, s) => n + s.reach, 0) : 0;
  return (
    <>
      <Row gap="sm">
        <Stat value={num(posts)} label="Posts shared" />
        <Stat value={num(reach)} label="People reached" />
      </Row>
      <List>
        {SOCIALS.map((s, i) => (
          <ListRow key={s.key} icon={s.icon} title={s.name} last={i === SOCIALS.length - 1} onPress={() => openLink(s.name)}
            sub={links[s.name] || (!toggles[s.key] ? t('sl_tap') : demo ? `${s.posts} posts · ${num(s.reach)} reached` : t('sl_tap'))}
            right={<Toggle label={s.name} value={toggles[s.key]} onChange={() => toggle(s.key)} />} />
        ))}
      </List>
      {added.length > 0 && (
        <List>
          {added.map(([icon, name], i) => (
            <ListRow key={name} icon={icon} title={name} sub={links[name] || t('sl_tap')} last={i === added.length - 1} onPress={() => openLink(name)}
              right={<IconButton name="minus" label={`Remove ${name}`} onPress={() => setMore(more.filter((m) => m !== name))} />} />
          ))}
        </List>
      )}
      <Heading text="Add more" v="headline" />
      <List>
        {rest.map(([icon, name], i) => (
          <ListRow key={name} icon={icon} title={name} last={i === rest.length - 1}
            right={<IconButton name="plus" color={colors.red} label={`Add ${name}`} onPress={() => { setMore([...more, name]); toast(`${name} added`); }} />} />
        ))}
      </List>
      {demo && <Card tone="panel"><T v="footnote" tone="mute">Sample numbers until launch</T></Card>}
    </>
  );
}

export function PatronPrefsSection() {
  const st0 = useApp();
  const tg = (k: ToggleKey, l: string, icon: IconName, last?: boolean) => <ListRow icon={icon} title={l} last={last} right={<Toggle label={l} value={st0.toggles[k]} onChange={() => st0.toggle(k)} />} />;
  return (
    <>
      <List>
        {tg('notif', 'Notifications', 'bell')}
        {tg('wall', 'Show me on patron walls', 'eye')}
        {tg('fsee', 'Friends see who I follow', 'users', Platform.OS === 'web')}
        {Platform.OS !== 'web' && <ListRow icon="shield" title="Lock with face, fingerprint or PIN" right={<Toggle label="Lock with face, fingerprint or PIN" value={st0.toggles.lock !== false} onChange={() => st0.toggle('lock')} />} />}
        <ListRow icon="file" title="Send crash reports" last right={<Toggle label="Send crash reports" value={st0.toggles.errs !== false} onChange={() => st0.toggle('errs')} />} />
      </List>
      <Heading text="Second currency" info={INFO.paidInRupees} />
      <Row wrap gap="sm">
        {(Object.keys(RATES) as Currency[]).map((k) => <Chip key={k} text={k} on={k === st0.currency} onPress={() => st0.setCurrency(k)} />)}
      </Row>
    </>
  );
}

export function AddressesSection() {
  return (
    <List>
      <ListRow icon="home" title="Delivery address" sub="You add it at checkout. It is kept with that order for the courier." />
      <ListRow icon="card" title="Payments" sub="Paid through Razorpay. Pahun never sees or keeps your card or UPI details." last />
    </List>
  );
}

export function PatronAccountSection() {
  return (
    <>
      <List>
        {/* Demo only: a real account is a patron or an artisan, as set on the server. */}
        <ListRow icon="help" title="Help & support" chevron onPress={() => router.push('/help')} />
        <ListRow icon="file" title="Terms" chevron onPress={() => Linking.openURL(config.termsUrl)} />
        <ListRow icon="shield" title="Privacy" chevron onPress={() => Linking.openURL(config.privacyUrl)} />
        <ListRow icon="lock" title="Your data" sub="Download, correct or erase what Pahun keeps about you" chevron onPress={() => router.push('/me/data')} />
        <ListRow icon="file" title="Credits" chevron onPress={openCredits} />
        <ListRow icon="x" title="Delete account" chevron onPress={confirmDeleteAccount} />
        <ListRow icon="logout" title="Log out on all devices" chevron onPress={signOutEverywhere} />
        <ListRow icon="logout" iconColor={colors.red} title="Log out" last onPress={signOutAndLeave} />
      </List>
    </>
  );
}

export function FollowersSection() {
  const t = useT();
  const demo = config.demoMode;
  const [real, setReal] = useState<Follower[] | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (demo) return;
    let live = true;
    myFollowers().then((x) => { if (live) setReal(x); }).catch((e) => { if (live) setErr(e); });
    return () => { live = false; };
  }, [demo, tries]);
  // Loading and failure each get their own state, never an empty list (board 353).
  if (!demo && err) return <LoadError error={err} onRetry={() => { setErr(null); setTries((n) => n + 1); }} />;
  if (!demo && !real) return <Loading />;
  const rows = demo
    ? followersList().map((f) => ({ key: f.patron.name, img: IMG[f.patron.av], name: f.patron.name, sub: `${f.shares} shares · since ${f.since}`, params: { patron: f.patron.name } }))
    : (real ?? []).map((f) => ({ key: f.id, img: undefined, name: f.name, sub: `since ${fmt(f.since)}`, params: { patronId: f.id, name: f.name } }));
  return (
    <>
      {!rows.length && <Card tone="panel"><T v="footnote" tone="mute">{t('fol_none')}</T></Card>}
      {rows.length > 0 && (
        <List>
          {rows.map((f, i) => (
            <ListRow key={f.key} img={f.img} icon={f.img ? undefined : 'user'} title={f.name} sub={f.sub} last={i === rows.length - 1}
              right={
                <Row gap="xs">
                  <Button small kind="soft" icon="heart" title="Thank" onPress={() => router.push({ pathname: '/thanks', params: f.params })} />
                  {!demo && <Button small kind="outline" icon="shield" title={t('report')} onPress={() => openSafety({ kind: 'user', id: f.key, userId: f.key, name: f.name, artisanSide: true })} />}
                </Row>
              } />
          ))}
        </List>
      )}
    </>
  );
}

export function RequestsSection() {
  const inbox = useApp((s) => s.inbox);
  const answer = useApp((s) => s.answer);
  const reply = (id: string, status: 'accepted' | 'declined') => {
    answer(id, status);
    answerAsk(id, status).catch(() => null);
    toast(status === 'accepted' ? 'Accepted. The patron is told.' : 'Declined politely');
  };
  return (
    <>
      {!inbox.length && <Card tone="panel"><T v="footnote" tone="mute">No requests yet. When a patron asks for a call, a meet-up or a visit, it shows here.</T></Card>}
      {inbox.map((m) => {
        const k = ASK_KINDS.find((x) => x.id === m.kind)!;
        return (
          <Card key={m.id}>
            <Row>
              <Icon name={k.icon} color={colors.red} />
              <Col gap="xxs" style={st.grow}>
                <T v="headline">{k.label} · {m.with}</T>
                <T v="footnote" tone="mute">{[m.when, m.stay ? 'Wants a homestay' : undefined].filter(Boolean).join(' · ')}</T>
              </Col>
            </Row>
            <T v="body">{m.text}</T>
            {m.status === 'new' ? (
              <Row gap="sm">
                <Button flex small icon="check" title="Accept" onPress={() => reply(m.id, 'accepted')} />
                <Button flex small kind="outline" title="Not now" onPress={() => reply(m.id, 'declined')} />
              </Row>
            ) : (
              <Pill text={m.status === 'accepted' ? 'Accepted' : 'Declined'} kind={m.status === 'accepted' ? 'solid' : 'outline'} />
            )}
          </Card>
        );
      })}
    </>
  );
}

export function ArtisansSection() {
  const t = useT();
  const connections = useApp((s) => s.connections);
  const toggleConnection = useApp((s) => s.toggleConnection);
  // Artisans this artisan follows. Finding new ones is in Explore.
  const peers = followedArtisans(connections);
  return (
    <>
      {peers.length > 0 && (
        <List>
          {peers.map((a, i) => (
            <ListRow key={a.id} img={IMG[a.av]} title={a.name} sub={`${craftById(a.craft)?.name} · ${a.state}`} last={i === peers.length - 1}
              right={<Button small kind="soft" icon="check" title="Following" onPress={() => { toggleConnection(a.id); setConnection(a.id, false).catch(() => null); }} />} />
          ))}
        </List>
      )}
      <Card tone="panel">
        <T v="footnote" tone="mute">{peers.length ? 'Find more fellow artisans in Explore.' : 'Artisans you follow show here. Find fellow artisans in Explore.'}</T>
        <Button small kind="outline" icon="compass" title={t('explore')} onPress={() => { router.navigate('/hub'); }} />
      </Card>
    </>
  );
}

export function UpdatesSection() {
  const t = useT();
  const sent = useApp((s) => s.sentUpdates);
  return (
    <>
      {!sent.length && <Card tone="panel"><T v="footnote" tone="mute">Updates you send to your followers show here.</T></Card>}
      {sent.length > 0 && (
        <List>
          {sent.map((u, i) => <ListRow key={u.id} icon="bell" title={u.text} sub={`${fmt(u.at)} · ${fmtNum(u.reached)} reached`} last={i === sent.length - 1} />)}
        </List>
      )}
      <Button icon="bell" title={t('notify')} onPress={() => { openNotifyFollowers(); }} />
    </>
  );
}

const NOTIFS: Record<'patron' | 'artisan', [IconName, string, string][]> = {
  patron: [
    ['mega', 'Ananya Devi is live at Surajkund', 'Today'],
    ['truck', 'Your painting has shipped', 'Yesterday'],
    ['heart', 'Rameshwar Lal thanked you', '2 days ago'],
    ['cal', 'Bengaluru meet on Sunday', 'This week'],
  ],
  artisan: [
    ['box', 'New order: Radha Krishna canvas', 'Today'],
    ['msg', 'Maya Sharma asked to visit your village', 'Today'],
    ['heart', '12 new followers this week', 'This week'],
  ],
};

/** Notifications, opened from the bell. Sample ones belong to the demo; a real account starts empty. */
export function NotificationsSection() {
  const role = useApp((s) => s.role);
  const list = config.demoMode ? NOTIFS[role] : [];
  return (
    <>
      {!list.length && <Card tone="panel"><T v="footnote" tone="mute">No notifications yet. New orders, messages and updates show here.</T></Card>}
      {list.length > 0 && (
        <List>
          {list.map(([i, title, when], k) => <ListRow key={title} icon={i} title={title} sub={when} last={k === list.length - 1} />)}
        </List>
      )}
      <List>
        <ListRow icon="sliders" title="Notification settings" chevron last onPress={() => router.push('/me/prefs')} />
      </List>
    </>
  );
}

const st = StyleSheet.create({ grow: { flex: 1 } });
