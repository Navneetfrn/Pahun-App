import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { openAddArtisan } from './AddArtisan';
import { Icon, type IconName } from './Icon';
import { Button, Card, Col, Row, T } from './ui';
import { STARTER, getMyTitle, type MyTitle, type NudgeAction } from '@/services/titles';
import { colors } from '@/theme';

/** The patron's title, refreshed each time My Network comes into view. */
export function useMyTitle() {
  const [t, setT] = useState<MyTitle>(STARTER);
  useFocusEffect(useCallback(() => {
    let live = true;
    getMyTitle().then((x) => { if (live && x) setT(x); }).catch(() => null);
    return () => { live = false; };
  }, []));
  return t;
}

const ACTION: Record<Exclude<NudgeAction, null>, { label: string; icon: IconName }> = {
  explore: { label: 'Find artisans', icon: 'compass' },
  share: { label: 'Share a story', icon: 'share' },
  learn: { label: 'Watch a craft', icon: 'play' },
  bring: { label: 'Bring an artisan', icon: 'plus' },
};

function act(n: MyTitle['nudge'], shareId?: string) {
  if (n.action === 'explore') router.push(n.state ? { pathname: '/discover', params: { state: n.state } } : '/discover');
  else if (n.action === 'share') router.push(shareId ? `/share/${shareId}` : '/discover');
  else if (n.action === 'learn') router.navigate('/learn');
  else if (n.action === 'bring') openAddArtisan();
}

/**
 * One gentle suggestion toward the patron's next title. No points or progress bars: patrons
 * get a title, and a nudge chosen on the server from what would help them (and artisans) most.
 */
export function TitleNudge({ title, shareId }: { title: MyTitle; shareId?: string }) {
  const n = title.nudge;
  const a = n.action ? ACTION[n.action] : null;
  return (
    <Card tone="tint">
      <Row gap="sm" align="flex-start">
        <View style={st.mark}><Icon name="award" color={colors.red} /></View>
        <Col gap="xs" style={st.grow}>
          <T v="footnote" tone="mute">{title.next ? `Next title: ${title.next}` : title.tier}</T>
          <T v="body">{n.text}</T>
          {a && (
            <View style={st.btn}>
              <Button small kind="outline" icon={a.icon} title={a.label} onPress={() => act(n, shareId)} />
            </View>
          )}
        </Col>
      </Row>
    </Card>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  mark: { paddingTop: 2 },
  btn: { alignSelf: 'flex-start' },
});
