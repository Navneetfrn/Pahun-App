/**
 * The one Supabase client (sign-in, the person's own rows, the `api` function).
 * The sign-in is kept in the phone's keychain (SecureStore), split into small pieces because
 * SecureStore holds about 2 KB per item; on the web it uses the browser's storage. A stored
 * sign-in keeps working offline, and sessions refresh themselves while the app is open.
 */
import { AppState, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import { config } from './config';

const CHUNK = 1800;
const secure = {
  async getItem(key: string) {
    const n = Number((await SecureStore.getItemAsync(`${key}.n`)) ?? 0);
    if (!n) return null;
    const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(`${key}.${i}`)));
    return parts.some((p) => p == null) ? null : parts.join('');
  },
  async setItem(key: string, value: string) {
    const parts = value.match(new RegExp(`.{1,${CHUNK}}`, 'gs')) ?? [];
    await Promise.all(parts.map((p, i) => SecureStore.setItemAsync(`${key}.${i}`, p)));
    await SecureStore.setItemAsync(`${key}.n`, String(parts.length));
  },
  async removeItem(key: string) {
    const n = Number((await SecureStore.getItemAsync(`${key}.n`)) ?? 0);
    await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.deleteItemAsync(`${key}.${i}`)));
    await SecureStore.deleteItemAsync(`${key}.n`);
  },
};

export const supabase = createClient<Database>(config.supabaseUrl || 'https://demo.invalid', config.supabaseAnonKey || 'demo', {
  auth: {
    storage: Platform.OS === 'web' ? undefined : secure,
    autoRefreshToken: true,
    persistSession: true,
    // PKCE: Google/Apple sign-in comes back with ?code=..., which is swapped for a session.
    // On the web the client does that itself when the page loads.
    flowType: 'pkce',
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Refresh the sign-in only while the app is on screen (Supabase's advice for React Native).
if (Platform.OS !== 'web' && !config.demoMode) {
  AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}

export async function accessToken() {
  if (config.demoMode) return null;
  return (await supabase.auth.getSession()).data.session?.access_token ?? null;
}
