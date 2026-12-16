import { Platform } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { api, ApiError, isNetworkError, OFFLINE_MSG } from './api';
import { config } from './config';
import { supabase } from './supabase';
import { unregisterPush } from './notifications';
import type { Role } from '@/store/app';

/** Saved with a new account (Supabase user metadata) as the record of the sign-up privacy consent. */
const consent = () => ({ privacy_agreed_at: new Date().toISOString(), privacy_version: config.privacyVersion });

const e164 = (digits: string) => (digits.startsWith('+') ? digits : `+91${digits.replace(/\D/g, '').slice(-10)}`);

/** Sends a one-time code by SMS (Supabase Auth; the server caps codes per number per day). */
export async function requestOtp(phone: string, role: Role = 'patron') {
  if (config.demoMode) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ phone: e164(phone), options: { data: { role, ...consent() } } });
  if (error) throw new Error(isNetworkError(error) ? OFFLINE_MSG : error.status === 429 ? 'Too many codes for this number today. Try again tomorrow.' : 'Could not send the code. Check the number and try again.');
  return { ok: true };
}

/** Checks the code. The sign-in is kept in the phone's keychain. */
export async function verifyOtp(phone: string, code: string, role: Role) {
  if (config.demoMode) {
    if (!/^\d{4,6}$/.test(code)) throw new Error('Enter the code we sent');
    return { role, name: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' };
  }
  const { data, error } = await supabase.auth.verifyOtp({ phone: e164(phone), token: code.replace(/\D/g, ''), type: 'sms' }).catch((e) => ({ data: { user: null }, error: e }));
  if (error || !data.user) throw new Error(codeError(error));
  const { data: p } = await supabase.from('profiles').select('role, name').eq('id', data.user.id).single();
  await supabase.rpc('touch_active');
  return { role: (p?.role as Role) ?? role, name: p?.name || '', isNew: !p?.name };
}

/* ---------- email ---------- */

/** Plain words for why Supabase refused a code. */
function codeError(error: { status?: number; code?: string; message?: string; name?: string } | null) {
  // "No internet" must never look like a wrong code.
  if (isNetworkError(error)) return OFFLINE_MSG;
  if (error?.status === 429) return 'Too many tries. Wait a minute, then try again.';
  if (error?.code === 'otp_expired' || /expired|invalid/i.test(error?.message ?? '')) return 'That code is wrong or has expired. Check it, or tap "Send a new code".';
  return `Could not check the code (${error?.message || 'no answer from the server'}). Try again.`;
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export { isEmail };

/**
 * Sends a 6-digit sign-in code by email (Supabase Auth). The Supabase "Magic link" email
 * template must show {{ .Token }} so the person gets a code, not only a link.
 */
export async function requestEmailOtp(email: string, role: Role = 'patron') {
  if (config.demoMode) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { data: { role, ...consent() }, shouldCreateUser: true } });
  if (error) throw new Error(isNetworkError(error) ? OFFLINE_MSG : error.status === 429 ? 'Too many codes for this email. Try again in an hour.' : 'Could not send the code. Check the email and try again.');
  return { ok: true };
}

export async function verifyEmailOtp(email: string, code: string, role: Role) {
  if (config.demoMode) {
    if (!/^\d{4,6}$/.test(code)) throw new Error('Enter the code we sent');
    return { role, name: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' };
  }
  const e = email.trim().toLowerCase();
  const token = code.replace(/\D/g, '');
  let { data, error } = await supabase.auth.verifyOtp({ email: e, token, type: 'email' });
  // A brand-new account's first code is a sign-up confirmation; some projects only accept it as 'signup'.
  if (error && error.status !== 429 && !isNetworkError(error)) {
    const again = await supabase.auth.verifyOtp({ email: e, token, type: 'signup' });
    if (!again.error) ({ data, error } = again);
  }
  if (error || !data.user) throw new Error(codeError(error));
  return profileFor(data.user.id, role);
}

/* ---------- Google and Apple ---------- */

export type Provider = 'google' | 'apple';
const PENDING_ROLE = 'auth:pendingRole';

/**
 * Sign in with Google or Apple (Supabase OAuth, PKCE).
 * Phone app: opens the provider in an in-app browser and comes back to pahun://auth.
 * Web: the page goes to the provider and comes back to /welcome, where finishOAuth() completes it.
 * Returns the person, or null when the page is leaving (web) or they cancelled.
 * Each provider must be turned on in Supabase > Authentication > Providers.
 */
export async function signInWithProvider(provider: Provider, role: Role) {
  if (config.demoMode) return { role, name: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' };
  await AsyncStorage.setItem(PENDING_ROLE, role);
  if (Platform.OS === 'web') {
    const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin + window.location.pathname, skipBrowserRedirect: true } });
    if (error || !data.url) throw new Error(`Could not open ${label(provider)} sign-in. Try again.`);
    // Google and Apple refuse to open inside a frame (the desktop phone frame), so move the whole tab.
    (window.top ?? window).location.href = data.url;
    return null;
  }
  const redirectTo = Linking.createURL('auth');
  const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) throw new Error(`Could not open ${label(provider)} sign-in. Try again.`);
  const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (res.type !== 'success') return null;
  const code = new URL(res.url).searchParams.get('code');
  if (!code) throw new Error(`${label(provider)} sign-in did not finish. Try again.`);
  const { data: s, error: e2 } = await supabase.auth.exchangeCodeForSession(code);
  if (e2 || !s.user) throw new Error(`${label(provider)} sign-in did not finish. Try again.`);
  return profileFor(s.user.id, role);
}

/** Web: after coming back from Google/Apple, returns the signed-in person (or null if none). */
export async function finishOAuth() {
  if (config.demoMode) return null;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user || user.app_metadata?.provider === 'phone' || user.app_metadata?.provider === 'email') return null;
  const role = ((await AsyncStorage.getItem(PENDING_ROLE)) as Role | null) ?? 'patron';
  await AsyncStorage.removeItem(PENDING_ROLE);
  return profileFor(user.id, role);
}

const label = (p: Provider) => (p === 'google' ? 'Google' : 'Apple');

/** The person's role and name from their profile (the server decides the role). */
async function profileFor(id: string, role: Role) {
  const { data: p } = await supabase.from('profiles').select('role, name').eq('id', id).single();
  await supabase.rpc('touch_active');
  // An empty name means a new account: the welcome screen then asks them to set up their profile.
  return { role: (p?.role as Role) ?? role, name: p?.name || '', isNew: !p?.name };
}

export type MyProfile = { role: Role | null; name: string; city: string; state: string; email: string; mobile: string; birthYear: number | null; photo: string };

/** Public address of a person's profile photo; `at` (when it last changed) busts old copies. */
const photoUrl = (id: string, at?: string | null) =>
  at ? `${config.supabaseUrl}/storage/v1/object/public/avatars/${id}/avatar.jpg?v=${Date.parse(at) || 0}` : '';

/** The signed-in person's own profile row (row rules let each person read only their own). */
export async function loadMyProfile(): Promise<MyProfile | null> {
  if (config.demoMode) return null;
  const { data: s } = await supabase.auth.getSession();
  const user = s.session?.user;
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('role, name, city, state, email, mobile, phone, birth_year, avatar_at').eq('id', user.id).maybeSingle();
  return { role: (data?.role as Role | undefined) ?? null, name: data?.name ?? '', city: data?.city ?? '', state: data?.state ?? '', email: data?.email || user.email || '', birthYear: data?.birth_year ?? null, mobile: data?.mobile || (data?.phone ? `+${String(data.phone).replace(/^\+/, '')}` : ''), photo: photoUrl(user.id, data?.avatar_at) };
}

/** "+91 98765 43210", "98765 43210" or "919876543210" -> "+919876543210" (India if no country code). null if empty or not a number. */
export function cleanMobile(v?: string) {
  const raw = (v ?? '').trim();
  if (!raw) return null;
  let d = raw.replace(/[^0-9]/g, '');
  if (!raw.startsWith('+') && d.length === 10) d = `91${d}`;
  return /^[1-9][0-9]{9,14}$/.test(d) ? `+${d}` : null;
}

/** Saves name, age (as birth year), mobile, city and state. Only these columns are writable by the person (see grants). */
export async function saveMyProfile(p: { name: string; city: string; state: string; birthYear: number | null; mobile?: string }) {
  const { data: s } = await supabase.auth.getSession();
  const id = s.session?.user.id;
  if (!id) throw new Error('Please sign in again');
  const clean = { name: p.name.trim().slice(0, 80), city: p.city.trim().slice(0, 80) || null, state: p.state.trim().slice(0, 60) || null, birth_year: p.birthYear, mobile: cleanMobile(p.mobile) };
  if (!clean.name) throw new Error('Add your name');
  if (p.mobile?.trim() && !clean.mobile) throw new Error('Enter a mobile number with its country code, like +91 98765 43210');
  const { error } = await supabase.from('profiles').update(clean).eq('id', id);
  if (error) throw new Error('Could not save. Check your connection and try again.');
  return clean;
}

/**
 * Saves a new profile photo: cropped square on the phone, shrunk here to 512 px JPEG (saved afresh,
 * so no EXIF or GPS location goes with it) (about 50 KB,
 * well under the bucket's 1 MB cap), stored at avatars/<id>/avatar.jpg. Returns its address.
 */
export async function saveMyPhoto(uri: string) {
  const { data: s } = await supabase.auth.getSession();
  const id = s.session?.user.id;
  if (!id) throw new Error('Please sign in again');
  const small = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: 512, height: 512 } }], { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG });
  const body = await (await fetch(small.uri)).arrayBuffer();
  const up = await supabase.storage.from('avatars').upload(`${id}/avatar.jpg`, body, { contentType: 'image/jpeg', upsert: true, cacheControl: '86400' });
  if (up.error) throw new Error('Could not upload the photo. Try again.');
  const at = new Date().toISOString();
  const { error } = await supabase.from('profiles').update({ avatar_at: at }).eq('id', id);
  if (error) throw new Error('Could not save the photo. Try again.');
  return photoUrl(id, at);
}

export async function removeMyPhoto() {
  const { data: s } = await supabase.auth.getSession();
  const id = s.session?.user.id;
  if (!id) throw new Error('Please sign in again');
  await supabase.storage.from('avatars').remove([`${id}/avatar.jpg`]);
  const { error } = await supabase.from('profiles').update({ avatar_at: null }).eq('id', id);
  if (error) throw new Error('Could not remove the photo. Try again.');
}

let leaving = false;
/** True while the person is signing out on purpose (so it isn't reported as "session ended"). */
export const signingOutOnPurpose = () => leaving;

/** everywhere: also ends every other phone and computer signed in to this account (board 456). */
export async function signOutRemote(everywhere = false) {
  leaving = true;
  try {
    if (!config.demoMode) {
      await unregisterPush().catch(() => null);
      await supabase.auth.signOut({ scope: everywhere ? 'global' : 'local' });
    }
  } finally {
    setTimeout(() => { leaving = false; }, 2000);
  }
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
