import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addWatchedMovie, MAX_GUEST_WATCHED } from '../lib/guestWatched';

interface GuestWatchState {
  /** Films a Guest watched to the end of an episode on this device, newest first (owner's rule, 2026-11-30). */
  movieIds: string[];
  remember: (movieId: string) => void;
  /** Forgotten once the viewer is a member: the BE reads the member's own history instead. */
  clear: () => void;
}

/**
 * What a Guest watched on this device: Home sends it to GET /home-feed/guest, which adds "Phim tương tự" once the
 * Guest watched as many films as the Admin set. Only film ids are kept, never anything about the viewer.
 */
export const useGuestWatchStore = create<GuestWatchState>()(
  persist(
    (set) => ({
      movieIds: [],
      remember: (movieId) => set((s) => ({ movieIds: addWatchedMovie(s.movieIds, movieId) })),
      clear: () => set({ movieIds: [] }),
    }),
    {
      name: 'ai_cinema_guest_watched',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ movieIds: state.movieIds.slice(0, MAX_GUEST_WATCHED) }),
    },
  ),
);
