import { useEffect, useMemo, useState } from 'react';
import { BackHandler, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PageTitle } from '../../src/components/common/PageTitle';
import { GenreTile } from '../../src/components/explore/GenreTile';
import { FilmRow } from '../../src/components/explore/FilmRow';
import { useTheme } from '../../src/theme';
import { useCatalogStore, loadInitialData } from '../../src/store';
import { filterByGenre, genreShelves } from '../../src/lib/homeFeed';
import { MOVIE_FORMATS, filterByFormat, movieFormatLabel } from '../../src/lib/movieFormat';
import type { MovieProjectType } from '../../src/types/movie';
import { GRID_GAP as GAP, GRID_SIDE as SIDE } from '../../src/styles/layout';
import { styles } from '../../src/styles/screens/tabs/explore.styles';

/** Browse by genre, optionally of one format: a tile per genre made from its own posters, then the films of the one opened. */
export default function ExploreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const { movies } = useCatalogStore();
  const [open, setOpen] = useState<string | null>(null);
  const [format, setFormat] = useState<MovieProjectType | null>(null);

  useEffect(() => {
    if (movies.length === 0) void loadInitialData();
  }, [movies.length]);

  // Android back closes the open genre before leaving the tab.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(null);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const ofFormat = useMemo(() => filterByFormat(movies, format), [movies, format]);
  const shelves = useMemo(() => genreShelves(ofFormat), [ofFormat]);
  const films = useMemo(() => (open ? filterByGenre(ofFormat, open) : []), [ofFormat, open]);
  const formats: { key: MovieProjectType | null; label: string }[] = [
    { key: null, label: 'Tất cả' },
    ...MOVIE_FORMATS.map((key) => ({ key, label: movieFormatLabel(key) ?? key })),
  ];
  const tileWidth = Math.floor((Math.min(width, 600) - SIDE * 2 - GAP) / 2);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <PageTitle title="Khám phá" note={open ? undefined : 'Chọn một thể loại để xem các phim trong đó.'} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.formats} accessibilityRole="radiogroup" accessibilityLabel="Loại phim">
          {formats.map(({ key, label }) => {
            const selected = format === key;
            return (
              <TouchableOpacity
                key={label}
                onPress={() => setFormat(key)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[styles.format, { backgroundColor: selected ? colors.ruby : colors.chip }]}
              >
                <Text style={[styles.formatText, { color: selected ? colors.white : colors.text }]}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {open ? (
          <>
            <TouchableOpacity style={styles.crumb} onPress={() => setOpen(null)} accessibilityLabel="Về danh sách thể loại">
              <Ionicons name="chevron-back" size={20} color={colors.textSecondary} />
              <Text style={[styles.crumbText, { color: colors.textSecondary }]}>Thể loại</Text>
            </TouchableOpacity>
            <View style={styles.genreHead}>
              <Text style={[styles.genreName, { color: colors.text }]}>{open}</Text>
              <Text style={[styles.genreCount, { color: colors.textMuted }]}>{films.length} phim</Text>
            </View>
            <View style={styles.list}>
              {films.map((movie) => (
                <FilmRow key={movie.id} movie={movie} onPress={() => router.push({ pathname: '/movie/[id]', params: { id: movie.id } })} />
              ))}
            </View>
          </>
        ) : shelves.length > 0 ? (
          <View style={styles.tiles}>
            {shelves.map((shelf) => (
              <GenreTile key={shelf.name} shelf={shelf} width={tileWidth} onPress={() => setOpen(shelf.name)} />
            ))}
          </View>
        ) : (
          <Text style={[styles.empty, { color: colors.textMuted }]}>
            {format ? 'Chưa có phim nào thuộc loại này.' : 'Chưa có phim nào được gắn thể loại. Quay lại sau khi có phim mới.'}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}
