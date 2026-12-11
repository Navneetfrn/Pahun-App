/**
 * In-memory data store so the API runs end to end in development.
 * Replace with a real database (e.g. Postgres via Supabase/Neon) before launch:
 * every function here maps to one table.
 */
export type Role = 'patron' | 'artisan';
export type User = { id: string; phone: string; role: Role; name: string; deletedAt?: number };
export type Artisan = {
  id: string; // also the share slug: pahun.in/<id>
  userId?: string;
  name: string;
  razorpayAccountId: string; // Route linked account, e.g. acc_XXXX (created after KYC + verification visit)
  pickupLocation: string; // Shiprocket pickup location nickname for this artisan
  verified: boolean;
};
export type Product = { id: string; artisanId: string; name: string; inr: number; weightKg: number; dims: [number, number, number]; story?: string; photos?: string[] };
export type OrderStatus = 'created' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'released' | 'refunded';
export type Order = {
  id: string; // PH-xxxx
  patronId: string;
  items: string[];
  amountPaise: number;
  artisanPaise: number;
  gift: { recipient: string; message: string } | null;
  status: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  transferId?: string;
  shipmentId?: number;
  awb?: string;
  deliveredAt?: number;
  address?: Address;
};
export type Address = { name: string; line1: string; city: string; state: string; pincode: string; country: string; phone: string; email?: string };

export type AskKind = 'message' | 'call' | 'meet' | 'visit';
export type Ask = { id: string; patronId: string; artisanId: string; kind: AskKind; text: string; when?: string; stay?: boolean; status: 'new' | 'accepted' | 'declined'; at: number; note?: string };
/** Tags used to find artisans: craft and state live on the artisan, causes are listed here. */
export type ArtisanTags = { craft: string; state: string; causes: string[]; hosts: boolean };

export const db = {
  users: new Map<string, User>(),
  otps: new Map<string, { code: string; expires: number }>(),
  artisans: new Map<string, Artisan>([
    ['ananya', { id: 'ananya', name: 'Ananya Devi', razorpayAccountId: 'acc_REPLACE_ANANYA', pickupLocation: 'ananya-ranti', verified: true }],
    ['rameshwar', { id: 'rameshwar', name: 'Rameshwar Lal', razorpayAccountId: 'acc_REPLACE_RAMESHWAR', pickupLocation: 'rameshwar-jaipur', verified: true }],
  ]),
  products: new Map<string, Product>([
    ['tree', { id: 'tree', artisanId: 'ananya', name: 'Tree of Life Madhubani painting', inr: 12000, weightKg: 0.8, dims: [60, 45, 5] }],
    ['radha', { id: 'radha', artisanId: 'ananya', name: 'Radha Krishna canvas', inr: 8500, weightKg: 0.7, dims: [50, 50, 5] }],
    ['stole', { id: 'stole', artisanId: 'ananya', name: 'Kachni-style silk stole', inr: 4200, weightKg: 0.3, dims: [30, 25, 4] }],
    ['vase', { id: 'vase', artisanId: 'rameshwar', name: 'Blue pottery vase pair', inr: 3750, weightKg: 2.5, dims: [35, 30, 30] }],
  ]),
  orders: new Map<string, Order>(),
  /** artisanId -> set of patron user ids */
  follows: new Map<string, Set<string>>(),
  /** artisanId -> tags (craft, state, causes, hosts visits) */
  tags: new Map<string, ArtisanTags>([
    ['ananya', { craft: 'madhubani', state: 'Bihar', causes: ['women', 'gi'], hosts: true }],
    ['rameshwar', { craft: 'bluepottery', state: 'Rajasthan', causes: ['gi'], hosts: true }],
  ]),
  /** userId -> set of connected user or artisan ids (My Network, both directions stored) */
  connections: new Map<string, Set<string>>(),
  /** Messages and requests for calls, meet-ups and visits */
  asks: new Map<string, Ask>(),
  /** userId -> Expo push tokens (one per device) */
  pushTokens: new Map<string, Set<string>>(),
};

let seq = 2050;
export const nextOrderId = () => `PH-${++seq}`;
export const uid = () => Math.random().toString(36).slice(2, 10);
