import { Pressable, View } from 'react-native';
import { LANG_CODES, LANGS, type LangCode } from '@/i18n';
import { colors } from '@/theme';
import { T } from './ui';

/** 16-language picker, shown on the artisan side only. */
export function LangGrid({ value, onPick }: { value: LangCode; onPick: (c: LangCode) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {LANG_CODES.map((c) => {
        const on = c === value;
        return (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onPick(c)}
            style={{ width: '48.5%', padding: 10, borderRadius: 14, borderWidth: on ? 1.5 : 1, borderColor: on ? colors.red : colors.line, backgroundColor: on ? colors.tint : colors.bg }}
          >
            <T bold>{LANGS[c].n}</T>
            <T v="xs" mute>{LANGS[c].e}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
