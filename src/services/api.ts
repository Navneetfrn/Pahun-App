import AsyncStorage from '@react-native-async-storage/async-storage';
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

/** JSON request to the app's server (Supabase Edge Function `api`), as the signed-in person. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!config.apiUrl) throw new ApiError(0, 'Not connected yet');
  const token = await accessToken();
  let res: Response;
  try {
    res = await fetch(config.apiUrl.replace(/\/$/, '') + path, {
      method: init.method ?? (init.body ? 'POST' : 'GET'),
      headers: {
        'Content-Type': 'application/json',
        apikey: config.supabaseAnonKey,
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
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong. Please try again.');
  return data as T;
}

/* ---------- offline: small changes wait in a queue and are sent when the server is back ---------- */
const OUTBOX = 'pahun.outbox';
type Pending = { path: string; method: string; body?: unknown; at: number };

/** For safe-to-repeat changes (follow, unfollow, connections). Sent now, or queued if offline. */
export async function apiOrQueue(path: string, init: { method: string; body?: unknown }) {
  try {
    await api(path, init);
  } catch (e) {
    // Only network failures are queued; a refusal from the server is final.
    if (e instanceof ApiError) throw e;
    const list: Pending[] = JSON.parse((await AsyncStorage.getItem(OUTBOX)) ?? '[]');
    // The newest change to the same thing wins (follow then unfollow = unfollow).
    const next = list.filter((p) => p.path !== path).concat({ path, method: init.method, body: init.body, at: Date.now() }).slice(-200);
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
      await api(p.path, { method: p.method, body: p.body });
    } catch (e) {
      if (!(e instanceof ApiError) && Date.now() - p.at < 14 * 86_400_000) left.push(p); // still offline: keep (two weeks at most)
    }
  }
  await AsyncStorage.setItem(OUTBOX, JSON.stringify(left));
}
