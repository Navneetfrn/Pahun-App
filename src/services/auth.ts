import { api, setToken } from './api';
import { config } from './config';
import type { Role } from '@/store/app';

/** Sends a one-time code by SMS. The backend talks to the SMS/OTP provider. */
export async function requestOtp(phone: string) {
  if (config.demoMode) return { ok: true };
  return api<{ ok: boolean }>('/auth/otp/request', { body: { phone } });
}

/** Verifies the code and stores the session token in the device keychain. */
export async function verifyOtp(phone: string, code: string, role: Role) {
  if (config.demoMode) {
    if (!/^\d{4,6}$/.test(code)) throw new Error('Enter the code we sent');
    return { role, name: role === 'patron' ? 'Maya Sharma' : 'Ananya Devi' };
  }
  const r = await api<{ token: string; role: Role; name: string }>('/auth/otp/verify', { body: { phone, code, role } });
  await setToken(r.token);
  return r;
}

export async function signOutRemote() {
  await setToken(null);
}

/** In-app account deletion (App Store guideline 5.1.1(v), Google Play account deletion policy). */
export async function deleteAccount() {
  if (!config.demoMode) await api('/me', { method: 'DELETE' });
  await setToken(null);
}
