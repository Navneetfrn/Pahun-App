/**
 * "Your data": the person's rights under India's DPDP Act in one place (board 545-552).
 * Download everything we keep, correct details, name a nominee, withdraw consent, ask to erase
 * or complain, and see the answers. Artisan screens speak the artisan's language; patron
 * screens stay in English, as elsewhere.
 */
import { useEffect, useState } from 'react';
import { Platform, Share } from 'react-native';
import { router } from 'expo-router';
import { translate, useT, type LangKey } from '@/i18n';
import { fmtDay } from '@/lib/format';
import { exportMyData, myPrivacyRequests, sendPrivacyRequest, type PrivacyKind, type PrivacyRequest } from '@/services/privacy';
import { useApp } from '@/store/app';
import { colors } from '@/theme';
import { LoadError, Loading } from './LoadState';
import { closeSheet, openSheet, toast, useSheetDirty } from './overlay';
import { ProfileSheet } from './ProfileSheet';
import { confirmDeleteAccount } from './SettingsScreen';
import { Button, Card, Chip, Field, Heading, List, ListRow, Row, T } from './ui';

/** Artisans read their own language; patrons read English. */
function useSideT() {
  const tl = useT();
  const artisan = useApp((s) => s.role === 'artisan');
  return (k: LangKey) => (artisan ? tl(k) : translate('en', k));
}

/** Web: saves a .json file. Phone: opens the share menu, so it can go to Files, mail or WhatsApp. */
async function download(t: (k: LangKey) => string) {
  try {
    const json = await exportMyData();
    const name = `pahun-my-data-${new Date().toISOString().slice(0, 10)}.json`;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } else {
      await Share.share({ title: name, message: json });
    }
    toast(t('dl_ready'));
  } catch (e) {
    toast((e as Error).message);
  }
}

function NomineeSheet({ onSent }: { onSent: () => void }) {
  const t = useSideT();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  useSheetDirty(!!(name.trim() || contact.trim()));
  const send = async () => {
    setBusy(true);
    try {
      await sendPrivacyRequest('nominate', { nomineeName: name.trim(), nomineeContact: contact.trim() });
      closeSheet();
      toast(t('sent_ok'));
      onSent();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <T v="title3">{t('nom_t')}</T>
      <T v="subhead" tone="mute">
        {t('nom_s')}
      </T>
      <Field label={t('nom_n')} value={name} onChangeText={setName} maxLength={80} />
      <Field label={t('nom_c')} value={contact} onChangeText={setContact} maxLength={120} autoCapitalize="none" autoCorrect={false} />
      <Button title={t('nom_t')} onPress={send} disabled={busy || !name.trim() || !contact.trim()} />
    </>
  );
}

function AskSheet({ onSent }: { onSent: () => void }) {
  const t = useSideT();
  const [kind, setKind] = useState<PrivacyKind>('erase');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  useSheetDirty(!!note.trim());
  const send = async () => {
    setBusy(true);
    try {
      await sendPrivacyRequest(kind, { note: note.trim() });
      closeSheet();
      toast(t('sent_ok'));
      onSent();
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <T v="title3">{t('ask_t')}</T>
      <T v="subhead" tone="mute">
        {t('ask_s')}
      </T>
      <Row gap="xs" wrap>
        <Chip text={t('ask_erase')} on={kind === 'erase'} onPress={() => setKind('erase')} />
        <Chip text={t('ask_compl')} on={kind === 'complain'} onPress={() => setKind('complain')} />
      </Row>
      <Field label={t('ask_note')} value={note} onChangeText={setNote} maxLength={1000} multiline />
      <Button title={t('ask_t')} onPress={send} disabled={busy || !note.trim()} />
    </>
  );
}

function WithdrawSheet({ onSent }: { onSent: () => void }) {
  const t = useSideT();
  return (
    <>
      <T v="title3">{t('wd_t')}</T>
      <T v="body">{t('wd_b')}</T>
      <Button
        kind="outline"
        title={t('wd_t')}
        onPress={() => {
          closeSheet();
          sendPrivacyRequest('withdraw')
            .then(() => {
              toast(t('sent_ok'));
              onSent();
            })
            .catch((e) => toast((e as Error).message));
        }}
      />
      <Row gap="sm">
        <Button
          flex
          kind="soft"
          icon="sliders"
          title={t('prefs')}
          onPress={() => {
            closeSheet();
            router.push('/me/prefs');
          }}
        />
        <Button
          flex
          kind="soft"
          icon="x"
          title={t('del_acct')}
          onPress={() => {
            closeSheet();
            confirmDeleteAccount();
          }}
        />
      </Row>
    </>
  );
}

const STATUS_KEY: Record<PrivacyRequest['status'], LangKey> = { open: 'st_open', done: 'st_done', refused: 'st_refused' };
const KIND_KEY: Record<PrivacyRequest['kind'], LangKey> = {
  access: 'dl_t',
  correct: 'fix_t',
  erase: 'ask_erase',
  withdraw: 'wd_t',
  nominate: 'nom_t',
  complain: 'ask_compl',
};

function Requests({ tries }: { tries: number }) {
  const t = useSideT();
  const [rows, setRows] = useState<PrivacyRequest[] | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let live = true;
    myPrivacyRequests()
      .then((r) => {
        if (live) setRows(r);
      })
      .catch((e) => {
        if (live) setErr(e);
      });
    return () => {
      live = false;
    };
  }, [tries, again]);
  if (err)
    return (
      <LoadError
        error={err}
        onRetry={() => {
          setErr(null);
          setAgain((n) => n + 1);
        }}
      />
    );
  if (!rows) return <Loading />;
  if (!rows.length) return null;
  return (
    <>
      <Heading text={t('req_t')} v="headline" />
      <List>
        {rows.map((r, i) => (
          <ListRow
            key={r.id}
            icon="file"
            title={t(KIND_KEY[r.kind])}
            last={i === rows.length - 1}
            sub={[fmtDay(r.created_at), t(STATUS_KEY[r.status]), r.answer].filter(Boolean).join(' · ')}
          />
        ))}
      </List>
    </>
  );
}

export function DataSection() {
  const t = useSideT();
  // Reload the list after a request is sent.
  const [tries, setTries] = useState(0);
  const sent = () => setTries((n) => n + 1);
  return (
    <>
      <Card tone="panel">
        <T v="footnote" tone="mute">
          {t('data_s')}
        </T>
      </Card>
      <List>
        <ListRow icon="upload" title={t('dl_t')} sub={t('dl_s')} chevron onPress={() => download(t)} />
        <ListRow icon="user" title={t('fix_t')} chevron onPress={() => openSheet(<ProfileSheet />)} />
        <ListRow icon="users" title={t('nom_t')} sub={t('nom_s')} chevron onPress={() => openSheet(<NomineeSheet onSent={sent} />)} />
        <ListRow icon="hand" title={t('wd_t')} chevron onPress={() => openSheet(<WithdrawSheet onSent={sent} />)} />
        <ListRow icon="msg" iconColor={colors.red} title={t('ask_t')} sub={t('ask_s')} chevron last onPress={() => openSheet(<AskSheet onSent={sent} />)} />
      </List>
      <Requests tries={tries} />
    </>
  );
}
