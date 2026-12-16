/**
 * App lock (owner's request, 17 Dec): instead of signing in again, Pahun opens with the phone's
 * own face, fingerprint or PIN. On by default when the phone has a screen lock; switch off in
 * Preferences. Nothing about the face or fingerprint ever reaches Pahun: the phone checks it.
 */
import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

/** Whether this phone has any screen lock (face, fingerprint, PIN, pattern or password) to use. */
export async function canLock() {
  if (Platform.OS === 'web') return false;
  try {
    return (await LocalAuthentication.getEnrolledLevelAsync()) > LocalAuthentication.SecurityLevel.NONE;
  } catch {
    return false;
  }
}

/** Shows the phone's own unlock prompt. The phone's PIN or pattern is always offered as well. */
export async function unlock(promptMessage: string, cancelLabel: string) {
  try {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel, disableDeviceFallback: false });
    return r.success;
  } catch {
    return false;
  }
}
