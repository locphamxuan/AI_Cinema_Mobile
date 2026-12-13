import type { ComponentProps } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { MOVIE_FORMATS, filterByFormat, movieFormatLabel } from '../../lib/movieFormat';
import type { Movie, MovieProjectType } from '../../types/movie';
import { styles } from '../../styles/components/explore/FormatFilter.styles';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<MovieProjectType, IconName> = {
  FEATURE_FILM: 'film-outline',
  EPISODIC_SERIES: 'albums-outline',
  MULTI_SEASON: 'layers-outline',
};

const OPTIONS: { key: MovieProjectType | null; label: string; icon: IconName }[] = [
  { key: null, label: 'Tất cả', icon: 'grid-outline' },
  ...MOVIE_FORMATS.map((key) => ({ key, label: movieFormatLabel(key) ?? key, icon: ICONS[key] })),
];

interface FormatFilterProps {
  movies: Movie[];
  value: MovieProjectType | null;
  onChange: (format: MovieProjectType | null) => void;
}

/** The format of the films to browse, two cards a row, each with how many films it holds. */
export function FormatFilter({ movies, value, onChange }: FormatFilterProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Loại phim">
      {OPTIONS.map(({ key, label, icon }) => {
        const selected = value === key;
        const count = filterByFormat(movies, key).length;
        return (
          <TouchableOpacity
            key={label}
            onPress={() => onChange(key)}
            activeOpacity={0.85}
            accessibilityRole="radio"
            accessibilityLabel={`${label}, ${count} phim`}
            accessibilityState={{ selected }}
            style={[
              styles.card,
              { backgroundColor: selected ? colors.rubySoft : colors.card, borderColor: selected ? colors.ruby : colors.border },
            ]}
          >
            <View style={[styles.icon, { backgroundColor: selected ? colors.ruby : colors.chip }]}>
              <Ionicons name={icon} size={18} color={selected ? colors.white : colors.textSecondary} />
            </View>
            <View style={styles.text}>
              <Text style={[styles.label, { color: selected ? colors.ruby : colors.text }]} numberOfLines={1}>
                {label}
              </Text>
              <Text style={[styles.count, { color: colors.textMuted }]}>{count} phim</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
