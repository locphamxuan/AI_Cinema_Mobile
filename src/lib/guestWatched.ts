/** The most films a Guest's device remembers; the BE reads no more than this. */
export const MAX_GUEST_WATCHED = 20;

/** Share of an episode a Guest must reach for its film to count as watched (or the episode's end). */
export const GUEST_WATCHED_RATIO = 0.9;

/** Puts the film first, drops an earlier copy and keeps the newest `MAX_GUEST_WATCHED`. */
export function addWatchedMovie(list: string[], movieId: string): string[] {
  const id = movieId.trim();
  if (!id) return list;
  if (list[0] === id) return list;
  return [id, ...list.filter((item) => item !== id)].slice(0, MAX_GUEST_WATCHED);
}
