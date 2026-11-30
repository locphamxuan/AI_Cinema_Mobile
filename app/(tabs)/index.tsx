import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeTopBar } from '../../src/components/home/HomeTopBar';
import { HomeTabBar } from '../../src/components/home/HomeTabBar';
import { PosterGrid } from '../../src/components/home/PosterGrid';
import { RankingList } from '../../src/components/home/RankingList';
import { useTheme } from '../../src/theme';
import { useSessionStore, useAccountStore, useCatalogStore, loadInitialData } from '../../src/store';
import { movieService } from '../../src/services';
import { useHomeFeed } from '../../src/hooks/useHomeFeed';
import { RecommendationRail } from '../../src/components/movie/RecommendationRail';
import { continueEpisodeOf, homeSections } from '../../src/lib/homeSections';
import { LoadError } from '../../src/components/common/LoadError';
import { ALL_GENRES, collectGenres, filterByGenre, newestFirst, type HomeTabKey } from '../../src/lib/homeFeed';
import { Movie } from '../../src/types/movie';
import { styles } from '../../src/styles/screens/tabs/index.styles';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { isAuthenticated, user } = useSessionStore();
  const { loadDailyReward } = useAccountStore();
  const { movies } = useCatalogStore();
  const home = useHomeFeed(isAuthenticated, user?.id);

  const [tab, setTab] = useState<HomeTabKey>('recommend');
  const [genre, setGenre] = useState(ALL_GENRES);
  const [refreshing, setRefreshing] = useState(false);
  const [ranked, setRanked] = useState<Movie[]>([]);

  const loadRanking = () =>
    movieService.ranking().then((res) => {
      if (res.success) setRanked(res.data);
    });

  useEffect(() => {
    void loadInitialData();
  }, []);

  // Plays change all the time: the ranking is read from the BE each time the tab opens.
  useEffect(() => {
    if (tab === 'ranking') void loadRanking();
  }, [tab]);

  // The gift on the top bar shows whether a check-in or a spin is waiting.
  useEffect(() => {
    if (isAuthenticated) void loadDailyReward();
  }, [isAuthenticated, loadDailyReward]);

  const genres = useMemo(() => [ALL_GENRES, ...collectGenres(movies)], [movies]);
  const newest = useMemo(() => newestFirst(movies), [movies]);
  const byGenre = useMemo(() => filterByGenre(movies, genre), [movies, genre]);

  // Owner's Home rules (2026-11-30): the BE decides which sections a Member or a Guest gets; empty ones are not drawn.
  const sections = useMemo(() => homeSections(home.feed), [home.feed]);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadInitialData(),
      tab === 'ranking' ? loadRanking() : undefined,
      home.reload(),
    ]);
    setRefreshing(false);
  };

  const openMovie = (movie: Movie) => {
    router.push({ pathname: '/movie/[id]', params: { id: movie.id } });
  };

  // "Đang xem dở" reopens the episode the member stopped on; the watch screen still asks the BE for access.
  const resumeMovie = (movie: Movie) => {
    const episodeId = continueEpisodeOf(home.feed, movie.id);
    if (!episodeId) return openMovie(movie);
    router.push({ pathname: '/watch/[id]', params: { id: movie.id, episodeId } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Wine tint behind the search bar and tabs, fading into the page. */}
      <LinearGradient
        colors={[colors.topTint, colors.background]}
        style={[styles.tint, { height: insets.top + 220 }]}
        pointerEvents="none"
      />
      <View style={{ paddingTop: Math.max(insets.top, 10) }}>
        <HomeTopBar hint={movies[0]?.title} />
        <HomeTabBar active={tab} onChange={setTab} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.ruby} />}
      >
        {tab === 'recommend' && (
          <>
            {sections.map((section) => (
              <RecommendationRail
                key={section.key}
                title={section.title}
                movies={section.movies}
                onMoviePress={section.key === 'continue' ? resumeMovie : openMovie}
              />
            ))}
            {home.error && sections.length === 0 ? (
              <LoadError message={home.error} onRetry={() => void home.reload()} />
            ) : !home.loading && sections.length === 0 && movies.length > 0 ? (
              <View style={styles.emptyBox}>
                <Text style={[styles.empty, styles.emptyInBox, { color: colors.textMuted }]}>
                  Chưa có phim để đề xuất. Xem thử vài phim mới, các đề xuất sẽ hiện ở đây.
                </Text>
                <TouchableOpacity
                  style={[styles.emptyAction, { backgroundColor: colors.ruby }]}
                  onPress={() => setTab('new')}
                  accessibilityRole="button"
                >
                  <Text style={[styles.moreText, { color: colors.white }]}>Xem phim mới</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </>
        )}

        {tab === 'ranking' && <RankingList movies={ranked} onMoviePress={openMovie} />}

        {tab === 'new' && <PosterGrid movies={newest} onMoviePress={openMovie} />}

        {tab === 'genre' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreRow} style={styles.genreScroll}>
              {genres.map((name) => {
                const selected = name === genre;
                return (
                  <TouchableOpacity
                    key={name}
                    onPress={() => setGenre(name)}
                    style={[styles.genrePill, selected && { backgroundColor: colors.rubySoft }]}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[selected ? styles.genreOn : styles.genreOff, { color: selected ? colors.ruby : colors.textMuted }]}>
                      {name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <PosterGrid movies={byGenre} onMoviePress={openMovie} />
          </>
        )}

        {movies.length === 0 && (
          <Text style={[styles.empty, { color: colors.textMuted }]}>Chưa tải được phim. Kéo xuống để thử lại.</Text>
        )}
        {movies.length > 0 && tab === 'genre' && byGenre.length === 0 && (
          <Text style={[styles.empty, { color: colors.textMuted }]}>Thể loại này chưa có phim.</Text>
        )}
      </ScrollView>
    </View>
  );
}
