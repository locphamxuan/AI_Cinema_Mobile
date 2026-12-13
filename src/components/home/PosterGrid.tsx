import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme';
import type { Movie } from '../../types/movie';
import { useGridCardWidth } from '../../hooks/useGridCardWidth';
import { styles } from '../../styles/components/home/PosterGrid.styles';

interface PosterGridProps {
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
}

/**
 * Three posters a row, each with its title and up to two genre tags (the first in orange). A card of "Đang xem dở"
 * says under its title where the member stopped.
 */
export const PosterGrid: React.FC<PosterGridProps> = ({ movies, onMoviePress }) => {
  const { colors } = useTheme();
  const cardWidth = useGridCardWidth();

  return (
    <View style={styles.grid}>
      {movies.map((movie) => (
        <TouchableOpacity
          key={movie.id}
          activeOpacity={0.88}
          onPress={() => onMoviePress(movie)}
          style={{ width: cardWidth }}
          accessibilityRole="button"
          accessibilityLabel={movie.title}
        >
          <View style={[styles.poster, { height: Math.round(cardWidth * 1.36), backgroundColor: colors.cardAlt }]}>
            {movie.posterUrl ? <Image source={{ uri: movie.posterUrl }} style={styles.image} resizeMode="cover" /> : null}
            {movie.badge ? (
              <View style={[styles.badge, { backgroundColor: colors.hot }]}>
                <Text style={styles.badgeText}>{movie.badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {movie.title}
          </Text>
          {movie.recommendReason ? (
            <Text style={[styles.reason, { color: colors.textSecondary }]} numberOfLines={2}>
              {movie.recommendReason}
            </Text>
          ) : null}
          {movie.genre.length > 0 ? (
            <View style={styles.tags}>
              {movie.genre.slice(0, 2).map((name, i) => (
                <View key={name} style={[styles.tag, { backgroundColor: colors.chip }]}>
                  <Text style={[styles.tagText, { color: i === 0 ? colors.neon : colors.textMuted }]} numberOfLines={1}>
                    {name}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </TouchableOpacity>
      ))}
    </View>
  );
};
