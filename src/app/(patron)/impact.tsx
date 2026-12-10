import { View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { NotifButton } from '@/components/common';
import { Icon, type IconName } from '@/components/Icon';
import { ImpactChart } from '@/components/ImpactChart';
import { Avatar, Body, Button, Card, Header, List, ListRow, Screen, T } from '@/components/ui';
import { IMG } from '@/data/images';
import { ARTISANS, PATRONS, PRODUCTS, craftById } from '@/data/sample';
import { ORDER_STEPS, useApp } from '@/store/app';
import { colors } from '@/theme';

export default function Impact() {
  const name = useApp((s) => s.displayName) || 'Patron';
  const orders = useApp((s) => s.patronOrders);
  const stats: [IconName, string, string][] = [['hand', '6', 'Artisans supported'], ['users', '24.8k', 'People reached via socials'], ['award', 'Heritage guardian', 'Patron badge']];
  return (
    <Screen>
      <Header back={false} title={`Patron hub · Welcome, ${name.split(' ')[0]}!`} right={<><Avatar src={IMG.maya} size={34} /><NotifButton /></>} />
      <Body>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {stats.map(([i, n, l]) => (
            <Card key={l} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6 }}>
              <Icon name={i} color={colors.red} />
              <T bold red={n.length > 5} style={{ fontSize: n.length > 5 ? 13 : 20, textAlign: 'center', marginTop: 4 }}>{n}</T>
              <T v="xs" mute style={{ textAlign: 'center' }}>{l}</T>
            </Card>
          ))}
        </View>
        <Card style={{ marginTop: 12 }}>
          <T bold>Your social amplification impact</T>
          <T v="xs" mute>People reached by your shared posts, 2026</T>
          <ImpactChart />
        </Card>
        <T v="h3">Your shared artisans</T>
        <View style={{ gap: 10 }}>
          {([['ananya', 'Shared on Instagram & X · 3,200 views · 4 orders from your shares'], ['rameshwar', 'Shared on WhatsApp · 1,450 views']] as const).map(([k, t]) => (
            <Card key={k} onPress={() => router.push(`/artisan/${k}`)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Image source={IMG[ARTISANS[k].img]} style={{ width: 64, height: 64, borderRadius: 10 }} />
              <View style={{ flex: 1 }}>
                <T bold>{ARTISANS[k].name}</T>
                <T v="sm">{craftById(ARTISANS[k].craft)?.name}</T>
                <T v="xs" mute>{t}</T>
              </View>
            </Card>
          ))}
        </View>
        <T v="h3">Social amplify leaderboard</T>
        <List>
          {PATRONS.slice(0, 3).map((p, i) => (
            <ListRow key={p.name} img={IMG[p.av]} title={`${i + 1}. ${p.name}`} sub={p.text} last={i === 2} />
          ))}
        </List>
        <Button kind="outline" title="See the patron network" onPress={() => router.push('/network')} style={{ marginTop: 10 }} />
        <T v="h3">Your orders</T>
        <List>
          {orders.map((o, i) => (
            <ListRow key={o.id} icon="truck" title={PRODUCTS[o.items[0]].name} sub={`${o.id} · ${ORDER_STEPS[Math.min(o.stage, 4)]}`} chevron last={i === orders.length - 1} onPress={() => router.push(`/order/${o.id}`)} />
          ))}
        </List>
        <T v="xs" mute style={{ marginTop: 10 }}>Reach and leaderboard figures are sample content.</T>
      </Body>
    </Screen>
  );
}
