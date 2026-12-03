export interface AIComplianceInfo {
  aiModel: string;
  generatedDate: string;
  complianceArticle: string;
  reviewStatus: 'approved' | 'pending' | 'flagged';
  moderationScore: number;
  contentRating: string;
  disclaimer: string;
}

export type EpisodeAvailability = 'AVAILABLE' | 'UNDER_REVISION';
export type MovieProjectType = 'FEATURE_FILM' | 'EPISODIC_SERIES' | 'MULTI_SEASON';

/** A subtitle track of the released version; its WebVTT is read from GET /subtitles/:id. */
export interface SubtitleTrack {
  id: string;
  /** ISO code: vi, en… */
  language: string;
  label: string;
  isDefault: boolean;
}

export interface Episode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  /** Number within its season (BE `numberInSeason`); `episodeNumber` runs across the whole film. */
  numberInSeason?: number;
  title: string;
  duration: string;
  hlsUrl: string;
  thumbnailUrl: string;
  /** Coin price of the episode (BE `coinPrice`). */
  price: number;
  /** Free once signed in (BE `isFreeForMember`). */
  isFreeForMember: boolean;
  /** UNDER_REVISION = taken down for fixing; shows `notice` and cannot be played (BR-56). */
  availability: EpisodeAvailability;
  notice: string | null;
  /** AI content label text that must be shown with the episode (BR-10). */
  aiLabel: string | null;
  subtitles: SubtitleTrack[];
  /** Opened in this session (bought, plan, free); bought episodes from earlier come from `ownedEpisodeIds`. */
  isUnlocked: boolean;
  synopsis: string;
  /** When the episode went out (ISO), from its latest publication; null if the BE does not say. */
  publishedAt: string | null;
}

export interface Movie {
  id: string;
  projectType: MovieProjectType | null;
  title: string;
  genre: string[];
  posterUrl: string;
  description: string;
  year: number;
  episodes: Episode[];
  aiCompliance: AIComplianceInfo;
  totalEpisodes: number;
  matchScore?: number;
  quality?: string;
  audioQuality?: string;
  ageRating?: string;
  badge?: string;
  /** Plays of all its episodes; only the ranking carries it. */
  viewCount?: number;
  /** Why the AI suggests it (BR-68), e.g. "Hợp gu Hành động bạn hay xem hết"; only recommendations carry it. */
  recommendReason?: string;
}
