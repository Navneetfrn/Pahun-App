/**
 * Runtime configuration. Values come from EXPO_PUBLIC_* environment variables
 * (set in .env locally and in eas.json / EAS environment variables for builds).
 * Only PUBLIC values belong here: the Razorpay key id is public, the key secret is not
 * and lives only on the server.
 */
// Read each variable as process.env.EXPO_PUBLIC_* in full: Expo only inlines that exact form
// into the build, so an alias such as `const env = process.env` leaves them undefined.

export const config = {
  /** The app's server: the Supabase Edge Function `api` (or EXPO_PUBLIC_API_URL to override). */
  apiUrl: process.env.EXPO_PUBLIC_API_URL || (process.env.EXPO_PUBLIC_SUPABASE_URL ? `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/api` : ''),
  /**
   * Where the craft content pack is served (stories, steps, photos). Defaults to the website,
   * so content can be updated without an app release. On web it falls back to ./content/.
   */
  contentUrl:
    process.env.EXPO_PUBLIC_CONTENT_URL ||
    (process.env.EXPO_PUBLIC_SUPABASE_URL ? `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/content/` : ''),
  /**
   * Supabase project behind the admin panel. Published crafts are read from its public storage,
   * and artisan uploads go to its `submit` function for review. Both values are public.
   */
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '',
  /** When true (or Supabase isn't set) the app runs on bundled sample data and simulated payments. */
  demoMode: process.env.EXPO_PUBLIC_DEMO_MODE === 'true' || !process.env.EXPO_PUBLIC_SUPABASE_URL,
  /**
   * "Continue with Google / Apple". Hidden until both are set up and tested end to end:
   * set EXPO_PUBLIC_SOCIAL_SIGN_IN=true to show them.
   */
  socialSignIn: process.env.EXPO_PUBLIC_SOCIAL_SIGN_IN === 'true',
  appVersion: '1.0.0',
  supportEmail: 'support@pahun.in',
  /** Support line for WhatsApp and calls (country code first, digits only), given by the owner on 17 Dec. */
  supportPhone: '919119111053',
  /** Version of the short privacy notice shown at sign-up; stored with each new account's consent. */
  privacyVersion: '2026-12-11',
  privacyUrl: 'https://pahun.in/privacy',
  termsUrl: 'https://pahun.in/terms',
};
