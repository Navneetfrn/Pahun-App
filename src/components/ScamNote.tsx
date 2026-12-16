import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useT } from '@/i18n';
import { useApp } from '@/store/app';
import { colors, space } from '@/theme';
import { Icon } from './Icon';
import { IconButton, Note, Row, T } from './ui';

/**
 * The scam warning at the top of both home screens until it is closed (board 430): Pahun never
 * asks for an OTP, PIN or bank details. Tapping it opens Help, where the full advice is.
 */
export function ScamNote() {
  const t = useT();
  const seen = useApp((s) => s.scamSeen);
  if (seen) return null;
  return (
    <Note onPress={() => router.push('/help')}>
      <Row gap="sm" align="flex-start">
        <Icon name="shield" color={colors.red} />
        <View style={st.grow}>
          <T v="subhead">{t('scam_t')}</T>
          <T v="footnote" tone="red">
            {t('scam_more')}
          </T>
        </View>
        <IconButton name="x" label="Close" onPress={() => useApp.setState({ scamSeen: true })} />
      </Row>
    </Note>
  );
}

const st = StyleSheet.create({ grow: { flex: 1, gap: space.xxs } });
