/**
 * App error reports: crashes and unexpected errors are sent to the admin's Logs page (Edge
 * Function `collect`), with email addresses and phone numbers removed on the server. At most
 * 20 reports per app session, so a loop can't flood the server. Reports carry no account id,
 * and the person can turn them off in Preferences (board 370).
 */
import { Platform } from 'react-native';
import { config } from './config';

let sent = 0;
let allowed = true;
/** Preferences > Send crash reports. */
export function setErrorReporting(on: boolean) {
  allowed = on;
}

export function reportError(message: string, details?: string, page?: string) {
  if (!allowed || config.demoMode || !config.supabaseUrl || sent >= 20) return;
  sent++;
  fetch(`${config.supabaseUrl}/functions/v1/collect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: config.supabaseAnonKey, Authorization: `Bearer ${config.supabaseAnonKey}` },
    body: JSON.stringify({ kind: 'error', platform: Platform.OS, page, version: config.appVersion, message: message.slice(0, 500), details: details?.slice(0, 4000) }),
  }).catch(() => {});
}

/** Catches errors nothing else caught. Call once at start. */
export function installErrorReporting() {
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler: () => (e: Error, fatal?: boolean) => void; setGlobalHandler: (h: (e: Error, fatal?: boolean) => void) => void } };
  const prev = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((e, fatal) => {
    reportError(`${fatal ? 'Crash' : 'Error'}: ${e?.message ?? e}`, e?.stack);
    prev?.(e, fatal);
  });
}
