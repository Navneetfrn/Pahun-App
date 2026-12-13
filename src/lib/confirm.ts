/**
 * "Are you sure?" before anything that can't be undone or loses work. On phones it is the system
 * dialog; in the browser (where React Native Web's Alert does nothing) it is the browser's own.
 */
import { Alert, Platform } from 'react-native';

export function confirmAction(title: string, message: string, okLabel: string, onOk: () => void, destructive = true) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: okLabel, style: destructive ? 'destructive' : 'default', onPress: onOk },
  ]);
}
