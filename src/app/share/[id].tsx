import { Linking, Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Icon, type IconName } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Avatar, Body, Card, Col, Grid, Half, Heading, Header, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS, craftById } from '@/data/sample';
import { WEB_DOMAIN, artisanLink, shareText } from '@/lib/links';
import { recordShare } from '@/services/titles';
import { border, colors, fonts, imageHeight, radius, size, space } from '@/theme';

/** Patrons share an artisan's story card and their link pahun.in/<slug>. */
export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id] ?? ARTISANS.ananya;
  const p = Object.values(PRODUCTS).find((x) => x.by === a.id);
  const url = artisanLink(a.slug);
  const txt = shareText(a.name, a.role, a.state, a.slug);
  const enc = encodeURIComponent(txt);

  const open = async (link: string, fallback?: string) => {
    try {
      await Linking.openURL(link);
    } catch {
      if (fallback) await Linking.openURL(fallback);
    }
  };

  const plats: [IconName, string, () => void][] = [
    ['wa', 'WhatsApp', () => open(`whatsapp://send?text=${enc}`, `https://wa.me/?text=${enc}`)],
    ['insta', 'Instagram', () => Share.share({ message: txt, url })],
    ['fb', 'Facebook', () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)],
    ['xl', 'X', () => open(`https://twitter.com/intent/tweet?text=${enc}`)],
    ['pint', 'Pinterest', () => open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}`)],
    ['link', 'Copy link', async () => { await Clipboard.setStringAsync(url); toast('Link copied'); }],
  ];

  return (
    <Screen bottom>
      <Header title="Share story" info={INFO.share} />
      <Body>
        <View style={st.card}>
          {p && <Image source={IMG[p.img]} style={st.cardImg} contentFit="cover" />}
          <Col gap="sm" style={st.cardText}>
            <Image source={IMG.logo} style={st.logo} contentFit="contain" />
            <T v="title3" style={st.serif}>Support {a.name}</T>
            <T v="footnote">{craftById(a.craft)?.name} · {a.state}</T>
            <View style={st.grow} />
            <Row align="flex-end">
              <Avatar src={IMG[a.av]} size="md" ring />
              <View style={st.grow} />
              <View style={st.qr}><QRCode value={url} size={size.thumb} color={colors.ink} backgroundColor={colors.bg} /></View>
            </Row>
            <T v="caption" tone="mute">{WEB_DOMAIN}/{a.slug}</T>
          </Col>
        </View>
        <Heading text="Share to" />
        <Grid>
          {plats.map(([i, l, fn]) => (
            <Half key={l}><Card row onPress={() => { recordShare(`artisan:${a.id}`); fn(); }}><Icon name={i} /><T v="headline">{l}</T></Card></Half>
          ))}
        </Grid>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  serif: { fontFamily: fonts.serif },
  card: { flexDirection: 'row', minHeight: imageHeight.hero + space.xl, borderRadius: radius.lg, overflow: 'hidden', borderWidth: border.hairline, borderColor: colors.line, backgroundColor: colors.panel },
  cardImg: { width: '44%' },
  cardText: { flex: 1, padding: space.md },
  logo: { width: size.hCard / 2, height: size.touch - space.sm },
  qr: { padding: space.xs, backgroundColor: colors.bg, borderRadius: radius.sm },
});
