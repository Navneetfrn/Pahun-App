import { View } from 'react-native';
import { closeSheet, openSheet } from './overlay';
import { Button, Hero, Pill, T } from './ui';
import { IMG } from '@/data/images';

/** Video player sheet. Real lessons stream from the CDN (HLS) once artisans upload them. */
export function openVideo(title = 'Craft process') {
  openSheet(
    <View>
      <Hero src={IMG.learn_hero} play />
      <T bold style={{ marginTop: 10 }}>{title}</T>
      <T v="sm" mute style={{ marginVertical: 6 }}>Captions: English (auto-translated from the artisan's own language). Change in Settings.</T>
      <View style={{ backgroundColor: '#000000cc', padding: 10, borderRadius: 8 }}>
        <T v="sm" style={{ color: '#F7F5F0' }}>"First we tie the threads tightly where the colour must not go…"</T>
      </View>
    </View>,
  );
}

export function openLive() {
  openSheet(
    <View>
      <Hero src={IMG.v4}>
        <View style={{ position: 'absolute', top: 10, left: 10 }}><Pill text="● Live" kind="solid" /></View>
      </Hero>
      <T bold style={{ marginTop: 10 }}>Madhubani freehand borders with Ananya Devi</T>
      <T v="sm" mute style={{ marginBottom: 12 }}>218 watching · ask a question in the chat</T>
      <Button title="Leave" onPress={closeSheet} />
    </View>,
  );
}
