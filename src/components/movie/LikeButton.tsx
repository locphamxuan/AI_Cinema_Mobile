import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { engagementService, type MovieEngagement } from '../../services/engagementService';
import { readMark, useMovieMarksStore, useSessionStore, useUiStore } from '../../store';
import { useTheme } from '../../theme';
import { styles } from '../../styles/components/movie/LikeButton.styles';

/** Formats 1234 as "1,2K" the way viewers read counts. */
export function compactCount(n: number): string {
  if (n < 1000) return String(n);
  const k = n / (n < 1_000_000 ? 1000 : 1_000_000);
  return `${k.toFixed(k < 10 ? 1 : 0).replace('.', ',').replace(/,0$/, '')}${n < 1_000_000 ? 'K' : 'M'}`;
}

/** Hearts and plays of a movie from the BE, shared by every screen that shows it. */
export function useMovieEngagement(movieId: string | undefined) {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const data = useMovieMarksStore((s) => (movieId ? (s.engagement[movieId] ?? null) : null));
  const setEngagement = useMovieMarksStore((s) => s.setEngagement);
  const setData = React.useCallback(
    (value: MovieEngagement) => movieId && setEngagement(movieId, value),
    [movieId, setEngagement],
  );

  React.useEffect(() => {
    if (!movieId) return;
    void readMark(movieId, () => engagementService.summary(movieId), (res) => res.success && setEngagement(movieId, res.data));
  }, [movieId, isAuthenticated, setEngagement]);

  return [data, setData] as const;
}

/** Heart with its count beside it. */
export function LikeButton({ movieId }: { movieId: string }) {
  const { colors } = useTheme();
  const { isAuthenticated } = useSessionStore();
  const { openAuthModal } = useUiStore();
  const [data, setData] = useMovieEngagement(movieId);
  const [busy, setBusy] = React.useState(false);
  const liked = Boolean(data?.likedByMe);

  const toggle = async () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setBusy(true);
    const res = liked ? await engagementService.unlike(movieId) : await engagementService.like(movieId);
    if (res.success) {
      useMovieMarksStore.getState().markChanged(movieId);
      setData(res.data);
    }
    setBusy(false);
  };

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: colors.cardAlt }]}
      onPress={toggle}
      disabled={busy}
      accessibilityLabel={liked ? 'Bỏ tim' : 'Thả tim'}
      accessibilityState={{ selected: liked }}
    >
      <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? colors.hot : colors.text} />
      <Text style={[styles.count, { color: colors.textSecondary }]} testID="like-count">
        {compactCount(data?.likeCount ?? 0)}
      </Text>
    </TouchableOpacity>
  );
}
