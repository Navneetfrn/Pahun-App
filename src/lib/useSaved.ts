import { useCallback, useEffect, useRef, useState } from 'react';

/** "Saved ✓" on the button that saved, for a moment, instead of a message somewhere else (board 304). */
export function useSavedFlash(ms = 1200) {
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const flash = useCallback(
    (then?: () => void) => {
      setSaved(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setSaved(false);
        then?.();
      }, ms);
    },
    [ms],
  );
  return { saved, flash };
}
