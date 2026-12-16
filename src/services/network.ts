/**
 * My Network: connections between patrons and artisans, and requests to an artisan for a
 * message, a call, a meet-up at a mela or a visit (with an optional homestay).
 * In demo mode nothing leaves the device.
 */
import type { Ask, AskKind } from '@/store/app';
import { api } from './api';
import { sendOrQueue } from './offline';
import { config } from './config';

export async function sendAsk(artisanId: string, a: { kind: AskKind; text: string; when?: string; stay?: boolean }) {
  if (config.demoMode) return { id: `a${Date.now()}` };
  return api<{ id: string }>(`/artisans/${artisanId}/asks`, { body: a });
}

export async function answerAsk(id: string, status: Ask['status'], note?: string) {
  if (config.demoMode) return;
  await api(`/asks/${id}`, { method: 'PATCH', body: { status, note } });
}

export async function setConnection(userKey: string, on: boolean) {
  if (config.demoMode) return;
  // Works offline: the change waits and is sent when the server is back.
  await sendOrQueue(`/connections/${encodeURIComponent(userKey)}`, { method: on ? 'POST' : 'DELETE' });
}
