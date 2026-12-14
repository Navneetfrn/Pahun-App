/**
 * "Reduce motion" (iOS Settings › Accessibility › Motion, Android "Remove animations",
 * or the browser's prefers-reduced-motion). When it is on, animations finish at once and
 * nothing moves by itself: use `dur()` for every animation length and `useReduceMotion()`
 * to switch off auto-play.
 */
import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

let reduced = false;
const subs = new Set<() => void>();

function set(v: boolean) {
  reduced = v;
  subs.forEach((f) => f());
}

AccessibilityInfo.isReduceMotionEnabled?.()
  .then(set)
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', set);

/** True while the person has asked for less motion. */
export const reduceMotion = () => reduced;

/** An animation length in ms, or 0 when motion is reduced. */
export const dur = (ms: number) => (reduced ? 0 : ms);

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};

/** Re-renders when the setting changes. */
export function useReduceMotion() {
  return useSyncExternalStore(subscribe, reduceMotion, reduceMotion);
}
