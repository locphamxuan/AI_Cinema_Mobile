import type { MovieProjectType } from '../types/movie';

interface LabelledEpisode {
  seasonNumber: number;
  episodeNumber: number;
  /** Number within the season (BE `numberInSeason`); the film-wide number when the BE does not say. */
  numberInSeason?: number;
}

/** "Tập N", counted within the season: episode numbers run across the whole film in the BE. */
export function episodeNumberLabel(episode: LabelledEpisode): string {
  return `Tập ${episode.numberInSeason ?? episode.episodeNumber}`;
}

/**
 * The name of an episode from the film format chosen when the project was created: a feature film is the whole film,
 * an episode of a multi-season film is "Tập N" of its season ("Mùa S · Tập N" when `withSeason`, where no season
 * heading sits above it), any other episode is "Tập N".
 */
export function episodeLabel(
  episode: LabelledEpisode,
  projectType: MovieProjectType | null | undefined,
  withSeason = false,
): string {
  if (projectType === 'FEATURE_FILM') return 'Phim trọn bộ';
  const number = episodeNumberLabel(episode);
  return projectType === 'MULTI_SEASON' && withSeason ? `Mùa ${episode.seasonNumber} · ${number}` : number;
}

/** Whether the title says more than the label, so it is worth showing next to it. */
export function namedTitle(episode: LabelledEpisode & { title?: string | null }): boolean {
  return !!episode.title && episode.title !== episodeNumberLabel(episode) && episode.title !== `Tập ${episode.episodeNumber}`;
}
