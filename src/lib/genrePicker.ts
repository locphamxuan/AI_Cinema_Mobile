import { MAX_GENRES } from '../services/homeFeedService';

/** Adds or removes a genre; past the maximum the pick is ignored. */
export function toggleGenre(picked: string[], genreId: string, max = MAX_GENRES): string[] {
  if (picked.includes(genreId)) return picked.filter((id) => id !== genreId);
  return picked.length >= max ? picked : [...picked, genreId];
}

/** Members already known to have answered the picker in this run of the app, so it is not asked again. */
const answered = new Set<string>();

export const genreOnboarding = {
  isAnswered: (userId: string) => answered.has(userId),
  markAnswered: (userId: string) => void answered.add(userId),
  /** Tests only. */
  reset: () => answered.clear(),
};
