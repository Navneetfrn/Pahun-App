import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Platform } from 'react-native';
import { config } from './config';
import { accessToken } from './supabase';

/** Shown whenever the phone can't reach the server, so it is never mistaken for a wrong code. */
export const OFFLINE_MSG = 'No internet connection. Check your connection and try again.';

/** The request never reached the server (no internet, airplane mode, server down). */
export class NetworkError extends Error {
  constructor() {
    super(OFFLINE_MSG);
  }
}

/** True for errors that mean "couldn't reach the server", from fetch or from Supabase. */
export function isNetworkError(e: unknown) {
  if (e instanceof NetworkError) return true;
  const x = e as { name?: string; status?: number; message?: string } | null;
  if (!x) return false;
  return x.name === 'AuthRetryableFetchError' || x.status === 0 || /network request failed|failed to fetch|load failed|networkerror|fetch failed/i.test(x.message ?? '');
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** A random id for request tracing and retry keys (no personal data in it). */
export function newId() {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 3) | 8).toString(16);
  });
}

/* ---------- "please update": the server says this app is older than it still supports ---------- */
let updateListener: (() => void) | null = null;
let updateShown = false;
/** The root screen registers how to ask for an update (shown once per app start). */
export function onUpdateNeeded(fn: () => void) {
  updateListener = fn;
}
function updateNeeded() {
  if (updateShown) return;
  updateShown = true;
  updateListener?.();
}
/** Opens the app's store page (or the web app, which is always the newest). */
export function openStore() {
  // iOS: the App Store page has no id until the app is listed there, so pahun.in/app links on.
  const url = Platform.OS === 'android' ? 'market://details?id=in.pahun.app' : 'https://pahun.in/app';
  if (Platform.OS === 'web' && typeof window !== 'undefined') window.location.reload();
  else Linking.openURL(url).catch(() => Linking.openURL('https://pahun.in/app'));
}

/** "1.2.3" compared part by part. */
export function olderThan(a: string, b: string) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0);
  return false;
}

/** At start: the feature switches and the oldest version still allowed. Never blocks the app. */
export async function checkAppConfig() {
  if (config.demoMode || !config.apiUrl) return null;
  try {
    const res = await fetch(config.apiUrl.replace(/\/$/, '') + '/config', { headers: { apikey: config.supabaseAnonKey, 'X-App-Version': config.appVersion } });
    if (!res.ok) return null;
    const cfg = (await res.json()) as { minAppVersion?: string; features?: Record<string, boolean> };
    if (cfg.minAppVersion && olderThan(config.appVersion, cfg.minAppVersion)) updateNeeded();
    return cfg;
  } catch {
    return null;
  }
}

/**
 * JSON request to the app's server (Supabase Edge Function `api`), as the signed-in person.
 * Every call carries a request id (so a problem can be traced in the server logs) and the app
 * version. Changes carry a retry key, so a change sent twice (a weak signal, a double tap)
 * happens once; pass `key` to reuse the same key when sending again later.
 */
export async function api<T>(path: string, init: { method?: string; body?: unknown; key?: string } = {}): Promise<T> {
  if (!config.apiUrl) throw new ApiError(0, 'Not connected yet');
  const token = await accessToken();
  const method = init.method ?? (init.body ? 'POST' : 'GET');
  let res: Response;
  try {
    res = await fetch(config.apiUrl.replace(/\/$/, '') + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        apikey: config.supabaseAnonKey,
        'X-Request-Id': newId(),
        'X-App-Version': config.appVersion,
        ...(method !== 'GET' ? { 'X-Idempotency-Key': init.key ?? newId() } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new NetworkError();
  }
  const text = await res.text();
  let data: { error?: string } | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
  if (res.status === 426) updateNeeded();
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong. Please try again.');
  return data as T;
}

/* ---------- offline: small changes wait in a queue and are sent when the server is back ---------- */
const OUTBOX = 'pahun.outbox';
type Pending = { path: string; method: string; body?: unknown; at: number; key?: string };

/** For safe-to-repeat changes (follow, unfollow, connections). Sent now, or queued if offline. */
export async function apiOrQueue(path: string, init: { method: string; body?: unknown }) {
  const key = newId();
  try {
    await api(path, { ...init, key });
  } catch (e) {
    // Only network failures are queued; a refusal from the server is final.
    if (e instanceof ApiError) throw e;
    const list: Pending[] = JSON.parse((await AsyncStorage.getItem(OUTBOX)) ?? '[]');
    // The newest change to the same thing wins (follow then unfollow = unfollow).
    const next = list.filter((p) => p.path !== path).concat({ path, method: init.method, body: init.body, at: Date.now(), key }).slice(-200);
    await AsyncStorage.setItem(OUTBOX, JSON.stringify(next));
  }
}

/** Sends what waited while offline. Called at start and when the app comes back to the screen. */
export async function flushOutbox() {
  if (config.demoMode || !(await accessToken())) return;
  const list: Pending[] = JSON.parse((await AsyncStorage.getItem(OUTBOX)) ?? '[]');
  if (!list.length) return;
  const left: Pending[] = [];
  for (const p of list) {
    try {
      await api(p.path, { method: p.method, body: p.body, key: p.key });
    } catch (e) {
      if (!(e instanceof ApiError) && Date.now() - p.at < 14 * 86_400_000) left.push(p); // still offline: keep (two weeks at most)
    }
  }
  await AsyncStorage.setItem(OUTBOX, JSON.stringify(left));
}
