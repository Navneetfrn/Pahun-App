import { useState } from 'react';
import { Linking, StyleSheet, TextInput, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Fold } from '@/components/Fold';
import { Icon } from '@/components/Icon';
import { Body, Button, Card, Heading, Header, List, ListRow, Row, Screen, T } from '@/components/ui';
import { useT, type LangKey } from '@/i18n';
import { isNetworkError } from '@/services/api';
import { config } from '@/services/config';
import { FEEDBACK_LIMIT, FeedbackError, sendFeedback } from '@/services/feedback';
import { useApp } from '@/store/app';
import { border, colors, maxFontScale, radius, size, space, type } from '@/theme';

const FAQ: [LangKey, LangKey][] = [
  ['faqPayQ', 'faqPayA'],
  ['faqReviewQ', 'faqReviewA'],
  ['faqOrderQ', 'faqOrderA'],
  ['faqDeleteQ', 'faqDeleteA'],
];

const PROBLEM: Record<FeedbackError['problem'], LangKey> = { short: 'fbShort', wait: 'fbWait', limit: 'fbLimit', failed: 'fbFailed' };

/**
 * Help & support: the scam warning first, then common questions, ways to reach the team, and a
 * short feedback form (limited to a few messages a day, see services/feedback).
 */
export default function Help() {
  const t = useT();
  const role = useApp((s) => s.role);
  const name = useApp((s) => s.displayName);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; ok?: boolean } | null>(null);

  const send = async () => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      await sendFeedback(msg, { role, name });
      setMsg('');
      setNote({ text: t('fbThanks'), ok: true });
    } catch (e) {
      setNote({ text: e instanceof FeedbackError ? t(PROBLEM[e.problem]) : isNetworkError(e) ? t('offline') : t('fbFailed') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Header title={t('helpT')} />
      <Body>
        <Card tone="tint">
          <Row gap="sm" align="flex-start">
            <Icon name="shield" color={colors.red} />
            <View style={st.grow}>
              <T v="headline">{t('helpSafeT')}</T>
              <T v="subhead">{t('helpSafeB')}</T>
            </View>
          </Row>
          <T v="subhead" tone="red" accessibilityRole="link" style={st.link} onPress={() => WebBrowser.openBrowserAsync('https://pahun.in/safety')}>
            {t('helpSafeMore')}
          </T>
        </Card>

        <Heading text={t('helpFaqT')} />
        <List>
          {FAQ.map(([q, a], i) => (
            <Fold key={q} title={t(q)} last={i === FAQ.length - 1}>
              <T v="body">{t(a)}</T>
            </Fold>
          ))}
        </List>

        <Heading text={t('helpContactT')} />
        <List>
          <ListRow icon="wa" title={t('help_wa')} sub={t('help_wa_sub')} chevron onPress={() => Linking.openURL(`https://wa.me/${config.supportPhone}?text=${encodeURIComponent('Hello Pahun, I need help with')}`).catch(() => null)} />
          <ListRow icon="phone" title={t('help_call')} sub={t('help_call_sub')} chevron onPress={() => Linking.openURL(`tel:+${config.supportPhone}`).catch(() => null)} />
          <ListRow
            icon="msg"
            title={t('helpEmail')}
            sub={config.supportEmail}
            chevron
            last
            onPress={() => Linking.openURL(`mailto:${config.supportEmail}?subject=${encodeURIComponent('Pahun app help')}`)}
          />
        </List>

        <Heading text={t('fbT')} />
        <TextInput
          value={msg}
          onChangeText={(v) => setMsg(v.slice(0, FEEDBACK_LIMIT.maxChars))}
          placeholder={t('fbPh')}
          placeholderTextColor={colors.mute}
          multiline
          maxFontSizeMultiplier={maxFontScale}
          accessibilityLabel={t('fbT')}
          style={st.box}
        />
        {!!note && (
          <T v="subhead" tone={note.ok ? 'ink' : 'red'} accessibilityLiveRegion="polite">
            {note.text}
          </T>
        )}
        <Button title={busy ? t('fbSending') : t('fbSend')} onPress={send} disabled={busy || !msg.trim()} />
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  link: { minHeight: size.touch, paddingVertical: space.sm },
  grow: { flex: 1, gap: space.xs },
  box: {
    ...type.body,
    minHeight: size.input * 3,
    textAlignVertical: 'top',
    borderWidth: border.hairline,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.md,
    backgroundColor: colors.bg,
  },
});
