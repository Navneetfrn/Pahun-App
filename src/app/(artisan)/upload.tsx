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
import { notifyFollowers } from '@/services/notifications';
import { useApp } from '@/store/app';
import { border, colors, radius, size, space } from '@/theme';

/**
 * Add new work. On publish: the backend cleans the photos (if on) and, if "Tell my followers"
 * is on, sends a push notification to every follower asking them to support and share.
 */
export default function Upload() {
  const t = useT();
  const clean = useApp((s) => s.toggles.clean);
  const toggle = useApp((s) => s.toggle);
  const cur = useApp((s) => s.currency);
  const name = useApp((s) => s.displayName) || 'Artisan';
  const addSent = useApp((s) => s.addSentUpdate);
  const [media, setMedia] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [story, setStory] = useState('');
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState(0);
  const [tell, setTell] = useState(true);
  const pr = +price.replace(/\D/g, '');

  const pick = async (camera: boolean) => {
    const perm = camera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return toast('Allow access in Settings');
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images', 'videos'], quality: 0.85, allowsMultipleSelection: !camera, selectionLimit: 10, videoMaxDuration: 120 };
    const r = camera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (!r.canceled) setMedia((m) => [...m, ...r.assets.map((a) => a.uri)].slice(0, 10));
  };

  const publish = async () => {
    if (!title.trim() || !pr || !media.length) return toast('Add a photo, title and price');
    // TODO(api): POST /artisan/products (multipart). Server queues photo clean-up and moderation.
    if (tell) {
      const r = await notifyFollowers({ title: name, body: `New: ${title.trim()} · Please support and share`, askToShare: true });
      addSent({ id: String(Date.now()), text: `New: ${title.trim()}`, at: Date.now(), reached: r.sent });
      toast(`Published · ${r.sent.toLocaleString('en-IN')} followers told`);
    } else toast('Published');
    setMedia([]); setTitle(''); setStory(''); setPrice('');
    router.navigate('/dash');
  };

  return (
    <Screen>
      <Header back={false} title={t('uploadT')} right={<LangChip />} />
      <Body>
        <View style={st.drop}>
          <Row wrap gap="sm" style={st.center}>
            {(media.length ? media.map((u) => ({ uri: u })) : [IMG.upload_thumb]).map((src, i) => <Image key={i} source={src} style={st.thumb} contentFit="cover" />)}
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
