/**
 * Push notifications (Expo push service -> APNs / FCM).
 *  - Patrons: get a push when an artisan they follow adds work, announces a fair or goes live.
 *  - Artisans: send an update to all their followers (server fans it out, see server/src/index.ts).
 * Tapping a notification opens data.url inside the app (e.g. /artisan/ananya or /share/ananya).
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { api } from './api';
import { sendOrQueue } from './offline';
import { config } from './config';
import { colors } from '@/theme';
import { askWithReason } from '@/lib/permissions';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: true }),
});

/** Ask permission (after the user has seen why) and register this device with the backend. */
export async function registerForPush(): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  // Until push is set up (an EAS project id and Firebase for Android), don't ask for permission
  // that would do nothing.
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId || String(projectId).startsWith('REPLACE')) return null;
  if (Platform.OS === 'android') {
    // Separate channels people can switch off one by one in Android settings (and in the app).
    // eslint-disable-next-line import/namespace -- re-exported enum the lint resolver can't see
    await Notifications.setNotificationChannelAsync('followed', { name: 'Artisans you follow', importance: Notifications.AndroidImportance.DEFAULT, lightColor: colors.red });
    // eslint-disable-next-line import/namespace -- re-exported enum the lint resolver can't see
    await Notifications.setNotificationChannelAsync('orders', { name: 'Orders and requests', importance: Notifications.AndroidImportance.HIGH, lightColor: colors.red });
    // eslint-disable-next-line import/namespace -- re-exported enum the lint resolver can't see
    await Notifications.setNotificationChannelAsync('updates', { name: 'Tips and Pahun news', importance: Notifications.AndroidImportance.LOW, lightColor: colors.red });
  }
  const current = await Notifications.getPermissionsAsync();
  const status = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!status.granted) return null;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  if (!config.demoMode) {
    await api('/me/push-token', { body: { token, platform: Platform.OS } });
    await AsyncStorage.setItem(PUSH_TOKEN, token);
  }
  return token;
}

const PUSH_TOKEN = 'pahun.pushToken';

/**
 * Offer notifications at the moment they help (an artisan entering, a patron's first follow),
 * with our own plain reason first; the system prompt comes only after "Turn on" (board 366).
 */
export async function offerPush(text: { title: string; body: string; ok: string; cancel: string; settings: string }) {
  if (Platform.OS === 'web' || !Device.isDevice) return;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId || String(projectId).startsWith('REPLACE')) return;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return void registerForPush().catch(() => null);
  if (cur.canAskAgain === false) return; // said no before: never nag
  const ok = await askWithReason(() => Notifications.getPermissionsAsync(), () => Notifications.requestPermissionsAsync(), text);
  if (ok) await registerForPush().catch(() => null);
}

/**
 * Before signing out: this phone stops getting the person's pushes (orders, requests, follows).
 * Without it, a shared or handed-on phone kept receiving the last person's notifications.
 * Best effort and quick: signing out never waits on a slow network.
 */
export async function unregisterPush() {
  const token = await AsyncStorage.getItem(PUSH_TOKEN);
  if (!token || config.demoMode) return;
  await Promise.race([
    api('/me/push-token', { method: 'DELETE', body: { token } }).catch(() => null),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  await AsyncStorage.removeItem(PUSH_TOKEN);
}

/** Route taps on notifications into the app. Call once from the root layout. */
export function listenForNotificationTaps() {
  if (Platform.OS === 'web') return () => {};
  const open = (r: Notifications.NotificationResponse | null) => {
    const url = r?.notification.request.content.data?.url;
    if (typeof url === 'string' && url.startsWith('/')) router.push(url as never);
  };
  Notifications.getLastNotificationResponseAsync().then(open);
  const sub = Notifications.addNotificationResponseReceivedListener(open);
  return () => sub.remove();
}

export type FollowerUpdate = { title: string; body: string; productId?: string; askToShare: boolean };

/** Artisan -> all followers. Returns how many devices it reached. */
export async function notifyFollowers(u: FollowerUpdate): Promise<{ sent: number }> {
  if (config.demoMode) return { sent: 1840 };
  return api('/artisan/notify-followers', { body: u });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Follow or unfollow. Works offline: the change waits and is sent when the server is back. */
export async function setFollow(artisanId: string, follow: boolean) {
  if (config.demoMode || !UUID.test(artisanId)) return; // sample artisans live only on the phone
  await sendOrQueue(`/artisans/${artisanId}/follow`, { method: follow ? 'POST' : 'DELETE' });
  // The first follow is when notifications start to mean something: offer them then.
  if (follow) offerPush({ title: 'Turn on notifications?', body: 'Hear when artisans you follow add new work or come to a mela near you.', ok: 'Turn on', cancel: 'Not now', settings: 'You can turn them on in your phone’s Settings' }).catch(() => null);
}
