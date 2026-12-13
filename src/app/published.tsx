import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Icon } from '@/components/Icon';
import { Body, Button, Col, Foot, Header, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { useT } from '@/i18n';
import { config } from '@/services/config';
import { colors, imageHeight, radius, size, space } from '@/theme';

/**
 * Peak-end: the moment after an artisan sends new work. A clear, warm ending that says what
 * happens next, instead of a passing toast.
 */
export default function Published() {
  const t = useT();
  const { title, tell } = useLocalSearchParams<{ title?: string; tell?: string }>();
  return (
    <Screen bottom>
      <Header back={false} />
      <Body>
        <Col gap="md" style={st.center}>
          <View style={st.badge}><Icon name="check" size={size.iconLg} color={colors.onRed} /></View>
          <T v="title1" center>{t('pubTitle')}</T>
          {config.demoMode && <Image source={IMG.tree} style={st.photo} contentFit="cover" accessibilityLabel={title || ''} />}
          {!!title && <T v="headline" center>{title}</T>}
          <T v="body" tone="mute" center>{t('pubBody')}{tell ? ` ${t('pubTell')}` : ''}</T>
        </Col>
      </Body>
      <Foot>
        <Button flex title={t('uploadAnother')} onPress={() => router.replace('/upload')} />
        <Button flex kind="outline" title={t('seeMyWork')} onPress={() => router.replace('/followers')} />
      </Foot>
    </Screen>
  );
}

const st = StyleSheet.create({
  center: { alignItems: 'center', paddingTop: space.xl },
  badge: { width: size.hCard / 2, height: size.hCard / 2, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  photo: { width: '100%', height: imageHeight.hero, borderRadius: radius.lg },
});
