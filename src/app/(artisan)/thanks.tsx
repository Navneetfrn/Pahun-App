import { useState } from 'react';
import { Linking, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Path } from 'react-native-svg';
import { Icon } from '@/components/Icon';
import { closeSheet, openSheet, toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Avatar, Body, Button, Card, Header, IconButton, List, ListRow, Pill, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { PATRONS } from '@/data/sample';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { colors, fonts } from '@/theme';

export default function Thanks() {
  const t = useT();
  const name = useApp((s) => s.displayName) || 'Ananya Devi';
  const sent = useApp((s) => s.thanksSent);
  const set = useApp((s) => s.set);
  const [idx, setIdx] = useState(4);
  const [note, setNote] = useState('');
  const p = PATRONS[idx];
  const first = p.name.replace('Dr. ', '').split(' ')[0];

  const pickPatron = () =>
    openSheet(
      <View>
        <T v="h3" style={{ marginTop: 4 }}>Select patron</T>
        <List>
          {PATRONS.map((x, i) => (
            <ListRow key={x.name} img={IMG[x.av]} title={x.name} sub={x.badge} last={i === PATRONS.length - 1} onPress={() => { setIdx(i); closeSheet(); }} />
          ))}
        </List>
      </View>,
    );

  const send = () => {
    // TODO(api): POST /artisan/thanks { patronId, note } -> push notification + card in the patron's feed.
    set({ thanksSent: sent + 1 });
    setNote('');
    toast('Thank-you card sent. +15 patron reach points');
  };

  return (
    <Screen>
      <Header back={false} title={t('thanksT')} sub="Patron community" right={<LangChip />} />
      <Body>
        <Row style={{ marginBottom: 6 }}><T bold style={{ flex: 1 }}>Select patron</T><Pill text="Patron badge" kind="solid" icon="user" /></Row>
        <Card onPress={pickPatron} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
          <Avatar src={IMG[p.av]} size={38} />
          <T bold style={{ flex: 1 }}>{p.name} · {p.badge}</T>
          <Icon name="down" size={16} />
        </Card>
        <T v="h3">Personalised digital thank-you card</T>
        <View style={{ backgroundColor: colors.tint, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 18 }}>
          <Svg viewBox="0 0 24 60" width={20} height={50} style={{ position: 'absolute', right: 18, top: -4 }}>
            <Path d="M12 0v20" stroke={colors.red} strokeWidth={1.5} />
            <Circle cx={12} cy={22} r={4} fill={colors.ink} />
            <Path d="M8 26h8l2 20H6z" fill={colors.red} />
          </Svg>
          <Image source={IMG.logo} style={{ width: 96, height: 52, alignSelf: 'center', marginBottom: 10 }} contentFit="contain" />
          <T style={{ fontFamily: fonts.serifMedium, fontSize: 15, lineHeight: 22 }}>Dear {first},</T>
          <T style={{ fontFamily: fonts.serifMedium, fontSize: 15, lineHeight: 22, marginTop: 6 }}>Thank you for sharing my craft with your world! Your social posts reached {p.name === 'Maya Sharma' ? '2.4k' : '1.8k'} people this week.</T>
          {!!note && <T style={{ fontFamily: fonts.serifMedium, fontSize: 15, lineHeight: 22, marginTop: 6, fontStyle: 'italic' }}>{note}</T>}
          <T style={{ fontFamily: fonts.serifMedium, fontSize: 15, textAlign: 'right', marginTop: 8 }}>— {name}</T>
          <T v="xs" mute style={{ textAlign: 'center', marginTop: 8 }}>Crafted with gratitude</T>
        </View>
        <T v="h3">Personal note</T>
        <Card style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 4 }}>
          <TextInput value={note} onChangeText={setNote} multiline placeholder="Add a personal note…" placeholderTextColor={colors.mute} style={{ flex: 1, minHeight: 56, fontSize: 14, fontFamily: fonts.body, color: colors.ink }} />
          <IconButton name="mic" label="Record voice note" onPress={() => toast('Voice notes are coming in the next release')} />
        </Card>
        <Button title={t('sendT')} onPress={send} style={{ marginTop: 12 }} />
        <Button kind="outline" icon="wa" title="Share on WhatsApp" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(`Dear ${first}, thank you for sharing my craft! — ${name}, on Pahun`)}`)} style={{ marginTop: 8 }} />
        <T v="xs" mute style={{ textAlign: 'center', marginTop: 8 }}>Sending thanks unlocks <T v="xs" bold>15 patron reach points</T>{sent ? ` · ${sent} sent` : ''}</T>
      </Body>
    </Screen>
  );
}
