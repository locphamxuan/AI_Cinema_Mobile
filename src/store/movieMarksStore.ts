import { create } from 'zustand';
import type { MovieEngagement } from '../services/engagementService';
import { useSessionStore } from './sessionStore';

interface MovieMarksState {
  /** Hearts and plays by movie id. */
  engagement: Record<string, MovieEngagement>;
  /** Whether the member saved the movie, by movie id. */
  saved: Record<string, boolean>;
  /** How many times the member changed a movie's marks here; a read started before a change is out of date. */
  changes: Record<string, number>;
  setEngagement: (movieId: string, value: MovieEngagement) => void;
  setSaved: (movieId: string, value: boolean) => void;
  markChanged: (movieId: string) => void;
}

/**
 * The hearts and bookmarks every screen shares: the movie page stays mounted under the watch page, so a heart given
 * on one must show on the other at once, without reading it again.
 */
export const useMovieMarksStore = create<MovieMarksState>((set) => ({
  engagement: {},
  saved: {},
  changes: {},
  setEngagement: (movieId, value) => set((s) => ({ engagement: { ...s.engagement, [movieId]: value } })),
  setSaved: (movieId, value) => set((s) => ({ saved: { ...s.saved, [movieId]: value } })),
  markChanged: (movieId) => set((s) => ({ changes: { ...s.changes, [movieId]: (s.changes[movieId] ?? 0) + 1 } })),
}));

/** Reads a movie's marks, keeping the answer only when the same account still reads it and changed nothing meanwhile. */
export async function readMark<T>(movieId: string, read: () => Promise<T>, keep: (answer: T) => void) {
  const now = () => `${useSessionStore.getState().user?.id ?? ''}:${useMovieMarksStore.getState().changes[movieId] ?? 0}`;
  const before = now();
  const answer = await read();
  if (now() === before) keep(answer);
}

// Marks belong to the account: another one (or none) starts from what the BE says.
useSessionStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) useMovieMarksStore.setState({ engagement: {}, saved: {}, changes: {} });
});
