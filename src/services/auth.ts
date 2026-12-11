import { api, ApiError } from './api';
import { config } from './config';
import { supabase } from './supabase';
import type { Role } from '@/store/app';

const e164 = (digits: string) => (digits.startsWith('+') ? digits : `+91${digits.replace(/\D/g, '').slice(-10)}`);

/** Sends a one-time code by SMS (Supabase Auth; the server caps codes per number per day). */
export async function requestOtp(phone: string, role: Role = 'patron') {
  if (config.demoMode) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ phone: e164(phone), options: { data: { role } } });
  if (error) throw new Error(error.status === 429 ? 'Too many codes for this number today. Try again tomorrow.' : 'Could not send the code. Check the number and try again.');
  return { ok: true };
}

/** Checks the code. The sign-in is kept in the phone's keychain. */
export async function verifyOtp(phone: string, code: string, role: Role) {
  if (config.demoMode) {
    if (!/^\d{4,6}$/.test(code)) throw new Error('Enter the code we sent');
    return { role, name: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' };
  }
  const { data, error } = await supabase.auth.verifyOtp({ phone: e164(phone), token: code.replace(/\D/g, ''), type: 'sms' });
  if (error || !data.user) throw new Error('That code is wrong or expired');
  const { data: p } = await supabase.from('profiles').select('role, name').eq('id', data.user.id).single();
  await supabase.rpc('touch_active');
  return { role: (p?.role as Role) ?? role, name: p?.name || (role === 'artisan' ? 'New artisan' : 'New patron') };
}

export async function signOutRemote() {
  if (!config.demoMode) await supabase.auth.signOut({ scope: 'local' });
}

/** "I opened the app today" (one row a day, for the admin's active-people numbers). */
export async function markActive() {
  if (config.demoMode) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) await supabase.rpc('touch_active');
}

/**
 * In-app account deletion (App Store 5.1.1(v), Google Play). The server asks for a sign-in in
 * the last 10 minutes, removes the person's data and files, and keeps only what tax law needs.
 */
export async function deleteAccount() {
  if (config.demoMode) return;
  try {
    await api('/me', { method: 'DELETE' });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) throw new Error('For your safety, sign out, sign in again, then delete your account.');
    throw e;
  }
  await supabase.auth.signOut({ scope: 'local' });
}
