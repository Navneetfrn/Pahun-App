/**
 * Privacy rights under India's DPDP Act: download my data, and requests to correct, erase,
 * name a nominee or complain. The server (Pahun-Admin api function, privacy.ts and migration
 * 20261217100000_privacy_requests.sql) gathers the data, keeps daily limits and starts the
 * 30-day clock that the Grievance Officer answers within.
 */
import { api } from './api';
import { config } from './config';

export type PrivacyKind = 'correct' | 'erase' | 'withdraw' | 'nominate' | 'complain';
export type PrivacyStatus = 'open' | 'done' | 'refused';
export type PrivacyRequest = {
  id: string;
  created_at: string;
  kind: PrivacyKind | 'access';
  note: string | null;
  status: PrivacyStatus;
  due_at: string;
  answer: string | null;
};

/** Everything the server keeps about the signed-in person, as one JSON file. */
export async function exportMyData(): Promise<string> {
  if (config.demoMode) return JSON.stringify({ demo: true, note: 'The demo keeps no data on the server.' }, null, 2);
  const data = await api<unknown>('/me/export');
  return JSON.stringify(data, null, 2);
}

export async function sendPrivacyRequest(kind: PrivacyKind, p: { note?: string; nomineeName?: string; nomineeContact?: string } = {}) {
  if (config.demoMode) return;
  await api('/me/privacy', { body: { kind, note: p.note ?? '', nomineeName: p.nomineeName ?? '', nomineeContact: p.nomineeContact ?? '' } });
}

/** The person's last 50 requests, newest first. */
export async function myPrivacyRequests(): Promise<PrivacyRequest[]> {
  if (config.demoMode) return [];
  return (await api<{ requests: PrivacyRequest[] }>('/me/privacy')).requests;
}
