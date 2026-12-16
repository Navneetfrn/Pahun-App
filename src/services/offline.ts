/**
 * Everything the app keeps for when there is no internet, in one place (progress board 164):
 *
 * - Saved copies: `cached(key, load)` asks the server and saves the answer; with no internet it
 *   returns the last saved copy. `readSaved` / `save` for screens that show the saved copy first.
 * - Outbox: `sendOrQueue(path, init)` sends a safe-to-repeat change now, or keeps it and sends it
 *   when the server is back (`flushOutbox`, called at start and when the app comes back on screen).
 *
 * Saved copies carry a version in their key, so a change in shape never reads an old copy.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, ApiError, isNetworkError, newId } from './api';
import { config } from './config';
import { accessToken } from './supabase';

const PREFIX = 'pahun.saved.v1:';

/** The last saved copy, or null. */
export async function readSaved<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as { v: T }).v : null;
  } catch {
    return null;
  }
}

/** Saves a copy for next time (errors are ignored: saving is a bonus, never a blocker). */
export function save<T>(key: string, value: T) {
  AsyncStorage.setItem(PREFIX + key, JSON.stringify({ v: value, at: Date.now() })).catch(() => null);
}

/** Server first; with no internet, the last saved copy. Other errors are passed on. */
export async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  try {
    const fresh = await load();
    save(key, fresh);
    return fresh;
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    const old = await readSaved<T>(key);
    if (old === null) throw e;
    return old;
  }
}

/* ---------- outbox: small changes wait and are sent when the server is back ---------- */
const OUTBOX = 'pahun.outbox';
type Pending = { path: string; method: string; body?: unknown; at: number; key?: string };

/** For safe-to-repeat changes (follow, unfollow, connections). Sent now, or queued if offline. */
export async function sendOrQueue(path: string, init: { method: string; body?: unknown }) {
  const key = newId();
  try {
    await api(path, { ...init, key });
  } catch (e) {
    // Only network failures are queued; a refusal from the server is final.
    if (e instanceof ApiError) throw e;
    const list: Pending[] = JSON.parse((await AsyncStorage.getItem(OUTBOX)) ?? '[]');
    // The newest change to the same thing wins (follow then unfollow = unfollow).
    const next = list
      .filter((p) => p.path !== path)
      .concat({ path, method: init.method, body: init.body, at: Date.now(), key })
      .slice(-200);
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
