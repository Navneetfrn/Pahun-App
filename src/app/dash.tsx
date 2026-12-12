import { Redirect } from 'expo-router';

/** The old artisan Home tab. My Network is the first screen now, so old links land there. */
export default function OldDash() {
  return <Redirect href="/followers" />;
}
