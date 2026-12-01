import type { Episode, MovieProjectType } from '../types/movie';

export type MovieFormatLabel = 'Phim trọn bộ' | 'Phim nhiều tập' | 'Phim nhiều mùa';

const MOVIE_FORMAT_LABEL: Record<MovieProjectType, MovieFormatLabel> = {
  FEATURE_FILM: 'Phim trọn bộ',
  EPISODIC_SERIES: 'Phim nhiều tập',
  MULTI_SEASON: 'Phim nhiều mùa',
};

export interface SeasonGroup<T> {
  seasonNumber: number;
  episodes: T[];
}

export function groupEpisodesBySeason<T extends Pick<Episode, 'seasonNumber'>>(episodes: readonly T[]): SeasonGroup<T>[] {
  const grouped = new Map<number, T[]>();
  for (const episode of episodes) {
    const seasonEpisodes = grouped.get(episode.seasonNumber) ?? [];
    seasonEpisodes.push(episode);
    grouped.set(episode.seasonNumber, seasonEpisodes);
  }

  return Array.from(grouped, ([seasonNumber, seasonEpisodes]) => ({ seasonNumber, episodes: seasonEpisodes }))
    .sort((a, b) => a.seasonNumber - b.seasonNumber);
}

export function movieFormatLabel(projectType: MovieProjectType | null): MovieFormatLabel | null {
  return projectType ? MOVIE_FORMAT_LABEL[projectType] : null;
}
