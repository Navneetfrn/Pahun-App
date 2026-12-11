import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';

const SPLASH = require('../../assets/video/splash.mp4');

type Props = { muted: boolean; onEnd: () => void; onError: () => void };

/** The animated logo video behind the splash screen (phones). The web version is SplashVideo.web.tsx. */
export function SplashVideo({ muted, onEnd, onError }: Props) {
  const player = useVideoPlayer(SPLASH, (p) => {
    p.muted = true;
    p.loop = false;
    p.play();
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });

  useEffect(() => {
    const sub = player.addListener('playToEnd', onEnd);
    return () => sub.remove();
  }, [player, onEnd]);

  useEffect(() => {
    if (status === 'error') onError();
  }, [status, onError]);

  useEffect(() => {
    // expo-video players are native objects controlled through setters.
    // eslint-disable-next-line react-hooks/immutability
    player.muted = muted;
  }, [player, muted]);

  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} />;
}
