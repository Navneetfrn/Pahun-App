import { StyleSheet, View } from 'react-native';
import { toast } from '@/components/overlay';
import { Body, Card, Heading, Header, List, ListRow, Row, Screen, T } from '@/components/ui';
import { INFO } from '@/data/copy';
import { IMG } from '@/data/images';
import { useT } from '@/i18n';
import { colors, radius, space } from '@/theme';

const RECENT = [['tree', 'Tree of Life', '₹11,040', '2 Dec'], ['radha', 'Radha Krishna', '₹7,820', '24 Nov'], ['stole', 'Silk stole', '₹3,864', '19 Nov']] as const;

export default function Payouts() {
  const t = useT();
  return (
    <Screen bottom>
      <Header title={t('payouts')} info={INFO.paidInRupees} />
      <Body>
        <Card tone="panel">
          <Heading text="Next payout" v="footnote" info={INFO.escrow} />
          <T v="stat">₹11,040</T>
          <T v="subhead" tone="mute">After Maya confirms delivery</T>
        </Card>
        <Card>
          <Heading text="How a sale is split" v="headline" info={INFO.split} />
          <View style={st.bar}><View style={st.mine} /><View style={st.fund} /></View>
          <Row><T v="subhead" style={st.grow}>You 92%</T><T v="subhead" tone="mute">Fund 8%</T></Row>
        </Card>
        <Heading text="Recent" />
        <List>
          {RECENT.map((r, i) => <ListRow key={r[1]} img={IMG[r[0]]} title={r[1]} sub={r[3]} last={i === RECENT.length - 1} right={<T v="headline">{r[2]}</T>} />)}
        </List>
        <Heading text="Bank account" info={INFO.payoutAccount} />
        <List><ListRow icon="bank" title="····4821" sub="Paid in ₹" chevron last onPress={() => toast('Managed by Razorpay')} /></List>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  bar: { flexDirection: 'row', height: space.md, borderRadius: radius.pill, overflow: 'hidden' },
  mine: { flex: 92, backgroundColor: colors.red },
  fund: { flex: 8, backgroundColor: colors.ink },
});
