import { ActivityIndicator } from 'react-native';
import { useT } from '@/i18n';
import { isNetworkError } from '@/services/api';
import { colors } from '@/theme';
import { Button, Card, T } from './ui';

/**
 * The two in-between states of anything that loads from the internet: a spinner while it
 * loads, and a plain message with "Try again" when it fails. Never an empty screen.
 */
export function Loading() {
  const t = useT();
  return (
    <Card center>
      <ActivityIndicator color={colors.red} accessibilityLabel={t('loading')} />
    </Card>
  );
}

export function LoadError({ error, onRetry }: { error?: unknown; onRetry: () => void }) {
  const t = useT();
  return (
    <Card tone="panel" center>
      <T v="callout" center accessibilityLiveRegion="polite">
        {isNetworkError(error) ? t('offline') : t('loadFailed')}
      </T>
      <Button small kind="outline" title={t('retry')} onPress={onRetry} />
    </Card>
  );
}
