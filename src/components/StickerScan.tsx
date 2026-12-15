import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { closeSheet, toast } from '@/components/overlay';
import { Button, Heading, T } from '@/components/ui';
import { useT } from '@/i18n';
import { api } from '@/services/api';
import { config } from '@/services/config';
import { STALL_CODE } from '@/services/stalls';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

/** The sticker code inside what the camera read: a pahun.in/q/ link or the bare code. */
export function stickerCode(text: string) {
  const s = String(text || '').trim();
  const m = s.match(/^https?:\/\/(?:www\.)?pahun\.in\/q\/([A-Za-z0-9]{6})\/?(?:[?#].*)?$/i) || s.match(/^([A-Za-z0-9]{6})$/);
  const code = m ? m[1].toUpperCase() : '';
  return STALL_CODE.test(code) ? code : null;
}

/**
 * Artisan side: scan the Pahun sticker on your own stall board and it opens your page from then
 * on. Used in artisan sign-up and from Profile. The server refuses a sticker that belongs to
 * someone else, so a board can't be taken over.
 */
export function StickerScan({ onDone, craft, village }: { onDone?: () => void; craft?: string; village?: string }) {
  const t = useT();
  const [perm, ask] = useCameraPermissions();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<number | null>(null);
  // The camera reports the same QR many times a second. Send each code once: a sticker that was
  // refused is not sent again until the artisan taps the button (each try uses a daily slot).
  const sending = useRef(false);
  const scanned = useRef('');

  const claim = async (code: string) => {
    if (sending.current || done) return;
    sending.current = true;
    setBusy(true);
    setError('');
    try {
      const r = config.demoMode ? { number: 12 } : await api<{ number: number }>('/stall/claim', { body: { code, craft, village } });
      setDone(r.number);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };
  const finish = () => {
    closeSheet();
    if (done) toast(t('stkDone').replace('{n}', String(done).padStart(3, '0')));
    onDone?.();
  };

  if (done) {
    return (
      <>
        <Heading text={t('stkDone').replace('{n}', String(done).padStart(3, '0'))} />
        <T v="callout" tone="mute">
          {t('stkDoneBody')}
        </T>
        <Button title={t('finish')} onPress={finish} />
      </>
    );
  }
  const code = stickerCode(typed);
  return (
    <>
      <Heading text={t('stkTitle')} />
      <T v="callout" tone="mute">
        {t('stkBody')}
      </T>
      {perm?.granted ? (
        <View style={st.cam}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={
              busy
                ? undefined
                : (r) => {
                    const c = stickerCode(r.data);
                    if (!c || c === scanned.current) return;
                    scanned.current = c;
                    setTyped(c);
                    claim(c);
                  }
            }
          />
          <View style={st.frame} pointerEvents="none" />
        </View>
      ) : (
        <Button
          icon="cam"
          title={t('stkScan')}
          onPress={() =>
            ask().then((p) => {
              if (!p.granted) setError(t('stkCamera'));
            })
          }
        />
      )}
      <T v="subhead">{t('stkType')}</T>
      <TextInput
        value={typed}
        onChangeText={(v) =>
          setTyped(
            v
              .replace(/[^A-Za-z0-9]/g, '')
              .toUpperCase()
              .slice(0, 6),
          )
        }
        autoCapitalize="characters"
        autoCorrect={false}
        maxFontSizeMultiplier={maxFontScale}
        placeholder="7KQ2X9"
        placeholderTextColor={colors.mute}
        accessibilityLabel={t('stkType')}
        style={st.input}
      />
      <Button kind="outline" title={t('stkUse')} disabled={!code || busy} onPress={() => code && claim(code)} />
      {busy && (
        <T v="subhead" tone="mute">
          {t('stkLinking')}
        </T>
      )}
      {!!error && (
        <T v="subhead" tone="red" accessibilityLiveRegion="polite">
          {error}
        </T>
      )}
      <Button
        kind="soft"
        title={t('stkSkip')}
        onPress={() => {
          closeSheet();
          onDone?.();
        }}
      />
    </>
  );
}

const st = StyleSheet.create({
  cam: { height: 280, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.ink },
  frame: { position: 'absolute', top: '18%', bottom: '18%', left: '22%', right: '22%', borderWidth: 3, borderColor: colors.bg, borderRadius: radius.md },
  input: {
    ...type.body,
    minHeight: size.touch,
    borderWidth: border.hairline,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    color: colors.ink,
    letterSpacing: 3,
  },
});
