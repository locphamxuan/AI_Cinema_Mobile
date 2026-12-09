import type { MovieProjectType } from './movie';
/**
 * Main Flow 3 - Playback & Viewing Experience. Mirrors the BE responses of
 * src/modules/playback one-to-one; field names are the BE ones.
 */

/** How the playback access was granted (MF-2 handoff access_type). */
export type PlaybackAccessType = 'FREE_STARTER' | 'SUBSCRIPTION' | 'COIN_UNLOCK' | 'ADMIN_GRANT';

/** POST /playback/sessions */
export interface StreamingSession {
  sessionId: string;
  episodeId: string;
  movieId: string;
  accessType: PlaybackAccessType;
  planCode?: string | null;
  status: string;
  /** Signed token playlist filtered by the plan ceiling, or the origin URL when signing is off. */
  stream: { masterUrl: string; qualities: string[]; durationSeconds: number | null };
  /** BR-10: the label drawn over the video; `legalBasis` cites Điều 44 Luật 134/2025/QH15 and Điều 18 NĐ 142/2026/NĐ-CP. */
  aiLabel: { type: string; text: string; displayLocation: string | null; legalBasis?: string } | null;
  /** Saved position for the resume-or-restart question; absent when none. */
  resumePositionSeconds?: number;
  reused?: boolean;
}

/** One row of GET /playback/history (members only), newest first. */
export interface WatchHistoryEntry {
  episodeId: string;
  episodeTitle: string;
  episodeNumber: number;
  /** Season of the episode and its number within it (BE `seasonNumber`/`numberInSeason`). */
  seasonNumber?: number;
  numberInSeason?: number;
  /** Film format chosen when the project was created; null when the film has no project. */
  projectType?: MovieProjectType | null;
  thumbnailUrl: string | null;
  /** Taken down for good: kept in the history (labelled by `notice`), left out of "Đang xem dở". */
  removed?: boolean;
  /** Movie poster; clients fall back to it when the episode has no thumbnail. */
  posterUrl?: string | null;
  movieId: string;
  movieTitle: string;
  positionSeconds: number;
  durationSeconds: number | null;
  completed: boolean;
  lastWatchedAt: string | null;
  /** False once the episode was taken down or is under revision: the row stays but must not be opened. */
  available: boolean;
  notice: string | null;
}

/** Heartbeat, stop and complete answer the session state. */
export interface SessionState {
  sessionId: string;
  status: string;
  positionSeconds: number;
  completed: boolean;
}
