import type { MovieProjectType } from '../types/movie';

interface LabelledEpisode {
  seasonNumber: number;
  episodeNumber: number;
  /** Number within the season (BE `numberInSeason`); the film-wide number when the BE does not say. */
  numberInSeason?: number;
}

/** "Tập N", counted within the season: episode numbers run across the whole film in the BE. */
function episodeNumberLabel(episode: LabelledEpisode): string {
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

/**
 * The play button of a film page: "Xem tiếp mùa 3 tập 3" in a film of several seasons (the number within the season,
 * never the film-wide one), "Xem tiếp tập 3" otherwise, and "Xem" instead of "Xem tiếp" for a first play.
 */
export function playButtonLabel(
  episode: LabelledEpisode,
  projectType: MovieProjectType | null | undefined,
  seasonCount: number,
  resume: boolean,
): string {
  const verb = resume ? 'Xem tiếp' : 'Xem';
  if (projectType === 'FEATURE_FILM') return resume ? 'Xem tiếp phim' : 'Xem phim';
  const number = episode.numberInSeason ?? episode.episodeNumber;
  return projectType === 'MULTI_SEASON' || seasonCount > 1
    ? `${verb} mùa ${episode.seasonNumber} tập ${number}`
    : `${verb} tập ${number}`;
}

/** A row that may say where its episode sits (history, "Đang xem dở"); older answers carry the film-wide number only. */
export interface PlacedEpisode {
  episodeNumber: number;
  seasonNumber?: number;
  numberInSeason?: number;
  projectType?: MovieProjectType | null;
}

/** "Mùa 3 · Tập 3" for a film of several seasons, "Phim trọn bộ" for a feature film, "Tập N" otherwise. */
export function placedEpisodeLabel(row: PlacedEpisode): string {
  if (row.seasonNumber === undefined) return row.projectType === 'FEATURE_FILM' ? 'Phim trọn bộ' : `Tập ${row.episodeNumber}`;
  return episodeLabel({ seasonNumber: row.seasonNumber, episodeNumber: row.episodeNumber, numberInSeason: row.numberInSeason }, row.projectType, true);
}

/** Whether the title says more than the label, so it is worth showing next to it. */
export function namedTitle(episode: LabelledEpisode & { title?: string | null }): boolean {
  return !!episode.title && episode.title !== episodeNumberLabel(episode) && episode.title !== `Tập ${episode.episodeNumber}`;
}
