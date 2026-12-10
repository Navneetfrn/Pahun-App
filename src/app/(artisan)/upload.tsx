import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Button, Field, Foot, Header, Pill, Row, Screen, Segmented, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { useT } from '@/i18n';
import { dualPrice } from '@/lib/money';
import { useApp } from '@/store/app';
import { colors } from '@/theme';

/**
 * Add new work. Photos are uploaded to the backend, which runs background removal and
 * colour correction (production ML model to be chosen; see README) when "Auto-clean" is on.
 */
export default function Upload() {
  const t = useT();
  const clean = useApp((s) => s.toggles.clean);
  const toggle = useApp((s) => s.toggle);
  const cur = useApp((s) => s.currency);
  const [media, setMedia] = useState<{ uri: string; type: 'image' | 'video' }[]>([]);
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [style, setStyle] = useState('');
  const [region, setRegion] = useState('');
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState(0);
  const pr = +price.replace(/\D/g, '');

  const pick = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      toast('Allow access in Settings to add photos');
      return;
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images', 'videos'], quality: 0.85, allowsMultipleSelection: !camera, selectionLimit: 10, videoMaxDuration: 120 };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (r.canceled) return;
    setMedia((m) => [...m, ...r.assets.map((a) => ({ uri: a.uri, type: a.type === 'video' ? ('video' as const) : ('image' as const) }))].slice(0, 10));
    toast(clean ? 'Added. Background removal and colour correction run when you publish.' : 'Photo added');
  };

  const publish = () => {
    if (!title.trim() || !pr || !media.length) {
      toast('Add a photo, a title and a price');
      return;
    }
    // TODO(api): POST /artisan/products with multipart media; server queues clean-up and moderation.
    toast('Published. Followers will see it in their feed.');
    setMedia([]); setTitle(''); setStory(''); setPrice('');
    router.navigate('/dash');
  };

  return (
    <Screen>
      <Header back={false} title={t('uploadT')} right={<LangChip />} />
      <Body>
        <View style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.line, borderRadius: 14, backgroundColor: colors.panel, padding: 16, alignItems: 'center', gap: 10 }}>
          {media.length ? (
            <Row gap={8} style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
              {media.map((m) => (
                <Image key={m.uri} source={{ uri: m.uri }} style={{ width: 72, height: 72, borderRadius: 10, borderWidth: 3, borderColor: colors.bg }} contentFit="cover" />
              ))}
            </Row>
          ) : (
            <Image source={IMG.upload_thumb} style={{ width: 96, height: 96, borderRadius: 12, borderWidth: 3, borderColor: colors.bg }} />
          )}
          <Row gap={8}>
            <Button small kind="ghost" icon="plus" title="Photos & video" onPress={() => pick(false)} style={{ backgroundColor: colors.bg }} />
            <Button small kind="ghost" icon="eye" title="Camera" onPress={() => pick(true)} style={{ backgroundColor: colors.bg }} />
          </Row>
          <T v="xs" mute>Up to 10 photos or videos</T>
        </View>
        <Pressable onPress={() => toggle('clean')} style={{ flexDirection: 'row', gap: 6, marginVertical: 10 }} accessibilityRole="switch" accessibilityState={{ checked: clean }}>
          <Pill text="Background removal" icon="wand" kind={clean ? 'outline' : 'panel'} />
          <Pill text="Colour correction" icon="palette" kind={clean ? 'outline' : 'panel'} />
        </Pressable>
        <Field label="Craft title" value={title} onChangeText={setTitle} placeholder="e.g. Hand-painted Madhubani Tree of Life" />
        <Field label="Craft story & heritage notes" value={story} onChangeText={setStory} multiline placeholder="Why you made it, what the symbols mean, how long it took…" />
        <Field label="Style & GI tag" value={style} onChangeText={setStyle} placeholder="e.g. Madhubani painting · GI application 37" />
        <Field label="Region & location" value={region} onChangeText={setRegion} placeholder="e.g. Ranti village, Madhubani, Bihar" />
        <Field label="Price (₹)" value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="12000" hint={pr ? `Shown to patrons as ${dualPrice(pr, cur)}` : 'You are always paid in ₹'} />
        <T v="sm" bold style={{ marginBottom: 6 }}>Sell as</T>
        <Segmented items={['Ready to ship', 'Made to order']} value={mode} onChange={setMode} />
      </Body>
      <Foot inTabs><Button flex icon="upload" title={t('publish')} onPress={publish} /></Foot>
    </Screen>
  );
}
