import { LANG_CODES, LANGS, type LangCode } from '@/i18n';
import { Card, Grid, Half, T } from './ui';

/** 16-language picker, shown on the artisan side only. */
export function LangGrid({ value, onPick }: { value: LangCode; onPick: (c: LangCode) => void }) {
  return (
    <Grid>
      {LANG_CODES.map((c) => (
        <Half key={c}>
          <Card selected={c === value} onPress={() => onPick(c)}>
            <T v="headline">{LANGS[c].n}</T>
            <T v="footnote" tone="mute">{LANGS[c].e}</T>
          </Card>
        </Half>
      ))}
    </Grid>
  );
}
