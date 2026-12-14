import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { classById, seatsLine, type ClassStage, type OfflineClass } from '@/data/classes';
import { IMG } from '@/data/images';
import { ARTISANS } from '@/data/sample';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Card, Col, Pill, Row, T, Thumb } from './ui';
import { fmtInr } from '@/lib/format';

/** A thin bar that fills as seats are booked. Red only once few seats remain. */
export function SeatMeter({ c, mine = 0 }: { c: Pick<OfflineClass, 'seats' | 'booked'>; mine?: number }) {
  const taken = Math.min(c.booked + mine, c.seats);
  const left = c.seats - taken;
  const few = left <= Math.ceil(c.seats / 3);
  return (
    <Col gap="xs">
      <View style={st.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: c.seats, now: taken }}>
        <View style={[st.fill, { width: `${(taken / c.seats) * 100}%`, backgroundColor: few ? colors.red : colors.ink }]} />
      </View>
      <T v="footnote" tone={few && left > 0 ? 'red' : 'mute'}>{seatsLine(c, mine)}</T>
    </Col>
  );
}

/** One class in a list: photo, title, artisan, when and where, seats left. Opens the class page. */
export function ClassCard({ c }: { c: OfflineClass }) {
  const mine = useApp((s) => s.seats[c.id] ?? 0);
  const a = ARTISANS[c.by];
  const over = c.daysLeft === 0;
  return (
    <Card row onPress={() => router.push(`/class/${c.id}`)}>
      <Thumb src={IMG[c.img]} />
      <Col gap="xxs" style={st.grow}>
        <T v="headline" numberOfLines={2}>{c.title}</T>
        <T v="subhead" tone="mute" numberOfLines={1}>{a?.name} · {c.city}</T>
        <T v="subhead" tone="mute" numberOfLines={1}>{c.when} · {c.inr ? fmtInr(c.inr) : 'Free'}</T>
        <Row gap="xs" wrap>
          {mine > 0 ? <Pill text={over ? 'You attended' : 'Seat booked'} icon="check" kind="solid" /> : !over && <Pill text={seatsLine(c)} kind={c.seats - c.booked <= c.seats / 3 ? 'tint' : 'panel'} />}
        </Row>
      </Col>
    </Card>
  );
}

/** Artisan view of where their class request is: sent → place found → seats open → done. */
export function StageSteps({ stage, labels }: { stage: ClassStage; labels: Record<ClassStage, string> }) {
  const order: ClassStage[] = ['asked', 'venue', 'open', 'done'];
  const at = order.indexOf(stage);
  return (
    <Col gap="sm">
      {order.map((s, i) => (
        <Row key={s} gap="sm">
          <View style={[st.dot, i <= at && st.dotOn]}>{i <= at && <Icon name="check" size={size.iconSm - 4} color={colors.onRed} />}</View>
          <T v={i === at ? 'headline' : 'callout'} tone={i <= at ? 'ink' : 'mute'}>{labels[s]}</T>
        </Row>
      ))}
    </Col>
  );
}

export { classById };

const st = StyleSheet.create({
  grow: { flex: 1 },
  track: { height: space.sm, borderRadius: radius.pill, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  dot: { width: space.xl, height: space.xl, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  dotOn: { backgroundColor: colors.red, borderColor: colors.red },
});
