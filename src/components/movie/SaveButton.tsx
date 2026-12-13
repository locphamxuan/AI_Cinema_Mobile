import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { savedMovieService } from '../../services/savedMovieService';
import { readMark, useMovieMarksStore, useSessionStore, useUiStore } from '../../store';
import { useTheme } from '../../theme';
import { styles } from '../../styles/components/movie/SaveButton.styles';

/** Bookmark that keeps the movie in "Danh sách của tôi" on the BE. */
export function SaveButton({ movieId }: { movieId: string }) {
  const { colors } = useTheme();
  const { isAuthenticated } = useSessionStore();
  const { openAuthModal } = useUiStore();
  // Shared by every screen showing this movie; reads as not saved until the BE answers for it.
  const saved = useMovieMarksStore((s) => s.saved[movieId] ?? false) && isAuthenticated;
  const setSaved = useMovieMarksStore((s) => s.setSaved);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!isAuthenticated) return;
    void readMark(movieId, () => savedMovieService.isSaved(movieId), (res) => res.success && setSaved(movieId, res.data.saved));
  }, [movieId, isAuthenticated, setSaved]);

  const toggle = async () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setBusy(true);
    const res = saved ? await savedMovieService.unsave(movieId) : await savedMovieService.save(movieId);
    if (res.success) {
      useMovieMarksStore.getState().markChanged(movieId);
      setSaved(movieId, res.data.saved);
    }
    setBusy(false);
  };

  return (
    <TouchableOpacity
      style={[styles.btn, { backgroundColor: colors.cardAlt }]}
      onPress={toggle}
      disabled={busy}
      accessibilityLabel={saved ? 'Bỏ lưu phim' : 'Lưu phim'}
      accessibilityState={{ selected: saved }}
    >
      <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saved ? colors.ruby : colors.text} />
    </TouchableOpacity>
  );
}
