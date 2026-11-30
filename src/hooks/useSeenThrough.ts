import { useCallback, useEffect, useRef } from 'react';
import type { VideoPlayer } from 'expo-video';

/**
 * Calls `onReached` once per stream when the episode is seen through: `ratio` of its length or its very end. The
 * player is rebuilt for each stream, so a new episode starts counting again.
 */
export function useSeenThrough(
  player: VideoPlayer,
  currentTime: number,
  duration: number,
  ratio: number,
  onReached: (() => void) | undefined,
) {
  const reached = useRef(false);
  const callback = useRef(onReached);
  useEffect(() => {
    callback.current = onReached;
  }, [onReached]);
  const reach = useCallback(() => {
    if (reached.current) return;
    reached.current = true;
    callback.current?.();
  }, []);
  useEffect(() => {
    reached.current = false;
    const end = player.addListener('playToEnd', reach);
    return () => end.remove();
  }, [player, reach]);
  useEffect(() => {
    if (duration > 0 && currentTime / duration >= ratio) reach();
  }, [currentTime, duration, ratio, reach]);
}
