import { Redirect } from 'expo-router';

/** Where Google/Apple sign-in returns on phones (pahun://auth). The in-app browser handles it; this just avoids a blank screen. */
export default function AuthReturn() {
  return <Redirect href="/welcome" />;
}
