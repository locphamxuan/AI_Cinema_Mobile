import { useEffect } from 'react';
import type { VideoPlayer } from 'expo-video';
import { hideEmbeddedSubtitles } from '../lib/playerControl';

/**
 * A film muxed with subtitle tracks (`mov_text`) makes the native player draw its own line, which the app's
 * subtitle setting cannot turn off. The app's own tracks are the only subtitles: the embedded ones stay switched
 * off, including a track the player selects later (source loaded, quality changed), so "Tắt" really turns them off.
 */
export function useAppSubtitlesOnly(player: VideoPlayer) {
  useEffect(() => {
    const hideEmbedded = () => hideEmbeddedSubtitles(player);
    hideEmbedded();
    const subs = [
      player.addListener('sourceLoad', hideEmbedded),
      player.addListener('availableSubtitleTracksChange', hideEmbedded),
      player.addListener('subtitleTrackChange', hideEmbedded),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, [player]);
}
