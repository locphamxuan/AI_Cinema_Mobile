import type { VideoPlayer } from 'expo-video';

/**
 * expo-video is driven by setting properties on its player. Components and hooks call these instead of assigning
 * them inline, so the React Compiler rules see a call, not a write to a value a hook returned.
 */
export function seekPlayer(player: VideoPlayer, seconds: number): void {
  player.currentTime = seconds;
}

export function setPlayerRate(player: VideoPlayer, rate: number): void {
  player.playbackRate = rate;
}

/** Turns off a subtitle track embedded in the stream: the app draws its own subtitles. */
export function hideEmbeddedSubtitles(player: VideoPlayer): void {
  if (player.subtitleTrack) player.subtitleTrack = null;
}
