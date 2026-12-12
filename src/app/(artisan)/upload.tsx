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
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState(0);
  const [tell, setTell] = useState(true);
  const pr = +price.replace(/\D/g, '');

  const pick = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return toast('Allow access in Settings');
    // Photos come as base64 so they can be sent to the review queue in one request.
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7, base64: true, allowsMultipleSelection: !camera, selectionLimit: 10 };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!r.canceled) setMedia((m) => [...m, ...r.assets].slice(0, 10));
  };

  const publish = async () => {
    if (!title.trim() || !pr || !media.length) return toast('Add a photo, title and price');
    if (sending) return;
    setSending(true);
    try {
      if (config.supabaseUrl) {
        const photos = media.filter((a) => a.base64).map((a) => `data:${a.mimeType === 'image/png' ? 'image/png' : 'image/jpeg'};base64,${a.base64}`);
        await submitForReview({ artisanId: slugify(name), artisanName: name, lang, title: title.trim(), story: story.trim(), price: pr, mode: mode ? 'Made to order' : 'Ready to ship', tell, photos });
      }
      toast(tell ? 'Sent for review · followers are told when it’s live' : 'Sent for review');
    } catch (e) {
      setSending(false);
      return toast((e as Error).message);
    }
    setSending(false);
    setMedia([]); setTitle(''); setStory(''); setPrice('');
    router.navigate('/followers');
  };

  return (
    <Screen>
      <Header back={false} title={t('uploadT')} right={<LangChip />} />
      <Body>
        <View style={st.drop}>
          <Row wrap gap="sm" style={st.center}>
            {(media.length ? media.map((a) => ({ uri: a.uri })) : [IMG.upload_thumb]).map((src, i) => <Image key={i} source={src} style={st.thumb} contentFit="cover" />)}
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

const st = StyleSheet.create({
  center: { justifyContent: 'center' },
  drop: { alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: border.strong, borderStyle: 'dashed', borderColor: colors.line, backgroundColor: colors.panel },
  thumb: { width: size.thumb + space.lg, height: size.thumb + space.lg, borderRadius: radius.md, borderWidth: border.ring, borderColor: colors.bg },
});
