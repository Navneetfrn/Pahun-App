import { useEffect, useState } from 'react';
import { closeSheet, openSheet, toast, useSheetDirty } from './overlay';
import { Button, Chip, Field, Row, T } from './ui';
import { translate, useT, type LangKey } from '@/i18n';
import { myBlocks, REPORT_REASONS, sendReport, setBlocked, type ReportKind, type ReportReason } from '@/services/safety';

type Target = {
  /** What is reported (an artisan page, a work, words of support, a thank-you note, a request, a person). */
  kind: ReportKind;
  id: string;
  /** The person behind it, so they can be blocked. Leave out to offer reporting only. */
  userId?: string;
  name: string;
  /** Artisan screens speak the artisan's language; patron screens stay in English. */
  artisanSide?: boolean;
};

const REASON_KEY: Record<ReportReason, LangKey> = { spam: 'r_spam', abuse: 'r_abuse', inappropriate: 'r_inappropriate', fake: 'r_fake', other: 'r_other' };

function Safety({ kind, id, userId, name, artisanSide }: Target) {
  const tl = useT();
  const t = (k: LangKey) => (artisanSide ? tl(k) : translate('en', k));
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [note, setNote] = useState('');
  useSheetDirty(!!note.trim());
  const [busy, setBusy] = useState(false);
  const [blocked, setBlockedState] = useState<boolean | null>(null);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    myBlocks()
      .then((l) => {
        if (live) setBlockedState(l.some((b) => b.id === userId));
      })
      .catch(() => {
        if (live) setBlockedState(false);
      });
    return () => {
      live = false;
    };
  }, [userId]);

  const report = async () => {
    if (!reason) return;
    setBusy(true);
    try {
      await sendReport(kind, id, reason, note.trim());
      closeSheet();
      toast(t('reported'));
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const block = async () => {
    if (!userId || blocked === null) return;
    setBusy(true);
    try {
      await setBlocked(userId, !blocked);
      closeSheet();
      toast(t(blocked ? 'unblocked' : 'blocked'));
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <T v="title3">{name}</T>
      <T v="headline">{t('report_why')}</T>
      <Row wrap gap="sm">
        {REPORT_REASONS.map((r) => (
          <Chip key={r} text={t(REASON_KEY[r])} on={reason === r} onPress={() => setReason(r)} />
        ))}
      </Row>
      <Field label={t('report_note')} value={note} onChangeText={setNote} multiline maxLength={500} />
      <Button icon="shield" title={t('report_send')} onPress={report} disabled={!reason || busy} />
      {userId && (
        <>
          {artisanSide && !blocked && (
            <T v="footnote" tone="mute">
              {t('block_patron_note')}
            </T>
          )}
          <Button kind="outline" icon="x" title={t(blocked ? 'unblock' : 'block')} onPress={block} disabled={blocked === null || busy} />
        </>
      )}
    </>
  );
}

/** Report something, and block the person behind it. */
export function openSafety(target: Target) {
  openSheet(<Safety {...target} />);
}
