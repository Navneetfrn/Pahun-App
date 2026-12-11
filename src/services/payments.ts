/**
 * Payments: Razorpay Standard Checkout on the device + Razorpay Route on the server.
 *
 * Flow (escrow):
 *  1. App asks the backend to create an order. The backend creates a Razorpay Order with a
 *     `transfers` entry to the artisan's Linked Account and `on_hold: true`, so the money
 *     is collected but held.
 *  2. App opens Razorpay Checkout with that order id (UPI, cards incl. international, netbanking).
 *  3. Backend verifies the payment signature (and the payment.captured webhook).
 *  4. Artisan ships (Shiprocket AWB); patron taps "I received it" -> backend sets the
 *     transfer's on_hold to false and the artisan's share settles to their bank.
 */
import { Platform } from 'react-native';
import { api } from './api';
import { config } from './config';

export type CheckoutResult = { orderId: string; paymentId: string; simulated: boolean };

type CreateOrderRes = { orderId: string; pahunOrderId: string; amount: number; currency: 'INR'; keyId: string };

export type Address = { name: string; line1: string; city: string; state: string; pincode: string; phone: string; country?: string };

/** One key per "Pay" tap: if the request is retried, the server returns the same order, so nobody pays twice. */
const newKey = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export async function payForCart(items: string[], opts: { gift?: { recipient: string; message: string } | null; method: number; address?: Address; contact?: { name?: string; email?: string; phone?: string } }): Promise<CheckoutResult> {
  if (config.demoMode) {
    await new Promise((r) => setTimeout(r, 700));
    return { orderId: 'PH-' + Math.floor(2050 + Math.random() * 900), paymentId: 'pay_demo', simulated: true };
  }
  if (!opts.address) throw new Error('Add a delivery address');
  const order = await api<CreateOrderRes>('/orders', { body: { items, gift: opts.gift ?? null, address: opts.address, idemKey: newKey() } });

  // Loaded lazily so web previews and Expo Go don't crash on the native module.
  const RazorpayCheckout = Platform.OS === 'web' ? null : (await import('react-native-razorpay')).default;
  if (!RazorpayCheckout) throw new Error('Payments need the iOS or Android app');

  const res = await RazorpayCheckout.open({
    key: order.keyId || config.razorpayKeyId,
    order_id: order.orderId,
    amount: order.amount,
    currency: order.currency,
    name: 'Pahun',
    description: 'Handmade, direct from the artisan',
    prefill: { name: opts.contact?.name, email: opts.contact?.email, contact: opts.contact?.phone },
    notes: { preferred_method: ['upi', 'card', 'netbanking'][opts.method] ?? 'upi' },
    theme: { color: '#B83A24' },
  });

  await api('/payments/verify', {
    body: { pahunOrderId: order.pahunOrderId, razorpay_order_id: res.razorpay_order_id, razorpay_payment_id: res.razorpay_payment_id, razorpay_signature: res.razorpay_signature },
  });
  return { orderId: order.pahunOrderId, paymentId: res.razorpay_payment_id, simulated: false };
}

/** Patron confirms delivery: backend releases the held transfer to the artisan. */
export async function confirmDelivery(orderId: string) {
  if (config.demoMode) return { released: true };
  return api<{ released: boolean }>(`/orders/${orderId}/confirm-delivery`, { method: 'POST' });
}

/**
 * A contribution that opens one of an artisan's recorded classes (suggested ₹100).
 * The server decides the amount and the artisan's share; the money goes to the artisan's
 * Linked Account at once (nothing to ship, so no hold).
 */
export async function contributeForLesson(lessonId: string): Promise<CheckoutResult> {
  if (config.demoMode) {
    await new Promise((r) => setTimeout(r, 700));
    return { orderId: 'PH-L' + Math.floor(100 + Math.random() * 900), paymentId: 'pay_demo', simulated: true };
  }
  const order = await api<CreateOrderRes>('/lessons/contribute', { body: { lessonId, idemKey: newKey() } });
  const RazorpayCheckout = Platform.OS === 'web' ? null : (await import('react-native-razorpay')).default;
  if (!RazorpayCheckout) throw new Error('Contributions need the iOS or Android app for now');
  const res = await RazorpayCheckout.open({
    key: order.keyId || config.razorpayKeyId,
    order_id: order.orderId,
    amount: order.amount,
    currency: order.currency,
    name: 'Pahun',
    description: 'A contribution to the artisan for this class',
    theme: { color: '#B83A24' },
  });
  await api('/payments/verify', {
    body: { pahunOrderId: order.pahunOrderId, razorpay_order_id: res.razorpay_order_id, razorpay_payment_id: res.razorpay_payment_id, razorpay_signature: res.razorpay_signature },
  });
  return { orderId: order.pahunOrderId, paymentId: res.razorpay_payment_id, simulated: false };
}
