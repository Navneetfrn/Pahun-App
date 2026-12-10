/**
 * Shipping via Shiprocket, always through the backend (Shiprocket credentials never ship in the app).
 * Artisan marks an order packed -> backend creates the Shiprocket order, assigns a courier,
 * schedules pickup from the artisan's pickup address and returns the AWB for tracking.
 */
import { api } from './api';
import { config } from './config';

export async function markPacked(orderId: string) {
  if (config.demoMode) return { ok: true };
  return api<{ ok: boolean }>(`/artisan/orders/${orderId}/packed`, { method: 'POST' });
}

export async function createShipment(orderId: string, opts: { courier?: string; awb?: string } = {}) {
  if (config.demoMode) return { awb: opts.awb || 'IN' + Math.floor(100000 + Math.random() * 899999), courier: opts.courier || 'Shiprocket' };
  return api<{ awb: string; courier: string }>(`/artisan/orders/${orderId}/ship`, { body: opts });
}

export async function track(awb: string) {
  if (config.demoMode) return { status: 'In transit', events: [] as { at: string; status: string; location: string }[] };
  return api<{ status: string; events: { at: string; status: string; location: string }[] }>(`/shipments/${awb}/track`);
}
