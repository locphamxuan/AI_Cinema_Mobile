import { adaptRecommendation, type RecommendationDto } from '../services/recommendationService';
import type { ContinueWatchingDto, GuestHomeFeedDto, MemberHomeFeedDto } from '../types/homeFeed';
import type { Movie } from '../types/movie';

export type HomeSectionKey = 'continue' | 'forYou' | 'trending' | 'similar';

export interface HomeSection {
  key: HomeSectionKey;
  title: string;
  movies: Movie[];
}

/** What Home shows: the Member feed or the Guest one, as the BE answered it. */
export type HomeFeed = ({ kind: 'member' } & MemberHomeFeedDto) | ({ kind: 'guest' } & GuestHomeFeedDto);

export const SECTION_TITLES: Record<HomeSectionKey, string> = {
  continue: 'Đang xem dở',
  forYou: 'Đề xuất dành riêng cho bạn',
  trending: 'Đang trending',
  similar: 'Phim tương tự',
};

/** "Tập 3 · còn 12 phút", or only the episode when the length is unknown. */
export function continueCaption(item: ContinueWatchingDto): string {
  const episode = `Tập ${item.episodeNumber}`;
  const left = item.durationSeconds ? Math.max(0, item.durationSeconds - item.positionSeconds) : 0;
  if (!left) return episode;
  return `${episode} · còn ${Math.max(1, Math.round(left / 60))} phút`;
}

/** A "Đang xem dở" row drawn with the same cards as a recommendation; the caption says where the member stopped. */
export function adaptContinueWatching(item: ContinueWatchingDto): Movie {
  const movie = adaptRecommendation({
    movieId: item.movieId,
    title: item.title,
    ageRating: item.ageRating,
    posterUrl: item.posterUrl,
    score: 0,
    source: 'after',
    reason: null,
  });
  return { ...movie, recommendReason: continueCaption(item) };
}

const picks = (rows: RecommendationDto[]) => rows.map(adaptRecommendation);

/**
 * The sections of Home in their order (owner's rules, 2026-11-30), each only when it has a film:
 * Member — "Đang xem dở" (once they watched something), "Đề xuất dành riêng cho bạn", "Đang trending";
 * Guest — "Đang trending", then "Phim tương tự" once the BE says they watched enough.
 */
export function homeSections(feed: HomeFeed | null): HomeSection[] {
  if (!feed) return [];
  const sections: HomeSection[] =
    feed.kind === 'member'
      ? [
          { key: 'continue', title: SECTION_TITLES.continue, movies: feed.continueWatching.map(adaptContinueWatching) },
          { key: 'forYou', title: SECTION_TITLES.forYou, movies: picks(feed.recommendedForYou) },
          { key: 'trending', title: SECTION_TITLES.trending, movies: picks(feed.trendingMovies) },
        ]
      : [
          { key: 'trending', title: SECTION_TITLES.trending, movies: picks(feed.trendingMovies) },
          { key: 'similar', title: SECTION_TITLES.similar, movies: picks(feed.similarMovies) },
        ];
  return sections.filter((section) => section.movies.length > 0);
}

/** The episode a "Đang xem dở" card reopens. */
export function continueEpisodeOf(feed: HomeFeed | null, movieId: string): string | undefined {
  if (!feed || feed.kind !== 'member') return undefined;
  return feed.continueWatching.find((item) => item.movieId === movieId)?.episodeId;
}
