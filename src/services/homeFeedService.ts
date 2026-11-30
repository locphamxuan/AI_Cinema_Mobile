import { API_ROUTES } from '../constants/apiRoutes';
import type { ApiResponse } from '../types/api';
import type { GenreDto, GuestHomeFeedDto, MemberHomeFeedDto } from '../types/homeFeed';
import { MAX_GUEST_WATCHED } from '../lib/guestWatched';
import { apiClient } from './apiClient';

/** The picker allows 1 to 10 genres, as the BE (DeclareGenresRequestDto). */
export const MIN_GENRES = 1;
export const MAX_GENRES = 10;

const list = <T>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

/**
 * Home of the app from the BE (owner's rules, 2026-11-30): a Member gets "Đề xuất dành riêng cho bạn", "Đang trending"
 * and "Đang xem dở"; a Guest "Đang trending" and, once they watched the number of films the Admin set, "Phim tương tự".
 */
export const homeFeedService = {
  async member(): Promise<ApiResponse<MemberHomeFeedDto>> {
    const res = await apiClient.get<Partial<MemberHomeFeedDto>>(API_ROUTES.HOME_FEED.MEMBER);
    const body = res.success ? res.data : null;
    return {
      ...res,
      data: {
        recommendedForYou: list(body?.recommendedForYou),
        trendingMovies: list(body?.trendingMovies),
        continueWatching: list(body?.continueWatching),
      },
    };
  },

  /** `watched`: the films watched on this device, newest first. */
  async guest(watched: string[]): Promise<ApiResponse<GuestHomeFeedDto>> {
    const ids = watched.slice(0, MAX_GUEST_WATCHED);
    const res = await apiClient.get<Partial<GuestHomeFeedDto>>(API_ROUTES.HOME_FEED.GUEST, {
      params: ids.length ? { watched: ids.join(',') } : undefined,
    });
    const body = res.success ? res.data : null;
    return { ...res, data: { trendingMovies: list(body?.trendingMovies), similarMovies: list(body?.similarMovies) } };
  },
};

/** The genres a member likes: picked once after signing up, then blended with what they watch (BE side). */
export const genreService = {
  /** Every genre of the catalog, the picker's options. */
  async all(): Promise<ApiResponse<GenreDto[]>> {
    const res = await apiClient.get<GenreDto[]>(API_ROUTES.GENRES.LIST, { params: { limit: 100 } });
    return { ...res, data: res.success ? list(res.data) : [] };
  },

  /** The genres the member declared; an empty list means the picker has not been answered yet. */
  async mine(): Promise<ApiResponse<GenreDto[]>> {
    const res = await apiClient.get<GenreDto[]>(API_ROUTES.GENRES.MINE);
    return { ...res, data: res.success ? list(res.data) : [] };
  },

  /** Replaces the declared genres (1 to 10 ids). */
  async declare(genreIds: string[]): Promise<ApiResponse<GenreDto[]>> {
    const res = await apiClient.put<GenreDto[]>(API_ROUTES.GENRES.MINE, { genreIds });
    return { ...res, data: res.success ? list(res.data) : [] };
  },
};
