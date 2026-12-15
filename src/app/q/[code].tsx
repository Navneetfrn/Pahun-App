import { useEffect, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Avatar, Body, Button, Card, Initials, LinkText, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { openStallCode, storeLinks, type StallScan } from '@/services/stalls';
import { useApp } from '@/store/app';
import { colors, space } from '@/theme';

const first = (name: string) => name.split(' ')[0];
const ua = () => (Platform.OS === 'web' && typeof navigator !== 'undefined' ? navigator.userAgent : '');

/**
 * A stall sticker, https://pahun.in/q/<code>. With the app installed the phone opens it here.
 * Signed in: straight to the artisan's page. Not signed in: who the artisan is, then sign in and
 * land on their page. In a browser (no app): get the app, or carry on in the browser.
 */
export default function StallSticker() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const signedIn = useApp((s) => s.signedIn);
  const setAfterSignIn = useApp((s) => s.setAfterSignIn);
  const [scan, setScan] = useState<StallScan | null>(null);
  const [failed, setFailed] = useState('');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let live = true;
    openStallCode(String(code ?? ''))
      .then((r) => {
        if (!live) return;
        setFailed('');
        if (r.status === 'linked' && signedIn) router.replace(`/artisan/${r.artisan.id}`);
        else setScan(r);
      })
      .catch((e) => live && setFailed((e as Error).message));
    return () => {
      live = false;
    };
  }, [code, signedIn, tries]);

  if (failed) {
    return (
      <Screen>
        <Body>
          <Logo />
          <T v="title2" center>
            No connection
          </T>
          <T v="callout" tone="mute" center>
            {failed}
          </T>
          <Button
            title="Try again"
            onPress={() => {
              setFailed('');
              setTries((n) => n + 1);
            }}
          />
        </Body>
      </Screen>
    );
  }
  if (!scan)
    return (
      <Screen>
        <View style={st.wait}>
          <Logo />
          <T v="callout" tone="mute">
            Opening…
          </T>
        </View>
      </Screen>
    );

  if (scan.status !== 'linked') {
    const soon = scan.status === 'unused';
    return (
      <Screen>
        <Body>
          <Logo />
          <T v="title1" center>
            {soon ? 'This stall is joining Pahun soon' : 'This isn’t a Pahun code'}
          </T>
          <T v="callout" tone="mute" center>
            {soon
              ? 'The artisan here is setting up their page. Meanwhile, meet other makers from across India.'
              : 'Check the sticker, or explore Indian crafts and the people who make them.'}
          </T>
          <Button title="Explore crafts" icon="compass" onPress={() => router.replace(signedIn ? '/explore' : '/welcome')} />
        </Body>
      </Screen>
    );
  }

  const a = scan.artisan;
  const signInThenFollow = () => {
    setAfterSignIn({ href: `/artisan/${a.id}`, label: `follow ${a.name}` });
    router.push('/welcome');
  };
  const web = Platform.OS === 'web';
  const iphone = /iPhone|iPad|iPod/i.test(ua());
  const android = /Android/i.test(ua());
  const stores = [
    !iphone && storeLinks.android ? { title: 'Get it on Google Play', url: storeLinks.android } : null,
    !android && storeLinks.ios ? { title: 'Download on the App Store', url: storeLinks.ios } : null,
  ].filter((x): x is { title: string; url: string } => !!x);
  const where = [a.craft, [a.village, a.state].filter(Boolean).join(', ')].filter(Boolean).join(' · ');

  return (
    <Screen>
      <Body>
        <Logo />
        <Card center>
          {a.avatar ? <Avatar src={{ uri: a.avatar }} size="xl" ring /> : <Initials name={a.name} size="xl" />}
          <T v="title1" center>
            {a.name}
          </T>
          {!!where && (
            <T v="callout" tone="mute" center>
              {where}
            </T>
          )}
          <Row gap="xs" wrap style={st.center}>
            {a.verified && <Pill text="Verified by Pahun" icon="badge" kind="solid" />}
            <Pill text={`Stall sticker #${String(scan.number).padStart(3, '0')}`} kind="outline" />
          </Row>
        </Card>
        <T v="title3" center>
          Follow {first(a.name)} on Pahun
        </T>
        <T v="callout" tone="mute" center>
          See new work as it is made, message {first(a.name)} and buy straight from them, long after the mela.
        </T>
        {web && stores.length > 0 ? (
          <>
            {stores.map((s) => (
              <Button key={s.url} title={s.title} icon="store" onPress={() => Linking.openURL(s.url)} />
            ))}
            <T v="footnote" tone="mute" center>
              After installing, scan this sticker again to open {first(a.name)}’s page in the app.
            </T>
            <Button kind="outline" title="Continue in the browser" onPress={signInThenFollow} />
          </>
        ) : (
          <Button icon="plus" title={`Sign in to follow ${first(a.name)}`} onPress={signInThenFollow} />
        )}
        <View style={st.center}>
          <LinkText onPress={() => router.replace('/welcome')}>What is Pahun?</LinkText>
        </View>
      </Body>
    </Screen>
  );
}

function Logo() {
  return <Image source={IMG.logo} style={st.logo} contentFit="contain" accessibilityLabel="pahun" />;
}

const st = StyleSheet.create({
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: colors.bg },
  logo: { width: 140, height: 64, alignSelf: 'center' },
  center: { justifyContent: 'center', alignSelf: 'center' },
});
