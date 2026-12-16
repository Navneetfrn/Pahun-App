import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { toast } from '@/components/overlay';
import { openSafety } from '@/components/SafetySheet';
import { Avatar, Body, Button, Card, Header, Initials, Pill, Row, Screen, Stat, T } from '@/components/ui';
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

  useEffect(() => {
    let live = true;
    loadArtisan(idOrSlug)
      .then((r) => live && setA(r))
      .catch((e) => live && setFailed((e as Error).message));
    return () => {
      live = false;
    };
  }, [idOrSlug]);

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
    setFollow(a.id, !followed).catch(() => toast('Could not save. We’ll try again when you’re online.'));
    toast(followed ? 'Unfollowed' : `Following ${first(a.name)}. You’ll see their new work first.`);
  };
  const where = [a.village, a.state].filter(Boolean).join(', ');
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
        {a.bio ? (
          <T v="body">{a.bio}</T>
        ) : (
          <Card tone="panel">
            <T v="headline">{first(a.name)} has just joined</T>
            <T v="subhead" tone="mute">
              Their story, photos and pieces for sale will show here as they add them. Follow to hear first.
            </T>
          </Card>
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
