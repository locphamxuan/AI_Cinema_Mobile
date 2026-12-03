import type { RecommendationDto } from '../services/recommendationService';
import type { MovieProjectType } from './movie';

/** One "Đang xem dở" row of GET /home-feed: the latest unfinished episode of a film. */
export interface ContinueWatchingDto {
  movieId: string;
  title: string;
  ageRating?: string | null;
  posterUrl?: string | null;
  episodeId: string;
  episodeNumber: number;
  /** Season of the episode and its number within it (BE `seasonNumber`/`numberInSeason`). */
  seasonNumber?: number;
  numberInSeason?: number;
  /** Film format chosen when the project was created; null when the film has no project. */
  projectType?: MovieProjectType | null;
  positionSeconds: number;
  durationSeconds?: number | null;
}

/** GET /home-feed. */
export interface MemberHomeFeedDto {
  recommendedForYou: RecommendationDto[];
  trendingMovies: RecommendationDto[];
  continueWatching: ContinueWatchingDto[];
}

/** GET /genres row, and GET/PUT /users/me/genres rows. */
export interface GenreDto {
  id: string;
  name: string;
  description?: string | null;
}
