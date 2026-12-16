import { MSG } from '@/data/messages';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { openAskTo } from '@/components/AskSheet';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { openSafety } from '@/components/SafetySheet';
import { Avatar, Body, Button, Card, Grid, Half, Heading, Header, Initials, Photo, Pill, Row, Screen, Stat, T, Tile } from '@/components/ui';
import { inr } from '@/lib/money';
import { loadArtisanSocials, loadWorks, type LiveWork } from '@/services/artisans';
import { profileUrl } from '@/lib/sharePlatforms';
import { setFollow } from '@/services/notifications';
import { loadArtisan, type LiveArtisan } from '@/services/stalls';
import { useApp } from '@/store/app';
import { space } from '@/theme';

const first = (name: string) => name.split(' ')[0];

/**
 * The page of an artisan who joined Pahun for real (for example at their mela stall, from a QR
 * sticker): photo, name, craft, followers and Follow. Their story and works fill in as they add them.
 */
export function LiveArtisanPage({ idOrSlug }: { idOrSlug: string }) {
  const [a, setA] = useState<LiveArtisan | null | undefined>(undefined);
  const [failed, setFailed] = useState('');
  const signedIn = useApp((s) => s.signedIn);
  const setAfterSignIn = useApp((s) => s.setAfterSignIn);
  const followed = useApp((s) => (a ? !!s.follows[a.id] : false));
  const toggleFollow = useApp((s) => s.toggleFollow);
  const [extra, setExtra] = useState(0);
  const [works, setWorks] = useState<LiveWork[]>([]);
  const [socials, setSocials] = useState<Record<string, string>>({});

  useEffect(() => {
    let live = true;
    loadArtisan(idOrSlug)
      .then((r) => live && setA(r))
      .catch((e) => live && setFailed((e as Error).message));
    return () => {
      live = false;
    };
  }, [idOrSlug]);
  // Their pieces on show (published by staff after review).
  useEffect(() => {
    if (!a) return;
    let live = true;
    loadWorks(a.id).then((w) => live && setWorks(w)).catch(() => null);
    loadArtisanSocials(a.id).then((l) => live && setSocials(l)).catch(() => null);
    return () => {
      live = false;
    };
  }, [a]);

  if (failed)
    return (
      <Screen>
        <Header title="Artisan" />
        <Body>
          <T v="callout" tone="mute">
            {failed}
          </T>
        </Body>
      </Screen>
    );
  if (a === undefined)
    return (
      <Screen>
        <Header title="" />
        <Body>
          <T v="callout" tone="mute">
            Opening…
          </T>
        </Body>
      </Screen>
    );
  if (a === null)
    return (
      <Screen>
        <Header title="Not found" />
        <Body>
          <T v="callout" tone="mute">
            This page isn’t on Pahun (yet).
          </T>
        </Body>
      </Screen>
    );

  const follow = () => {
    if (!signedIn) {
      setAfterSignIn({ href: `/artisan/${a.id}`, label: `follow ${a.name}` });
      router.push('/welcome');
      return;
    }
    toggleFollow(a.id);
    setExtra((n) => n + (followed ? -1 : 1));
    setFollow(a.id, !followed).catch(() => toast(MSG.willSend));
    toast(followed ? 'Unfollowed' : `Following ${first(a.name)}. You’ll see their new work first.`);
  };
  const where = [a.village, a.state].filter(Boolean).join(', ');
  /** Asks to sign in first, then comes back to this page. */
  const needSignIn = (what: string) => {
    if (signedIn) return false;
    setAfterSignIn({ href: `/artisan/${a.id}`, label: what });
    router.push('/welcome');
    return true;
  };
  const message = () => !needSignIn(`message ${a.name}`) && openAskTo(a);
  // "I'm interested": no payment yet; the artisan gets a message about the piece and replies.
  const interested = (w: LiveWork) => {
    if (needSignIn(`ask about ${w.title}`)) return;
    closeSheet();
    openAskTo(a, 'message', `Namaste ${first(a.name)}, I'm interested in "${w.title}" (${inr(w.priceInr)}). Is it available?`);
  };
  const openWork = (w: LiveWork) =>
    openSheet(
      <>
        {!!w.photo && <Photo src={{ uri: w.photo }} h="hero" label={w.title} />}
        <T v="title2">{w.title}</T>
        <T v="price">{inr(w.priceInr)}</T>
        {!!w.story && <T v="body">{w.story}</T>}
        {w.stock < 1 && <Pill text="Sold out" kind="outline" />}
        <Button icon="heart" title="I'm interested" onPress={() => interested(w)} />
        <T v="footnote" tone="mute">
          {first(a.name)} gets your message and replies in the app. Online payment is coming soon.
        </T>
      </>,
    );
  return (
    <Screen>
      <Header title={a.name} />
      <Body>
        <View style={st.top}>
          {a.avatar ? <Avatar src={{ uri: a.avatar }} size="xl" ring /> : <Initials name={a.name} size="xl" />}
          <T v="title1" center>
            {a.name}
          </T>
          {(a.craft || where) && (
            <T v="callout" tone="mute" center>
              {[a.craft, where].filter(Boolean).join(' · ')}
            </T>
          )}
          <Row gap="xs" wrap style={st.center}>
            {a.verified ? <Pill text="Verified by Pahun" icon="badge" kind="solid" /> : <Pill text="New on Pahun" kind="outline" />}
          </Row>
        </View>
        <Row gap="sm">
          <Stat value={String(Math.max(0, a.followers + extra))} label="Followers" />
        </Row>
        <Button
          kind={followed ? 'soft' : 'primary'}
          icon={followed ? 'check' : 'plus'}
          title={followed ? 'Following' : signedIn ? `Follow ${first(a.name)}` : `Sign in to follow ${first(a.name)}`}
          onPress={follow}
        />
        <Button kind="outline" icon="msg" title={`Message ${first(a.name)}`} onPress={message} />
        {a.bio ? (
          <T v="body">{a.bio}</T>
        ) : works.length ? null : (
          <Card tone="panel">
            <T v="headline">{first(a.name)} has just joined</T>
            <T v="subhead" tone="mute">
              Their story, photos and pieces for sale will show here as they add them. Follow to hear first.
            </T>
          </Card>
        )}
        {Object.keys(socials).length > 0 && (
          <Row gap="xs" wrap>
            {Object.entries(socials).map(([name, v]) => {
              const url = profileUrl(name, v);
              return <Button key={name} small kind="soft" icon="link" title={name} disabled={!url} onPress={() => url && Linking.openURL(url).catch(() => null)} />;
            })}
          </Row>
        )}
        {works.length > 0 && (
          <>
            <Heading text="Pieces" />
            <Grid>
              {works.map((w) => (
                <Half key={w.id}>
                  <Tile src={w.photo ? { uri: w.photo } : undefined} title={w.title} sub={inr(w.priceInr)} badge={w.stock < 1 ? 'Sold out' : undefined} onPress={() => openWork(w)} />
                </Half>
              ))}
            </Grid>
          </>
        )}
        {signedIn && (
          <View style={st.left}>
            <Button small kind="outline" icon="shield" title="Report or block" onPress={() => openSafety({ kind: 'artisan', id: a.id, userId: a.id, name: a.name })} />
          </View>
        )}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  top: { alignItems: 'center', gap: space.xs },
  center: { justifyContent: 'center' },
  left: { alignItems: 'flex-start' },
});
