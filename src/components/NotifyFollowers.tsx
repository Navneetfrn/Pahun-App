import { useState } from 'react';
import { INFO } from '@/data/copy';
import { notifyFollowers } from '@/services/notifications';
import { useApp } from '@/store/app';
import { closeSheet, openSheet, toast } from './overlay';
import { Button, Field, Heading, ListRow, Toggle } from './ui';
import { fmtNum } from '@/lib/format';

function NotifySheet({ preset, productId }: { preset?: string; productId?: string }) {
  const name = useApp((s) => s.displayName) || 'Your artisan';
  const add = useApp((s) => s.addSentUpdate);
  const [text, setText] = useState(preset ?? '');
  const [askShare, setAskShare] = useState(true);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!text.trim()) return toast('Write a short update');
    setBusy(true);
    try {
      const r = await notifyFollowers({ title: name, body: askShare ? `${text.trim()} · Please support and share` : text.trim(), productId, askToShare: askShare });
      add({ id: String(Date.now()), text: text.trim(), at: Date.now(), reached: r.sent });
      closeSheet();
      toast(`Sent to ${fmtNum(r.sent)} followers`);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Heading text="Notify followers" info={INFO.notify} />
      <Field label="Update" value={text} onChangeText={setText} placeholder="New painting is ready" maxLength={80} />
      <ListRow title="Ask them to share" last right={<Toggle label="Ask them to share" value={askShare} onChange={setAskShare} />} />
      <Button icon="bell" title={busy ? 'Sending…' : 'Send'} onPress={send} disabled={busy} />
    </>
  );
}

/** Artisan sends a push notification to everyone who follows them. */
export function openNotifyFollowers(preset?: string, productId?: string) {
  openSheet(<NotifySheet preset={preset} productId={productId} />);
}
