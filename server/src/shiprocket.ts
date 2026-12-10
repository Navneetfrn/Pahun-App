/**
 * Minimal Shiprocket client (domestic). International orders go through Shiprocket X,
 * which uses the same account but separate rates and customs fields (HSN, invoice).
 * Docs: https://apidocs.shiprocket.in/
 */
import { env } from './env.js';
import type { Address, Order, Product } from './db.js';

const BASE = 'https://apiv2.shiprocket.in/v1/external';
let token: { value: string; expires: number } | null = null;

async function getToken() {
  if (token && token.expires > Date.now()) return token.value;
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: env.shiprocket.email, password: env.shiprocket.password }),
  });
  const data = (await res.json()) as { token?: string; message?: string };
  if (!res.ok || !data.token) throw new Error(`Shiprocket login failed: ${data.message ?? res.status}`);
  token = { value: data.token, expires: Date.now() + 9 * 24 * 3600 * 1000 }; // tokens last 10 days
  return token.value;
}

async function sr<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: { Authorization: `Bearer ${await getToken()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T & { message?: string };
  if (!res.ok) throw new Error(`Shiprocket ${res.status}: ${data.message ?? 'request failed'}`);
  return data;
}

/** Creates the order, assigns a courier (AWB) and schedules pickup from the artisan. */
export async function shipOrder(order: Order, products: Product[], pickupLocation: string, to: Address, courierId?: number) {
  const [l, b, h] = products.reduce<[number, number, number]>((m, p) => [Math.max(m[0], p.dims[0]), Math.max(m[1], p.dims[1]), m[2] + p.dims[2]], [0, 0, 0]);
  const created = await sr<{ order_id: number; shipment_id: number }>('POST', '/orders/create/adhoc', {
    order_id: order.id,
    order_date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: pickupLocation,
    billing_customer_name: to.name,
    billing_last_name: '',
    billing_address: to.line1,
    billing_city: to.city,
    billing_pincode: to.pincode,
    billing_state: to.state,
    billing_country: to.country,
    billing_email: to.email ?? 'orders@pahun.in',
    billing_phone: to.phone,
    shipping_is_billing: true,
    order_items: products.map((p) => ({ name: p.name, sku: p.id, units: 1, selling_price: order.gift ? 0 : p.inr })),
    payment_method: 'Prepaid',
    sub_total: order.amountPaise / 100,
    length: l, breadth: b, height: h,
    weight: products.reduce((n, p) => n + p.weightKg, 0),
  });
  const awb = await sr<{ response: { data: { awb_code: string; courier_name: string } } }>('POST', '/courier/assign/awb', {
    shipment_id: created.shipment_id,
    ...(courierId ? { courier_id: courierId } : {}),
  });
  await sr('POST', '/courier/generate/pickup', { shipment_id: [created.shipment_id] });
  return { shipmentId: created.shipment_id, awb: awb.response.data.awb_code, courier: awb.response.data.courier_name };
}

export function trackAwb(awb: string) {
  return sr<{ tracking_data: { shipment_status: number; shipment_track_activities?: { date: string; activity: string; location: string }[] } }>('GET', `/courier/track/awb/${encodeURIComponent(awb)}`);
}
