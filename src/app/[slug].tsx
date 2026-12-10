import { Redirect, useLocalSearchParams } from 'expo-router';
import { artisanBySlug } from '@/data/sample';

/** Universal/App Link target for share links: https://pahun.in/<artisan-slug>. */
export default function ShareLink() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const a = artisanBySlug(slug ?? '');
  return <Redirect href={a ? `/artisan/${a.id}` : '/explore'} />;
}
