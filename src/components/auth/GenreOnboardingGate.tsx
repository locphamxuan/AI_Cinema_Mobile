import { useEffect } from 'react';
import { useRouter, type Href } from 'expo-router';
import { useSessionStore } from '../../store';
import { genreService } from '../../services/homeFeedService';
import { genreOnboarding } from '../../lib/genrePicker';

const GENRE_PICKER_ROUTE = '/genres' as Href;

/**
 * Sends a member who has declared no genre to the picker: right after signing up (a new account has none) and after
 * a sign-in or app start whose account still has none. Asked once per member per run of the app; a signed-out viewer never sees
 * it. A failed read leaves the member on Home: they are asked again next time.
 */
export function GenreOnboardingGate() {
  const router = useRouter();
  const userId = useSessionStore((s) => (s.isAuthenticated ? s.user?.id : undefined));

  useEffect(() => {
    if (!userId || genreOnboarding.isAnswered(userId)) return;
    let alive = true;
    void genreService.mine().then((res) => {
      if (!alive || !res.success || useSessionStore.getState().user?.id !== userId) return;
      if (res.data.length > 0) {
        genreOnboarding.markAnswered(userId);
        return;
      }
      router.push(GENRE_PICKER_ROUTE);
    });
    return () => {
      alive = false;
    };
  }, [userId, router]);

  return null;
}
