/**
 * Ask for a phone permission only when the feature needs it, and say why first (progress board
 * 366). The system prompt comes only after the person taps Continue on our own plain message.
 */
import { Alert, Linking, Platform } from 'react-native';
import { toast } from '@/components/overlay';

type Perm = { granted: boolean; canAskAgain?: boolean; status?: string };

function explain(title: string, body: string, ok: string, cancel: string) {
  return new Promise<boolean>((resolve) => {
    if (Platform.OS === 'web') return resolve(typeof window === 'undefined' || window.confirm(`${title}\n\n${body}`));
    Alert.alert(
      title,
      body,
      [
        { text: cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: ok, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

export async function askWithReason(
  get: () => Promise<Perm>,
  request: () => Promise<Perm>,
  text: { title: string; body: string; ok: string; cancel: string; settings: string },
) {
  const cur = await get();
  if (cur.granted) return true;
  if (cur.canAskAgain === false) {
    // Said no before: only the phone's Settings can change it now.
    toast(text.settings);
    if (Platform.OS !== 'web') Linking.openSettings().catch(() => null);
    return false;
  }
  if (!(await explain(text.title, text.body, text.ok, text.cancel))) return false;
  return (await request()).granted;
}
