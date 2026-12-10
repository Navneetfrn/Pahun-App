import { useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon, type IconName } from '@/components/Icon';
import { openVideo } from '@/components/media';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { Button, Field, Foot, IconButton, Note, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, PRODUCTS, craftById } from '@/data/sample';
import { dualPrice } from '@/lib/money';
import { useApp } from '@/store/app';
import { colors, fonts } from '@/theme';

function Acc({ icon, title, children, onPress }: { icon: IconName; title: string; children?: React.ReactNode; onPress?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onPress ?? (() => setOpen(!open))}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 10, marginTop: 8 }}>
        <Icon name={icon} />
        <T bold style={{ flex: 1, fontSize: 14 }}>{title}</T>
        <Icon name={onPress ? 'right' : 'down'} size={16} color={colors.mute} />
      </Pressable>
      {open && children && <View style={{ padding: 12 }}>{children}</View>}
    </View>
  );
}

export default function ArtisanProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = ARTISANS[id];
  const followed = useApp((s) => !!s.follows[id]);
  const toggleFollow = useApp((s) => s.toggleFollow);
  const cur = useApp((s) => s.currency);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [collY, setCollY] = useState(0);
  if (!a) return <Screen><T style={{ padding: 16 }}>Artisan not found.</T></Screen>;
  const c = craftById(a.craft)!;
  const prods = Object.values(PRODUCTS).filter((p) => p.by === a.id);

  const message = () =>
    openSheet(
      <View>
        <T v="h3" style={{ marginTop: 4 }}>Message {a.name}</T>
        <T v="sm" mute style={{ marginBottom: 8 }}>Messages are translated to {a.lang} for them, and their replies to English for you.</T>
        <Field label="Message" multiline placeholder="Ask about a custom piece…" />
        <Button title="Send" onPress={() => { closeSheet(); toast('Message sent'); }} />
      </View>,
    );

  return (
    <Screen>
      <Row style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
        <IconButton name="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/explore'))} />
        <Image source={IMG.logo} style={{ width: 76, height: 42 }} contentFit="contain" />
        <View style={{ flex: 1 }} />
        <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'flex-end' }}>
          <Row gap={3}><Icon name="pin" size={13} /><T v="xs">{a.loc}</T></Row>
          <Row gap={3}><Icon name="badge" size={13} color={colors.red} /><T v="xs" red>Verified artisan</T></Row>
        </View>
      </Row>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 24 }}>
        <Image source={IMG[a.img]} style={{ height: 210 }} contentFit="cover" accessibilityLabel={`${a.name} at work`} />
        <View style={{ padding: 16 }}>
          <Row>
            <View style={{ flex: 1 }}>
              <T v="h1" style={{ fontFamily: fonts.semibold, fontSize: 24 }}>{a.name}</T>
              <T v="sm" mute>{a.role} · {a.state}</T>
            </View>
            <Button small kind={followed ? 'ghost' : 'primary'} title={followed ? 'Following' : 'Follow'} onPress={() => { toggleFollow(a.id); toast(followed ? 'Unfollowed' : `Following ${a.name}`); }} />
          </Row>
          <Row gap={14} style={{ marginTop: 4 }}>
            <T v="xs" mute><T v="xs" bold>{a.followers}</T> followers</T>
            <Pressable onPress={message} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="msg" size={14} color={colors.mute} /><T v="xs" mute>Message</T></Pressable>
          </Row>
          <Note style={{ marginTop: 10, backgroundColor: colors.panel, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Icon name="badge" size={16} color={colors.red} />
            <T v="sm" style={{ flex: 1 }}><T v="sm" bold>GI tag certified:</T> {c.name} ({c.gi.replace('GI ', '')})</T>
          </Note>
          <View style={{ gap: 4, marginTop: 10 }}>
            <Row gap={6}><Icon name="award" size={16} /><T v="sm">{a.years} years heritage</T></Row>
            <Row gap={6}><Icon name="home" size={16} /><T v="sm">Village: {a.village}</T></Row>
          </View>
          <T v="h3">Story & heritage</T>
          <T v="sm">{a.story}</T>
          <Acc icon="clock" title="Origin & history"><T v="sm" mute>{a.origin}</T></Acc>
          <Acc icon="play" title="View craft process (video)" onPress={() => openVideo(`${c.name} with ${a.name}`)} />
          <Acc icon="award" title="Awards & recognition">
            {a.awards.length ? a.awards.map((w) => (<View key={w[0]} style={{ marginBottom: 6 }}><T v="sm" bold>{w[0]}</T><T v="xs" mute>{w[1]}</T></View>)) : <T v="sm" mute>No awards uploaded yet.</T>}
          </Acc>
          <Acc icon="palette" title={`The craft: ${c.name}`} onPress={() => router.push(`/craft/${c.id}`)} />
          <View style={{ marginTop: 10, borderRadius: 12, overflow: 'hidden', height: 90 }}>
            <Image source={IMG.map} style={{ position: 'absolute', inset: 0 }} contentFit="cover" />
            <View style={{ position: 'absolute', left: 10, top: 10 }}><Pill text={`${a.state}, India`} icon="pin" kind="panel" /></View>
          </View>
          <View onLayout={(e) => setCollY(e.nativeEvent.layout.y)}>
            <T v="h3">Collection</T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {prods.length ? prods.map((p) => (
              <Pressable key={p.id} onPress={() => router.push(`/product/${p.id}`)} style={{ width: '48.5%', borderWidth: 1, borderColor: colors.line, borderRadius: 12, overflow: 'hidden' }}>
                <Image source={IMG[p.img]} style={{ height: 110 }} contentFit="cover" />
                <View style={{ padding: 9 }}><T v="sm" bold>{p.name}</T><T v="xs" red>{dualPrice(p.inr, cur)}</T></View>
              </Pressable>
            )) : <T v="sm" mute>Collection coming soon.</T>}
          </View>
        </View>
      </ScrollView>
      <Foot>
        <Button flex title="Explore collection" onPress={() => scroll.current?.scrollTo({ y: collY + 220, animated: true })} />
        <Button flex kind="outline" icon="share" title="Share story" onPress={() => router.push(`/share/${a.id}`)} />
      </Foot>
    </Screen>
  );
}
