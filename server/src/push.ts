/**
 * Push notifications through the Expo push service (delivers to APNs and FCM).
 * Docs: https://docs.expo.dev/push-notifications/sending-notifications/
 * Before launch: upload the APNs key and FCM credentials with `eas credentials`.
 */
const EXPO_PUSH = 'https://exp.host/--/api/v2/push/send';

export type PushMessage = { to: string; title: string; body: string; data?: Record<string, unknown>; channelId?: string; sound?: 'default' | null };

/** Sends in batches of 100 (the Expo limit). Returns the number accepted. */
export async function sendPush(messages: PushMessage[]) {
  let ok = 0;
  for (let i = 0; i < messages.length; i += 100) {
    const batch = messages.slice(i, i + 100);
    const res = await fetch(EXPO_PUSH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(process.env.EXPO_ACCESS_TOKEN ? { Authorization: `Bearer ${process.env.EXPO_ACCESS_TOKEN}` } : {}) },
      body: JSON.stringify(batch),
    });
    const json = (await res.json()) as { data?: { status: 'ok' | 'error' }[] };
    ok += (json.data ?? []).filter((t) => t.status === 'ok').length;
    // TODO: store ticket ids and check receipts to prune DeviceNotRegistered tokens.
  }
  return ok;
}
