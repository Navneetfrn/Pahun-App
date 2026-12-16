import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { artisanBySlug } from '@/data/sample';
import { openShareLink } from '@/services/titles';
import { colors } from '@/theme';

/** Where a target like `artisan:ananya` opens in the app. */
function hrefFor(target: string | null) {
  const [kind, id] = (target ?? '').split(':');
  if (kind === 'artisan') {
    const a = artisanBySlug(id ?? '');
    return a ? `/artisan/${a.id}` : `/${id}`;
  }
  if (kind === 'work') return `/product/${id}`;
  return '/explore';
}

/**
 * A personal share link, https://pahun.in/s/<code>. The visit is counted for the patron who
 * shared it (once per visitor a day, never their own clicks), then the artisan opens.
 */
export default function ShortLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  useEffect(() => {
    let live = true;
    // A link that can't be opened (offline, expired) still lands somewhere useful: the home page.
    openShareLink(String(code ?? '')).then((t) => { if (live) router.replace(hrefFor(t)); }).catch(() => { if (live) router.replace('/'); });
    return () => { live = false; };
  }, [code]);
  return <View style={st.wrap}><ActivityIndicator color={colors.red} /></View>;
}

const st = StyleSheet.create({ wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg } });
