import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { toast } from '@/components/overlay';
import { LangChip } from '@/components/SettingsScreen';
import { Body, Card, Header, List, ListRow, Row, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { useT } from '@/i18n';
import { colors } from '@/theme';

export default function Payouts() {
  const t = useT();
  return (
    <Screen>
      <Header back={false} title={t('payouts')} sub="Direct-to-artisan, in ₹" right={<LangChip />} />
      <Body>
        <Card style={{ backgroundColor: colors.panel }}>
          <T v="xs" mute>Next payout</T>
          <T bold style={{ fontSize: 26, lineHeight: 32 }}>₹11,040</T>
          <T v="xs" mute>Releases when Maya Sharma confirms delivery of PH-2041</T>
        </Card>
        <Card style={{ marginTop: 10 }}>
          <T v="sm" bold style={{ marginBottom: 6 }}>How a sale is split</T>
          <View style={{ flexDirection: 'row', height: 12, borderRadius: 9, overflow: 'hidden' }}>
            <View style={{ flex: 92, backgroundColor: colors.red }} />
            <View style={{ flex: 8, backgroundColor: colors.ink }} />
          </View>
          <Row style={{ marginTop: 6 }}><T v="xs" style={{ flex: 1 }}>● You receive 92%</T><T v="xs">● Craft community fund 8%</T></Row>
        </Card>
        <T v="h3">Recent payouts</T>
        <List>
          {([['tree', 'Tree of Life painting', '₹11,040', '2 Dec 2026'], ['radha', 'Radha Krishna canvas', '₹7,820', '24 Nov 2026'], ['stole', 'Kachni-style silk stole', '₹3,864', '19 Nov 2026']] as const).map((r, i) => (
            <ListRow key={r[1]} img={IMG[r[0]]} title={r[1]} sub={r[3]} last={i === 2} right={<View style={{ alignItems: 'flex-end' }}><T v="sm" bold>{r[2]}</T><T v="xs" red>Transferred to bank</T></View>} />
          ))}
        </List>
        <T v="h3">Payout account</T>
        <Card onPress={() => toast('Bank details are verified by Razorpay when your account is created')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="bank" />
          <View style={{ flex: 1 }}><T v="sm" bold>Bank account ····4821</T><T v="xs" mute>Razorpay Route linked account · paid in ₹</T></View>
          <Icon name="right" size={16} color={colors.mute} />
        </Card>
        <Row gap={6} style={{ justifyContent: 'center', marginTop: 10 }}>
          <Icon name="shield" size={14} color={colors.mute} />
          <T v="xs" mute>Sample payouts until your shop goes live</T>
        </Row>
      </Body>
    </Screen>
  );
}
