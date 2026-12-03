import type { Episode } from '../types/movie';
import type { WatchHistoryEntry } from '../types/playback';
import { placedEpisodeLabel, type PlacedEpisode } from './episodeLabel';
import { clock } from './vtt';

/**
 * "Đang xem dở": the member's last opened episode of each film, newest first (the BE sends one row per episode). An
 * episode removed from the platform shows nowhere (owner, 03/12/2026).
 */
export function latestPerMovie(history: WatchHistoryEntry[]): WatchHistoryEntry[] {
  const seen = new Set<string>();
  return history.filter((row) => {
    if (row.removed) return false;
    if (seen.has(row.movieId)) return false;
    seen.add(row.movieId);
    return true;
  });
}

/**
 * Where "Xem tiếp" picks up in a film: the newest episode the member opened, or the one after it
 * once that one is finished. Undefined when the member has no usable progress in the film.
 */
export function resumeEpisode(history: WatchHistoryEntry[], movieId: string, episodes: Episode[]): Episode | undefined {
  const last = history.find((row) => row.movieId === movieId && row.available);
  if (!last) return undefined;
  const index = episodes.findIndex((ep) => ep.id === last.episodeId);
  if (index < 0) return undefined;
  return last.completed && episodes[index + 1] ? episodes[index + 1] : episodes[index];
}

/**
 * Where the member stopped in an episode: "Tập 3 · 12:34 / 45:00" and how far along (0–1) for the bar.
 * A finished episode reads "Đã xem hết"; an unknown length shows the position only.
 */
export function watchProgress(
  row: PlacedEpisode & Pick<WatchHistoryEntry, 'positionSeconds' | 'durationSeconds' | 'completed'>,
): {
  label: string;
  ratio: number;
} {
  const episode = placedEpisodeLabel(row);
  if (row.completed) return { label: `${episode} · Đã xem hết`, ratio: 1 };
  const duration = row.durationSeconds && row.durationSeconds > 0 ? row.durationSeconds : null;
  const at = clock(row.positionSeconds);
  return duration
    ? { label: `${episode} · ${at} / ${clock(duration)}`, ratio: Math.min(1, Math.max(0, row.positionSeconds / duration)) }
    : { label: `${episode} · đang ở ${at}`, ratio: 0 };
}

/**
 * The episode's own title when it says more than its number ("Mùa 2 · Tập 1 · Khởi đầu"), otherwise just the number.
 * A title that only repeats a number ("Tập 5", the film-wide one, or "Tập 1", the one within the season) says nothing.
 */
export function episodeCaption(row: PlacedEpisode & Pick<WatchHistoryEntry, 'episodeTitle'>): string {
  const number = placedEpisodeLabel(row);
  const title = (row.episodeTitle?.trim() ?? '').toLocaleLowerCase('vi');
  const bare = [number, `Tập ${row.episodeNumber}`, `Tập ${row.numberInSeason ?? row.episodeNumber}`].map((s) =>
    s.toLocaleLowerCase('vi'),
  );
  return !title || bare.includes(title) ? number : `${number} · ${row.episodeTitle.trim()}`;
}

/**
 * The second line of a "Lịch sử xem" card: the episode once, then where the member stopped
 * ("Tập 1 · 1:34 / 2:31"), or why the episode cannot be opened now.
 */
export function historyMeta(row: WatchHistoryEntry): string {
  if (!row.available) return row.notice || 'Tập này tạm không xem được';
  const { label } = watchProgress(row);
  // `watchProgress` already starts with the episode; the caption replaces it so the episode is named once.
  return `${episodeCaption(row)}${label.slice(placedEpisodeLabel(row).length)}`;
}
