import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Polyline, Text as SvgText } from 'react-native-svg';
import { colors, imageHeight, space, type } from '@/theme';

const H = imageHeight.banner;
const L = space.xxl; // room for y labels
const B = space.xl; // room for x labels
const PAD = space.md;

/** People reached by the patron's shares over the year. */
export function ImpactChart({ data = [400, 650, 700, 1100, 1250, 1900, 2300, 2600, 3200], max = 3500 }: { data?: number[]; max?: number }) {
  const [W, setW] = useState(0);
  const x = (i: number) => L + (i * (W - L - PAD)) / (data.length - 1);
  const y = (v: number) => H - B - (v / max) * (H - B - PAD);
  const pts = data.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const fs = type.caption.fontSize ?? space.md;
  return (
    <View style={st.box} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityLabel={`Reach grew from ${data[0]} to ${data[data.length - 1]} people`}>
      {W > 0 && (
        <Svg width={W} height={H}>
          {[0, 1000, 2000, 3000].map((v) => <Line key={'l' + v} x1={L} x2={W} y1={y(v)} y2={y(v)} stroke={colors.panel} />)}
          {[0, 1000, 2000, 3000].map((v) => <SvgText key={'t' + v} x={L - space.xs} y={y(v) + fs / 3} fontSize={fs} textAnchor="end" fill={colors.mute}>{v ? `${v / 1000}k` : '0'}</SvgText>)}
          {['Apr', 'Jun', 'Aug', 'Oct', 'Dec'].map((m, i) => <SvgText key={m} x={x(i * 2)} y={H - space.xs} fontSize={fs} textAnchor="middle" fill={colors.mute}>{m}</SvgText>)}
          <Polygon points={`${x(0)},${y(0)} ${pts} ${x(data.length - 1)},${y(0)}`} fill={colors.red} fillOpacity={0.1} />
          <Polyline points={pts} fill="none" stroke={colors.red} strokeWidth={2.5} />
          {[2, 5, 8].map((i) => <Circle key={i} cx={x(i)} cy={y(data[i])} r={space.xs + 1} fill={colors.red} />)}
        </Svg>
      )}
    </View>
  );
}

const st = StyleSheet.create({ box: { height: H, overflow: 'hidden' } });
