import { Linking, Pressable, Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Avatar, Body, Card, Header, Note, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS, craftById } from '@/data/sample';
import { WEB_DOMAIN, artisanLink, shareText } from '@/lib/links';
import { useApp } from '@/store/app';
import { colors, fonts } from '@/theme';

/** "Amplify craft": patrons share an artisan's story card and link pahun.in/<slug>. */
export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id] ?? ARTISANS.ananya;
  const me = useApp((s) => s.displayName) || 'A Pahun patron';
  const p = Object.values(PRODUCTS).find((x) => x.by === a.id);
  const url = artisanLink(a.slug);
  const txt = shareText(a.name, a.role, a.state, a.slug);
  const enc = encodeURIComponent(txt);

  const open = async (link: string, fallback?: string) => {
    try {
      await Linking.openURL(link);
      toast('+150 patron reach points');
    } catch {
      if (fallback) await Linking.openURL(fallback);
    }
  };

  const plats: [IconName, string, () => void][] = [
    ['wa', 'WhatsApp', () => open(`whatsapp://send?text=${enc}`, `https://wa.me/?text=${enc}`)],
    ['xl', 'Share on X', () => open(`https://twitter.com/intent/tweet?text=${enc}`)],
    ['fb', 'Facebook', () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)],
    ['pint', 'Pinterest', () => open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}`)],
    ['insta', 'Instagram & more', () => Share.share({ message: txt, url })],
    ['link', 'Copy link', async () => { await Clipboard.setStringAsync(url); toast('Copied ' + url.replace('https://', '')); }],
  ];

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="Amplify craft" sub="Share to your socials" />
      <Body>
        <Note center style={{ backgroundColor: colors.panel }}>
          <T bold style={{ fontSize: 14.5 }}>Help {a.name} reach new patrons!</T>
          <T v="sm">Your share brings authentic Indian art to the world.</T>
        </Note>
        <Card style={{ marginTop: 12 }}>
          <Row style={{ marginBottom: 10 }}>
            <Avatar src={IMG.maya} size={34} />
            <View><T v="xs" mute>Shared by patron</T><T v="sm" bold>{me}</T></View>
          </Row>
          <View style={{ flexDirection: 'row', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, backgroundColor: colors.panel, minHeight: 230 }}>
            {p && <Image source={IMG[p.img]} style={{ width: '44%' }} contentFit="cover" />}
            <View style={{ flex: 1, padding: 12, gap: 6 }}>
              <Image source={IMG.logo} style={{ width: 84, height: 46 }} contentFit="contain" />
              <T style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 22 }}>Support {a.name}:</T>
              <T v="xs">Preserving the {craftById(a.craft)?.name.toLowerCase()} tradition. Hand-made in {a.state}.</T>
              <View style={{ flex: 1 }} />
              <Row style={{ alignItems: 'flex-end' }}>
                <Avatar src={IMG[a.av]} size={46} />
                <View style={{ flex: 1 }} />
                <View style={{ backgroundColor: colors.bg, padding: 3, borderRadius: 4 }}><QRCode value={url} size={58} color={colors.ink} backgroundColor={colors.bg} /></View>
              </Row>
              <T v="xs" mute style={{ textAlign: 'right' }}>{WEB_DOMAIN}/{a.slug}</T>
            </View>
          </View>
        </Card>
        <T v="h3">Sharing platform</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {plats.map(([i, l, fn]) => (
            <Pressable key={l} onPress={fn} accessibilityRole="button" style={{ width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 14 }}>
              <Icon name={i} size={16} /><T v="sm">{l}</T>
            </Pressable>
          ))}
        </View>
        <Note center style={{ marginTop: 12, backgroundColor: colors.panel }}>
          <T v="sm" style={{ textAlign: 'center' }}>Patrons who share help artisans reach buyers outside their state. Each share earns <T v="sm" bold>+150 patron reach points</T>.</T>
        </Note>
      </Body>
    </Screen>
  );
}
