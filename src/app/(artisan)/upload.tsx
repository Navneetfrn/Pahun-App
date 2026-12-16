import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Button, Field, Foot, Header, ListRow, List, Row, Screen, Segmented, T, Toggle } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { useT } from '@/i18n';
import { dualPrice } from '@/lib/money';
import { cleanPhotoDataUrl } from '@/lib/photos';
import { askWithReason } from '@/lib/permissions';
import { config } from '@/services/config';
import { slugify, submitForReview } from '@/services/submissions';
import { useApp } from '@/store/app';
import { border, colors, radius, size, space } from '@/theme';

/**
 * Add new work. Uploads go to the Pahun team's review queue (admin panel) first: they tidy the
 * text and photos, then publish. Once it is live, and if "Tell my followers" is on, the server
 * pushes a notification to every follower asking them to support and share.
 */
export default function Upload() {
  const t = useT();
  const clean = useApp((s) => s.toggles.clean);
  const toggle = useApp((s) => s.toggle);
  const cur = useApp((s) => s.currency);
  const lang = useApp((s) => s.artisanLang);
  const name = useApp((s) => s.displayName) || 'Artisan';
  const [media, setMedia] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [sending, setSending] = useState(false);
  // Title, story, price and mode are kept in the store as a draft, so leaving the screen loses nothing.
  const draft = useApp((s) => s.uploadDraft);
  const setDraft = (p: Partial<typeof draft>) => useApp.setState((s) => ({ uploadDraft: { ...s.uploadDraft, ...p } }));
  const { title, story, price, mode } = draft;
  const setTitle = (v: string) => setDraft({ title: v });
  const setStory = (v: string) => setDraft({ story: v });
  const setPrice = (v: string) => setDraft({ price: v });
  const setMode = (v: number) => setDraft({ mode: v });
  const [tell, setTell] = useState(true);
  const pr = +price.replace(/\D/g, '');

  const pick = async (camera: boolean) => {
    const text = { title: t('perm_t'), body: t(camera ? 'perm_cam_b' : 'perm_photo_b'), ok: t('perm_ok'), cancel: t('not_now'), settings: t('perm_settings') };
    const ok = camera
      ? await askWithReason(ImagePicker.getCameraPermissionsAsync, ImagePicker.requestCameraPermissionsAsync, text)
      : await askWithReason(() => ImagePicker.getMediaLibraryPermissionsAsync(), () => ImagePicker.requestMediaLibraryPermissionsAsync(), text);
    if (!ok) return;
    // No EXIF from the picker; before sending, each photo is saved afresh without its location (lib/photos).
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, exif: false, allowsMultipleSelection: !camera, selectionLimit: 10 };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!r.canceled) setMedia((m) => [...m, ...r.assets].slice(0, 10));
  };

  const publish = async () => {
    if (!title.trim() || !pr || !media.length) return toast('Add a photo, title and price');
    if (sending) return;
    setSending(true);
    try {
      if (config.supabaseUrl) {
        // Sent as clean JPEGs: no GPS location or other hidden photo details.
        const photos = await Promise.all(media.map((a) => cleanPhotoDataUrl(a.uri, a)));
        await submitForReview({ artisanId: slugify(name), artisanName: name, lang, title: title.trim(), story: story.trim(), price: pr, mode: mode ? 'Made to order' : 'Ready to ship', tell, photos });
      }
      toast(tell ? 'Sent for review · followers are told when it’s live' : 'Sent for review');
    } catch (e) {
      setSending(false);
      return toast((e as Error).message);
    }
    setSending(false);
    const sent = title.trim();
    setMedia([]);
    useApp.setState({ uploadDraft: { title: '', story: '', price: '', mode: 0 } });
    router.navigate({ pathname: '/published', params: { title: sent, tell: tell ? '1' : '' } });
  };

  return (
    <Screen>
      <Header back={false} title={t('uploadT')} right={<LangChip />} />
      <Body>
        <UploadProgress steps={[media.length > 0, !!title.trim(), !!story.trim(), pr > 0]} saved={!!(title || story || price)} />
        <View style={st.drop}>
          <Row wrap gap="sm" style={st.center}>
            {(media.length ? media.map((a) => ({ uri: a.uri })) : [IMG.upload_thumb]).map((src, i) => <Image key={i} source={src} accessibilityLabel={`Photo ${i + 1}`} style={st.thumb} contentFit="cover" />)}
          </Row>
          <Row gap="sm">
            <Button small kind="outline" icon="plus" title="Photos" onPress={() => pick(false)} />
            <Button small kind="outline" icon="eye" title="Camera" onPress={() => pick(true)} />
          </Row>
          <T v="footnote" tone="mute">Up to 10</T>
        </View>
        <Field label="Title" value={title} onChangeText={setTitle} placeholder="Tree of Life painting" />
        <Field label="Story" info="Why you made it, what the symbols mean, how long it took." value={story} onChangeText={setStory} multiline />
        <Field label="Price (₹)" info={INFO.paidInRupees} value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="12000" />
        {pr > 0 && <T v="subhead" tone="mute">Patrons see {dualPrice(pr, cur)}</T>}
        <Segmented items={['Ready to ship', 'Made to order']} value={mode} onChange={setMode} />
        <List>
          <ListRow icon="wand" title="Clean up photos" right={<Toggle label="Clean up photos" value={clean} onChange={() => toggle('clean')} />} />
          <ListRow icon="bell" title="Tell my followers" last right={<Toggle label="Tell my followers" value={tell} onChange={setTell} />} />
        </List>
      </Body>
      <Foot inTabs><Button flex icon="upload" title={t('publish')} onPress={publish} /></Foot>
    </Screen>
  );
}

/** Goal-gradient: a bar that fills as each part is added, and names the next part. */
function UploadProgress({ steps, saved }: { steps: boolean[]; saved: boolean }) {
  const t = useT();
  const done = steps.filter(Boolean).length;
  const nextKey = (['upNextPhotos', 'upNextTitle', 'upNextStory', 'upNextPrice'] as const)[steps.indexOf(false)];
  return (
    <View style={st.prog} accessibilityLabel={`${done} / ${steps.length}`}>
      <Row>
        <T v="headline" style={st.grow}>{t('upDone').replace('{n}', String(done)).replace('{of}', String(steps.length))}</T>
        {saved && <T v="footnote" tone="mute">{t('draftSaved')}</T>}
      </Row>
      <View style={st.track}><View style={[st.fill, { width: `${Math.max(done / steps.length, 0.04) * 100}%` }]} /></View>
      <T v="subhead" tone="mute">{nextKey ? t(nextKey) : t('upReady')}</T>
    </View>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  prog: { gap: space.xs },
  track: { height: space.xs, borderRadius: radius.pill, backgroundColor: colors.panel, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.red },
  center: { justifyContent: 'center' },
  drop: { alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: border.strong, borderStyle: 'dashed', borderColor: colors.line, backgroundColor: colors.panel },
  thumb: { width: size.thumb + space.lg, height: size.thumb + space.lg, borderRadius: radius.md, borderWidth: border.ring, borderColor: colors.bg },
});
