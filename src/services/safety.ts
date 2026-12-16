/**
 * Report and block. The server (Pahun-Admin api function, migration 20261216140000_report_block.sql)
 * works out whose content it is and keeps blocked people from reaching the person who blocked them.
 */
import { api } from './api';
import { config } from './config';

export type ReportKind = 'artisan' | 'work' | 'support' | 'thanks' | 'ask' | 'user';
export type ReportReason = 'spam' | 'abuse' | 'inappropriate' | 'fake' | 'other';
export const REPORT_REASONS: ReportReason[] = ['spam', 'abuse', 'inappropriate', 'fake', 'other'];

export async function sendReport(kind: ReportKind, id: string, reason: ReportReason, note = '') {
  if (config.demoMode) return;
  await api('/reports', { body: { kind, id, reason, note } });
}

export async function setBlocked(userId: string, on: boolean) {
  if (config.demoMode) return;
  await api(`/blocks/${encodeURIComponent(userId)}`, { method: on ? 'POST' : 'DELETE' });
}

export type Blocked = { id: string; name: string; since: string };
export async function myBlocks(): Promise<Blocked[]> {
  if (config.demoMode) return [];
  return (await api<{ blocks: Blocked[] }>('/me/blocks')).blocks;
}
