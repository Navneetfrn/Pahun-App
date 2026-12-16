import { useState } from 'react';
import { closeSheet, openSheet, toast, useSheetDirty } from './overlay';
import { Button, Chip, Field, Heading, Row, T, Toggle } from './ui';
import { INFO } from '@/data/copy';
import { ARTISANS, type Artisan } from '@/data/sample';
import { sendAsk } from '@/services/network';
import { useApp, type AskKind } from '@/store/app';

export const ASK_KINDS: { id: AskKind; label: string; icon: 'msg' | 'play' | 'store' | 'map' }[] = [
  { id: 'message', label: 'Message', icon: 'msg' },
  { id: 'call', label: 'Video call', icon: 'play' },
  { id: 'meet', label: 'Meet at a mela', icon: 'store' },
  { id: 'visit', label: 'Visit their village', icon: 'map' },
];

/** Who the request goes to: a sample artisan or a real one. */
type AskTo = Pick<Artisan, 'id' | 'name'> & { hosts?: boolean };

function AskForm({ a, start, preset = '' }: { a: AskTo; start: AskKind; preset?: string }) {
  const first = a.name.split(' ')[0];
  const addAsk = useApp((s) => s.addAsk);
  const [kind, setKind] = useState<AskKind>(start);
  const [when, setWhen] = useState('');
  const [text, setText] = useState(preset);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useSheetDirty(text.trim() !== preset.trim() || !!when.trim());
  const [stay, setStay] = useState(false);
  const send = async () => {
    setErr('');
    setBusy(true);
    try {
      const r = await sendAsk(a.id, { kind, text, when, stay });
      addAsk({ id: r.id, kind, with: a.id, text: text || ASK_KINDS.find((k) => k.id === kind)!.label, when: when || undefined, stay: kind === 'visit' && stay, status: 'sent', at: Date.now() });
      closeSheet();
      toast(`Sent to ${first}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text={`Reach out to ${first}`} info={INFO.messages} />
      <Row wrap gap="sm">
        {ASK_KINDS.map((k) => <Chip key={k.id} text={k.label} on={kind === k.id} onPress={() => setKind(k.id)} />)}
      </Row>
      {kind !== 'message' && (
        <Field label={kind === 'visit' ? 'When would you visit?' : 'Suggest a time'} value={when} onChangeText={setWhen} placeholder={kind === 'visit' ? 'e.g. mid-February' : 'e.g. Saturday morning'} />
      )}
      {kind === 'visit' && (a.hosts ? (
        <Row>
          <Heading text="Stay with the family" v="headline" info={INFO.visit} style={{ flex: 1 }} />
          <Toggle label="Stay with the family" value={stay} onChange={setStay} />
        </Row>
      ) : (
        <T v="footnote" tone="mute">{first} doesn&apos;t host stays yet</T>
      ))}
      <Field label="Message" value={text} onChangeText={setText} multiline placeholder={kind === 'visit' ? 'Why you would like to visit' : `Say hello to ${first}`} />
      {!!err && (
        <T v="subhead" tone="red" accessibilityLiveRegion="polite">
          {err}
        </T>
      )}
      <Button icon="msg" title={busy ? 'Sending…' : 'Send'} disabled={busy} onPress={send} />
    </>
  );
}

/** Patron -> artisan: message, call, meet-up or village visit. */
export function openAsk(artisanId: string, kind: AskKind = 'message') {
  const a = ARTISANS[artisanId];
  if (!a) return; // a sample artisan; real artisans use openAskTo
  openSheet(<AskForm a={a} start={kind} />);
}

/** Patron -> a real artisan (from the database), optionally with the message already written. */
export function openAskTo(a: AskTo, kind: AskKind = 'message', preset?: string) {
  openSheet(<AskForm a={a} start={kind} preset={preset} />);
}
