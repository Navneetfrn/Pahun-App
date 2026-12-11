import { StyleSheet, View } from 'react-native';
import { colors, radius, space } from '@/theme';
import { closeSheet, openSheet, toast } from './overlay';
import { Button, Heading, T } from './ui';

const PAHUN_STALLS = [13, 23];

/** Simple stall map sheet for a mela. */
export function openStallMap(name: string) {
  openSheet(
    <>
      <Heading text={name} info="P marks Pahun artisans. Gate 1 is at the top left." />
      <View style={st.grid}>
        {Array.from({ length: 32 }, (_, i) => {
          const p = PAHUN_STALLS.includes(i);
          return <View key={i} style={[st.cell, p && st.cellOn]}>{p && <T v="caption" tone="onRed">P</T>}</View>;
        })}
      </View>
      <Button title="RSVP" onPress={() => { closeSheet(); toast('RSVP saved'); }} />
    </>,
  );
}

const st = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  cell: { width: '11.5%', aspectRatio: 1, borderRadius: radius.sm / 2, backgroundColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.red },
});
