import { Redirect, useLocalSearchParams } from 'expo-router';
import { artisanBySlug } from '@/data/sample';

/** Universal/App Link target for share links: https://pahun.in/<artisan-slug>. */
export default function ShareLink() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const a = artisanBySlug(slug ?? '');
  // A sample artisan only in the demo; otherwise the live page looks the slug up on the server.
  return <Redirect href={a ? `/artisan/${a.id}` : slug ? `/artisan/${encodeURIComponent(slug)}` : '/explore'} />;
}
