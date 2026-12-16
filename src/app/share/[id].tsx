import { MSG } from '@/data/messages';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { Avatar, Body, Card, Col, Grid, Half, Heading, Header, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS, craftById, type Artisan } from '@/data/sample';
import { artisanLink, shareText } from '@/lib/links';
import { platformById } from '@/lib/sharePlatforms';
import { getShareLink, recordShare } from '@/services/titles';
import { useApp } from '@/store/app';
import { border, colors, fonts, imageHeight, radius, size, space } from '@/theme';

/** Patrons share an artisan's story card and their link pahun.in/<slug>. */
export default function ShareScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id];
  if (!a) return <Screen><Header title="Not found" /></Screen>;
  return <ShareCard a={a} />;
}

function ShareCard({ a }: { a: Artisan }) {
  const p = Object.values(PRODUCTS).find((x) => x.by === a.id);
  // The patron's own short link when signed in (clicks count toward their title), else the public page.
  const [url, setUrl] = useState(artisanLink(a.slug));
  useEffect(() => {
    let live = true;
    getShareLink(`artisan:${a.slug}`).then((u) => { if (live && u) setUrl(u); });
    return () => { live = false; };
  }, [a.slug]);
  const txt = shareText(a.name, a.role, a.state, a.slug).replace(artisanLink(a.slug), url);
  const post = { title: `Support ${a.name} on Pahun`, text: txt, url };
  const picked = useApp((s) => s.sharePlatforms).map(platformById).filter((pl) => !!pl);

  const go = async (fn: () => Promise<string | void>) => {
    recordShare(`artisan:${a.slug}`);
    try {
      const note = await fn();
      if (note) toast(note);
    } catch {
      toast(MSG.cantOpen);
    }
  };
  const copy = async () => { await Clipboard.setStringAsync(url); recordShare(`artisan:${a.slug}`); toast(MSG.copied); };

  return (
    <Screen bottom>
      <Header title="Share story" info={INFO.share} />
      <Body>
        <View style={st.card}>
          {p && <Image source={IMG[p.img]} accessibilityLabel="" style={st.cardImg} contentFit="cover" />}
          <Col gap="sm" style={st.cardText}>
            <Image source={IMG.logo} accessibilityLabel="Pahun" style={st.logo} contentFit="contain" />
            <T v="title3" style={st.serif}>Support {a.name}</T>
            <T v="footnote">{craftById(a.craft)?.name} · {a.state}</T>
            <View style={st.grow} />
            <Row align="flex-end">
              <Avatar src={IMG[a.av]} size="md" ring />
              <View style={st.grow} />
              <View style={st.qr}><QRCode value={url} size={size.thumb} color={colors.ink} backgroundColor={colors.bg} /></View>
            </Row>
            <T v="caption" tone="mute">{url.replace(/^https:\/\//, '')}</T>
          </Col>
        </View>
        <Heading text="Share to" />
        <Grid>
          {picked.map((pl) => (
            <Half key={pl.id}><Card row onPress={() => go(() => pl.open(post))}><Icon name={pl.icon} /><T v="headline">{pl.name}</T></Card></Half>
          ))}
          <Half><Card row onPress={() => go(async () => { await Share.share({ message: txt, url }); })}><Icon name="share" /><T v="headline">Other</T></Card></Half>
          <Half><Card row onPress={copy}><Icon name="link" /><T v="headline">Copy link</T></Card></Half>
        </Grid>
        <T v="footnote" tone="mute" onPress={() => router.push('/me/social')}>Change your share buttons in Profile, Sharing platforms.</T>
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
