import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View, Text, TextInput, ScrollView, TouchableOpacity, type NativeScrollEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PosterGrid } from '../src/components/home/PosterGrid';
import { LoadError } from '../src/components/common/LoadError';
import { useTheme } from '../src/theme';
import { useCatalogStore } from '../src/store';
import { movieService } from '../src/services/movieService';
import { STORAGE_KEYS, storage } from '../src/lib/storage';
import { addRecentSearch, suggestionPage } from '../src/lib/homeFeed';
import type { Movie } from '../src/types/movie';
import { styles } from '../src/styles/screens/search.styles';

const DEBOUNCE_MS = 350;
const SUGGESTION_SIZE = 6;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const movies = useCatalogStore((s) => s.movies);

  const [query, setQuery] = useState('');
  // The last answer and the term it answers: the old one stays up while a new term loads.
  const [found, setFound] = useState<{ term: string; movies: Movie[]; page: number; totalPages: number; error?: string } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  // Bumped by "Thử lại" to send the same term again.
  const [attempt, setAttempt] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [page, setPage] = useState(0);

  const term = query.trim();
  const results = term ? found?.movies ?? null : null;
  const searching = term !== '' && found?.term !== term;
  const suggestions = useMemo(() => suggestionPage(movies, page, SUGGESTION_SIZE), [movies, page]);

  useEffect(() => {
    // A damaged saved value (not a list of words) is dropped rather than breaking the screen.
    void storage
      .get<unknown>(STORAGE_KEYS.RECENT_SEARCHES, [])
      .then((saved) => setRecent(Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string') : []));
  }, []);

  // Search on the server without touching the store, so the home lists stay as they were.
  useEffect(() => {
    if (!term) return;
    let active = true;
    const timer = setTimeout(() => {
      void movieService.searchMovies(term).then((res) => {
        if (!active) return;
        if (res.success && res.data) setFound({ term, movies: res.data.movies, page: 1, totalPages: res.data.totalPages });
        else setFound({ term, movies: [], page: 1, totalPages: 1, error: res.message || 'Chưa tìm được. Kiểm tra mạng rồi thử lại.' });
      });
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term, attempt]);

  // The next page of the same term, added under the results when the member scrolls near the end.
  const loadMore = () => {
    if (!found || found.term !== term || found.error || loadingMore || found.page >= found.totalPages) return;
    const { term: asked, page: current } = found;
    setLoadingMore(true);
    void movieService.searchMovies(asked, current + 1).then((res) => {
      setLoadingMore(false);
      if (!res.success || !res.data) return;
      const more = res.data;
      setFound((prev) =>
        prev && prev.term === asked
          ? { ...prev, movies: [...prev.movies, ...more.movies], page: current + 1, totalPages: more.totalPages }
          : prev,
      );
    });
  };

  const nearEnd = ({ layoutMeasurement, contentOffset, contentSize }: NativeScrollEvent) =>
    layoutMeasurement.height + contentOffset.y >= contentSize.height - 300;

  const changeQuery = (value: string) => {
    setQuery(value);
    // A cleared box starts over: the next term shows the spinner, not the old results.
    if (!value.trim()) setFound(null);
  };

  const remember = useCallback(
    (value: string) => {
      const next = addRecentSearch(recent, value);
      setRecent(next);
      void storage.set(STORAGE_KEYS.RECENT_SEARCHES, next);
    },
    [recent],
  );

  const clearRecent = () => {
    setRecent([]);
    void storage.remove(STORAGE_KEYS.RECENT_SEARCHES);
  };

  const openMovie = (movie: Movie) => {
    remember(term || movie.title);
    router.push({ pathname: '/movie/[id]', params: { id: movie.id } });
  };

  const fieldBg = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(29,18,22,0.06)';

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.bar}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10} accessibilityLabel="Quay lại">
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </TouchableOpacity>
        <View style={[styles.input, { backgroundColor: fieldBg }]}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={changeQuery}
            onSubmitEditing={() => term && remember(term)}
            autoFocus
            returnKeyType="search"
            placeholder="Tên phim"
            placeholderTextColor={colors.textMuted}
            style={[styles.inputText, { color: colors.text }]}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => changeQuery('')} hitSlop={10} accessibilityLabel="Xóa ô tìm">
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        testID="search-results"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        scrollEventThrottle={200}
        onScroll={(e) => nearEnd(e.nativeEvent) && loadMore()}
      >
        {term ? (
          searching && results === null ? (
            <Text style={[styles.note, { color: colors.textMuted }]}>Đang tìm…</Text>
          ) : found?.term === term && found.error ? (
            <LoadError message={found.error} onRetry={() => setAttempt((n) => n + 1)} />
          ) : results && results.length > 0 ? (
            <>
              <PosterGrid movies={results} onMoviePress={openMovie} />
              {loadingMore ? <ActivityIndicator color={colors.ruby} accessibilityLabel="Đang tải thêm phim" /> : null}
            </>
          ) : (
            <Text style={[styles.note, { color: colors.textMuted }]}>
              Không có phim nào tên giống "{term}". Thử gõ ngắn hơn, chỉ một vài chữ trong tên.
            </Text>
          )
        ) : (
          <>
            {recent.length > 0 && (
              <View style={styles.block}>
                <View style={styles.blockHead}>
                  <Text style={[styles.blockTitle, { color: colors.text }]}>Đã tìm gần đây</Text>
                  <TouchableOpacity onPress={clearRecent} hitSlop={8} accessibilityLabel="Xóa lịch sử tìm kiếm">
                    <Text style={[styles.clear, { color: colors.textMuted }]}>Xóa</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.chips}>
                  {recent.map((item) => (
                    <TouchableOpacity key={item} onPress={() => changeQuery(item)} style={[styles.chip, { backgroundColor: fieldBg }]}>
                      <Text style={[styles.chipText, { color: colors.text }]}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {suggestions.length > 0 && (
              <View style={styles.block}>
                <View style={styles.blockHead}>
                  <Text style={[styles.blockTitle, { color: colors.text }]}>Có thể bạn thích</Text>
                  {movies.length > SUGGESTION_SIZE && (
                    <TouchableOpacity onPress={() => setPage((p) => p + 1)} hitSlop={8} accessibilityLabel="Gợi ý phim khác">
                      <Text style={[styles.clear, { color: colors.textMuted }]}>Đổi phim khác</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={styles.gridWrap}>
                  <PosterGrid movies={suggestions} onMoviePress={openMovie} />
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
