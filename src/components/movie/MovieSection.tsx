import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { Movie } from '../../types/movie';
import { styles } from '../../styles/components/movie/MovieSection.styles';
import { PosterGrid } from '../home/PosterGrid';

interface MovieSectionProps {
  title: string;
  caption?: string;
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
  /** Home's own sections stand out with a yellow heading (owner, 13/12/2026). */
  highlight?: boolean;
}

/** A titled group of movies (BR-59), three a row going down the page. Renders nothing when empty. */
export function MovieSection({ title, caption, movies, onMoviePress, highlight = false }: MovieSectionProps) {
  const { colors } = useTheme();
  if (movies.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: highlight ? colors.coin : colors.text }]}>{title}</Text>
      {caption ? <Text style={[styles.caption, { color: colors.textSecondary }]}>{caption}</Text> : null}
      <PosterGrid movies={movies} onMoviePress={onMoviePress} />
    </View>
  );
}
