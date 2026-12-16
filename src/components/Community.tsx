import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Icon } from './Icon';
import { closeSheet, openSheet, toast } from './overlay';
import { openSafety } from './SafetySheet';
import { Button, Card, Col, Field, Heading, List, ListRow, Row, T } from './ui';
import { decideSupport, getMyThanks, supportAboutMe, supportFor, wordCount, writeSupport, type MyThanks, type MyWords, type SupportWords } from '@/services/community';
import { useT } from '@/i18n';
import { colors, fonts } from '@/theme';

const when = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/* ---------- My Network: thank-you notes from artisans ---------- */
function ThanksList({ t }: { t: MyThanks }) {
  return (
    <>
      <T v="title3">Thank-you notes</T>
      <List>
        {t.latest.map((n, i) => (
          <ListRow key={n.id} icon="heart" iconColor={colors.red} title={n.artisan} sub={`${n.note || 'Thank you for supporting my craft!'} · ${when(n.at)}`} last={i === t.latest.length - 1}
            onPress={() => { closeSheet(); router.push(`/${n.slug}`); }}
            right={<T v="footnote" tone="red" onPress={() => { closeSheet(); setTimeout(() => openSafety({ kind: 'thanks', id: n.id, userId: n.artisanId, name: n.artisan }), 300); }}>Report</T>} />
        ))}
      </List>
    </>
  );
}

export function ThanksCard() {
  const [t, setT] = useState<MyThanks | null>(null);
  useFocusEffect(useCallback(() => {
    let live = true;
    getMyThanks().then((x) => { if (live) setT(x); }).catch(() => null);
    return () => { live = false; };
  }, []));
  if (!t?.notes) return null;
  return (
    <Card row onPress={() => openSheet(<ThanksList t={t} />)}>
      <Icon name="heart" color={colors.red} />
      <Col gap="xxs" style={st.grow}>
        <T v="headline">{t.notes} thank-you {t.notes === 1 ? 'note' : 'notes'}</T>
        <T v="footnote" tone="mute">from {t.artisans} {t.artisans === 1 ? 'artisan' : 'artisans'} you support</T>
      </Col>
      <Icon name="right" color={colors.mute} />
    </Card>
  );
}

/* ---------- artisan page: words of support ---------- */
function WriteSheet({ artisan, first, onDone }: { artisan: string; first: string; onDone: () => void }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const n = wordCount(body);
  const ok = n >= 50 && n <= 100;
  const send = async () => {
    setBusy(true);
    try {
      const status = await writeSupport(artisan, body);
      closeSheet();
      toast(status === 'held' ? 'Thank you. The Pahun team will look at it first.' : `Thank you. ${first} will see it and can add it to their page.`);
      onDone();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text={`Words of support for ${first}`} v="headline" />
      <T v="subhead" tone="mute">What does {first}’s work mean to you? This isn’t a review or a rating: it’s a few warm words other patrons can read.</T>
      <Field label="Your words" value={body} onChangeText={setBody} multiline maxLength={800} placeholder="50 to 100 words" />
      <T v="footnote" tone={ok || !n ? 'mute' : 'red'}>{n} {n === 1 ? 'word' : 'words'} · 50 to 100</T>
      <Button title={busy ? 'Sending…' : 'Send'} onPress={send} disabled={busy || !ok} />
    </>
  );
}

export function SupportSection({ artisan, first }: { artisan: string; first: string }) {
  const [words, setWords] = useState<SupportWords[]>([]);
  const load = useCallback(() => { supportFor(artisan).then(setWords).catch(() => null); }, [artisan]);
  useEffect(load, [load]);
  return (
    <>
      <Heading text="Words of support" />
      {words.map((w) => (
        <Card key={w.id} tone="tint">
          <T v="body" style={st.serif}>“{w.body}”</T>
          <Row gap="xs">
            <T v="footnote">{w.name}{w.city ? `, ${w.city}` : ''}</T>
            <T v="footnote" tone="mute" style={st.grow}>· {w.title}</T>
            <T v="footnote" tone="red" onPress={() => openSafety({ kind: 'support', id: w.id, name: `Words from ${w.name}` })}>Report</T>
          </Row>
        </Card>
      ))}
      {!words.length && <T v="callout" tone="mute">Patrons who know {first}’s work can leave a few warm words here.</T>}
      <View style={st.left}>
        <Button small kind="outline" icon="heart" title="Write words of support" onPress={() => openSheet(<WriteSheet artisan={artisan} first={first} onDone={load} />)} />
      </View>
    </>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  serif: { fontFamily: fonts.serif },
  left: { alignSelf: 'flex-start' },
});

/* ---------- Artisan: words of support waiting for a yes ---------- */
export function SupportApprovalsSection() {
  const t = useT();
  const [list, setList] = useState<MyWords[] | null>(null);
  useEffect(() => {
    let live = true;
    supportAboutMe().then((x) => { if (live) setList(x); }).catch(() => { if (live) setList([]); });
    return () => { live = false; };
  }, []);
  const decide = async (w: MyWords, action: 'show' | 'hide') => {
    try {
      await decideSupport(w.id, action);
      setList((l) => (l ?? []).map((x) => (x.id === w.id ? { ...x, status: action === 'show' ? 'published' : 'hidden' } : x)));
      toast(action === 'show' ? t('supportShown') : t('supportHidden'));
    } catch (e) { toast((e as Error).message); }
  };
  if (!list) return null;
  if (!list.length) return <Card tone="panel"><T v="footnote" tone="mute">{t('supportNone')}</T></Card>;
  return (
    <>
      {list.map((w) => (
        <Card key={w.id}>
          <Col gap="sm">
            <T v="body" style={st.serif}>“{w.body}”</T>
            <T v="footnote" tone="mute">{[w.name, w.city].filter(Boolean).join(', ')} · {when(w.updated_at)}</T>
            {w.status === 'pending' && <T v="footnote" tone="mute">{t('supportWaiting')}</T>}
            <Row gap="sm">
              {w.status !== 'published' && <Button small icon="eye" title={t('supportShow')} onPress={() => decide(w, 'show')} />}
              {w.status !== 'hidden' && <Button small kind="outline" title={t('supportHide')} onPress={() => decide(w, 'hide')} />}
            </Row>
          </Col>
        </Card>
      ))}
    </>
  );
}
