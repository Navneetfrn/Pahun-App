import { useEffect, useState } from 'react';
import { ActivityIndicator, Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useT } from '@/i18n';
import { artisanLink } from '@/lib/links';
import { config } from '@/services/config';
import { loadArtisan } from '@/services/stalls';
import { supabase } from '@/services/supabase';
import { useApp } from '@/store/app';
import { colors, radius, space } from '@/theme';
import { openSheet, toast } from './overlay';
import { Button, IconButton, Row, T } from './ui';

/**
 * The artisan's own QR code, one tap away like Telegram's (owner's request, 17 Dec). A patron
 * scans it with the phone camera or inside Pahun and lands on the artisan's page, ready to
 * follow. It is the same page link as share links (pahun.in/<slug>); stall stickers
 * (pahun.in/q/<code>) open the same page.
 */
export function MyQrButton() {
  const t = useT();
  return <IconButton name="qr" label={t('qr_btn')} onPress={() => openSheet(<MyQrSheet />)} />;
}

function MyQrSheet() {
  const t = useT();
  const name = useApp((s) => s.displayName);
  // undefined while loading, null when there is no live page yet
  const [slug, setSlug] = useState<string | null | undefined>(config.demoMode ? 'ananya' : undefined);
  useEffect(() => {
    if (config.demoMode) return;
    let live = true;
    supabase.auth
      .getSession()
      .then(({ data }) => (data.session ? loadArtisan(data.session.user.id) : null))
      .then((a) => {
        if (live) setSlug(a?.slug ?? null);
      })
      .catch(() => {
        if (live) setSlug(null);
      });
    return () => {
      live = false;
    };
  }, []);
  if (slug === undefined) return <ActivityIndicator color={colors.red} />;
  if (!slug) return <T v="body">{t('qr_none')}</T>;
  const url = artisanLink(slug);
  return (
    <>
      <T v="title3" center>
        {name}
      </T>
      <T v="subhead" tone="mute" center>
        {t('qr_t')}
      </T>
      <View style={st.code} accessible accessibilityLabel={`${t('qr_btn')}: ${url}`}>
        <QRCode value={url} size={240} color={colors.ink} backgroundColor={colors.bg} />
      </View>
      <T v="footnote" tone="mute" center>
        {url.replace(/^https:\/\//, '')}
      </T>
      <Row gap="sm">
        <Button
          flex
          icon="share"
          title={t('qr_share')}
          onPress={() => {
            Share.share({ message: `${t('qr_t')} ${url}`, url }).catch(() => null);
          }}
        />
        <Button
          flex
          kind="outline"
          icon="link"
          title={t('qr_copy')}
          onPress={async () => {
            await Clipboard.setStringAsync(url);
            toast(t('qr_copied'));
          }}
        />
      </Row>
    </>
  );
}

const st = StyleSheet.create({
  code: { alignSelf: 'center', padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.bg },
});
