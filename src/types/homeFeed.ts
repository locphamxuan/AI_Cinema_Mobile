import type { RecommendationDto } from '../services/recommendationService';

/** One "Đang xem dở" row of GET /home-feed: the latest unfinished episode of a film. */
export interface ContinueWatchingDto {
  movieId: string;
  title: string;
  ageRating?: string | null;
  posterUrl?: string | null;
  episodeId: string;
  episodeNumber: number;
  positionSeconds: number;
  durationSeconds?: number | null;
}

/** GET /home-feed (Member). */
export interface MemberHomeFeedDto {
  recommendedForYou: RecommendationDto[];
  trendingMovies: RecommendationDto[];
  continueWatching: ContinueWatchingDto[];
}

/** GET /home-feed/guest?watched=… (Guest). */
export interface GuestHomeFeedDto {
  trendingMovies: RecommendationDto[];
  similarMovies: RecommendationDto[];
}

/** GET /genres row, and GET/PUT /users/me/genres rows. */
export interface GenreDto {
  id: string;
  name: string;
  description?: string | null;
}
