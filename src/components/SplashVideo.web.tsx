import { useEffect, useRef } from 'react';
import { colors } from '@/theme';

const SPLASH = require('../../assets/video/splash.mp4');

type Props = { muted: boolean; onEnd: () => void; onError: () => void };

/**
 * Browser version of the splash video. A plain <video> element: it autoplays muted and inline
 * (what browsers allow) and is sized to the screen. expo-video's web player did not start on its
 * own and was laid out at the video's full 1080 × 1920 size, so the screen stayed blank.
 */
export function SplashVideo({ muted, onEnd, onError }: Props) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const src: string = typeof SPLASH === 'string' ? SPLASH : SPLASH?.uri ?? SPLASH?.default ?? '';

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted;
    // A blocked play() (autoplay rules) just leaves the first frame; the failsafe timer moves on.
    v.play().catch(() => (muted ? undefined : ((v.muted = true), v.play().catch(() => undefined))));
  }, [muted]);

  return (
    <video
      ref={ref}
      src={src}
      autoPlay
      muted
      playsInline
      preload="auto"
      onEnded={onEnd}
      onError={onError}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', backgroundColor: colors.panel }}
    />
  );
}
