/**
 * Living style page (progress board 82): every token and shared component on one screen, read
 * straight from src/theme and src/components/ui.tsx, so it can never drift from the app.
 * Only in demo mode; in the real app this address goes back home.
 */
import { useState } from 'react';
import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/Icon';
import { ICON_PATHS, type IconName } from '@/components/iconPaths';
import {
  Body,
  Button,
  Card,
  Chip,
  CheckBox,
  Col,
  Field,
  Header,
  Heading,
  IconButton,
  Initials,
  List,
  ListRow,
  Note,
  Pill,
  Quote,
  Row,
  Screen,
  Segmented,
  Stat,
  T,
  Toggle,
  UnderlineTabs,
} from '@/components/ui';
import { config } from '@/services/config';
import { border, colors, radius, shadow, space, type, type TypeName } from '@/theme';

const SWATCHES = Object.entries(colors) as [string, string][];
const TYPES = Object.keys(type) as TypeName[];

export default function StylesPage() {
  const [tab, setTab] = useState(0);
  const [seg, setSeg] = useState(0);
  const [on, setOn] = useState(true);
  const [chip, setChip] = useState(true);
  if (!config.demoMode) return <Redirect href="/" />;
  return (
    <Screen>
      <Header title="Design system" info="Every colour, size and part of the app, taken from the theme file." />
      <Body>
        <Heading text="Colours" />
        <View style={st.wrap}>
          {SWATCHES.map(([name, value]) => (
            <View key={name} style={st.swatch}>
              <View style={[st.chip, { backgroundColor: value }]} />
              <T v="footnote">{name}</T>
              <T v="caption" tone="mute">
                {value}
              </T>
            </View>
          ))}
        </View>

        <Heading text="Type" />
        <Col gap="xs">
          {TYPES.map((v) => (
            <T key={v} v={v}>
              {v} · {type[v].fontSize}
            </T>
          ))}
        </Col>

        <Heading text="Spacing" />
        <Col gap="xs">
          {Object.entries(space).map(([k, v]) => (
            <Row key={k} gap="sm">
              <View style={[st.bar, { width: v * 4 }]} />
              <T v="footnote">
                {k} · {v}
              </T>
            </Row>
          ))}
        </Col>

        <Heading text="Corners and shadows" />
        <Row gap="md" wrap>
          {Object.entries(radius).map(([k, v]) => (
            <View key={k} style={[st.box, { borderRadius: Math.min(v, 32) }]}>
              <T v="caption">{k}</T>
            </View>
          ))}
        </Row>
        <Row gap="md" wrap>
          {Object.entries(shadow).map(([k, v]) => (
            <View key={k} style={[st.box, st.shadowBox, v]}>
              <T v="caption">{k}</T>
            </View>
          ))}
        </Row>

        <Heading text="Buttons" />
        <Col gap="sm">
          <Button title="Primary" icon="heart" />
          <Button title="Outline" kind="outline" />
          <Row gap="sm">
            <Button small title="Small" />
            <Button small kind="outline" title="Small outline" />
          </Row>
          <Button title="Disabled" disabled />
          <Row gap="sm">
            <IconButton name="bell" label="Notifications" badge={3} />
            <IconButton name="heart" label="Saved" selected={on} color={on ? colors.red : colors.ink} onPress={() => setOn(!on)} />
          </Row>
        </Col>

        <Heading text="Choices" />
        <UnderlineTabs items={['First', 'Second', 'Third']} value={tab} onChange={setTab} />
        <Segmented items={['Day', 'Week', 'Month']} value={seg} onChange={setSeg} />
        <Row gap="sm" wrap>
          <Chip text="Selected" on={chip} onPress={() => setChip(!chip)} />
          <Chip text="Not selected" on={!chip} onPress={() => setChip(!chip)} />
        </Row>
        <Toggle label="A switch" value={on} onChange={setOn} />
        <CheckBox label="A tick box" value={on} onChange={setOn}>
          <T v="body">A tick box</T>
        </CheckBox>
        <Field label="A field" placeholder="Type here" />

        <Heading text="Cards and lists" />
        <Card>
          <T v="headline">Card</T>
          <T v="subhead" tone="mute">
            The plain card on the background.
          </T>
        </Card>
        <Card tone="tint">
          <Quote>Words of support hang their opening quote outside the text edge.</Quote>
        </Card>
        <Note>A note for something worth knowing.</Note>
        <Row gap="sm" wrap>
          <Pill text="Tint" />
          <Pill text="Solid" kind="solid" />
        </Row>
        <Row gap="md">
          <Stat value="1,20,000" label="A number" />
          <Initials name="Pahun Artisan" />
        </Row>
        <List>
          <ListRow icon="home" title="A list row" sub="With a subtitle" chevron />
          <ListRow icon="bell" title="Last row" last />
        </List>

        <Heading text="Icons" />
        <View style={st.wrap}>
          {(Object.keys(ICON_PATHS) as IconName[]).map((n) => (
            <View key={n} style={st.icon} accessible accessibilityLabel={n}>
              <Icon name={n} />
              <T v="caption" tone="mute" numberOfLines={1}>
                {n}
              </T>
            </View>
          ))}
        </View>
      </Body>
    </Screen>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  swatch: { width: '30%', gap: space.xxs },
  chip: { height: space.xxl + space.lg, borderRadius: radius.md, borderWidth: border.hairline, borderColor: colors.line },
  bar: { height: space.md, backgroundColor: colors.red, borderRadius: radius.sm / 2 },
  box: { width: space.xxl * 2 + space.lg, height: space.xxl * 2, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  shadowBox: { backgroundColor: colors.bg, borderRadius: radius.md },
  icon: { width: '22%', alignItems: 'center', gap: space.xxs },
});
