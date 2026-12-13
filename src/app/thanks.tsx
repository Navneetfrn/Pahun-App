import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { toast } from '@/components/overlay';
import { Avatar, Body, Button, Field, Header, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { PATRONS } from '@/data/sample';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { border, colors, fonts, radius, size, space } from '@/theme';

/** Personal thank-you card from an artisan to a patron who shared their work. */
export default function Thanks() {
  const t = useT();
  const { patron } = useLocalSearchParams<{ patron?: string }>();
  const p = PATRONS.find((x) => x.name === patron) ?? PATRONS[4];
  const name = useApp((s) => s.displayName) || 'Ananya Devi';
  const sent = useApp((s) => s.thanksSent);
  const set = useApp((s) => s.set);
  const [note, setNote] = useState('');
  const first = p.name.replace('Dr. ', '').split(' ')[0];

  const send = () => {
    // TODO(api): POST /artisan/thanks { patronId, note } -> push + card in the patron's feed.
    set({ thanksSent: sent + 1 });
    toast('Thank-you sent');
  };

  return (
    <Screen bottom>
      <Header title={t('thanksT')} info={INFO.thanks} />
      <Body>
        <Row><Avatar src={IMG[p.av]} /><T v="headline">{p.name}</T></Row>
        <View style={st.card}>
          <Image source={IMG.logo} style={st.logo} contentFit="contain" />
          <T v="body" style={st.serif}>Dear {first},</T>
          <T v="body" style={st.serif}>Thank you for sharing my craft!</T>
          {!!note && <T v="body" style={[st.serif, st.italic]}>{note}</T>}
          <T v="body" style={[st.serif, st.right]}>— {name}</T>
        </View>
        <Field label="Personal note" value={note} onChangeText={setNote} maxLength={120} placeholder="Add a few words" />
        <Button icon="wa" title="Send on WhatsApp" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(`Dear ${first}, thank you for sharing my craft! — ${name}, on Pahun`)}`)} />
        <Button kind="outline" title={t('sendT')} onPress={send} />
        {sent > 0 && <T v="footnote" tone="mute" center>{t('sentSoFar').replace('{n}', String(sent))}</T>}
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.tint, borderWidth: border.hairline, borderColor: colors.line, borderRadius: radius.lg, padding: space.xl, gap: space.sm },
  logo: { width: size.hCard / 1.5, height: size.touch, alignSelf: 'center' },
  serif: { fontFamily: fonts.serifMedium },
  italic: { fontStyle: 'italic' },
  right: { textAlign: 'right' },
});
