import type { SubtitleTrack } from '../types/movie';

/** The subtitle track that plays: none when the member turned subtitles off, else the one chosen, the default, or the first. */
export function trackFor(subtitlesOn: boolean, tracks: SubtitleTrack[], chosen: string | null): string | null {
  if (!subtitlesOn || tracks.length === 0) return null;
  return tracks.find((t) => t.id === chosen)?.id ?? tracks.find((t) => t.isDefault)?.id ?? tracks[0].id;
}
