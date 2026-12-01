
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { episodeLabel } from '../../lib/episodeLabel';
import { groupEpisodesBySeason } from '../../lib/movieFormat';
import type { Episode } from '../../types/movie';
import { useTheme } from '../../theme';
import { useAccountStore } from '../../store';
import { styles } from '../../styles/components/movie/EpisodeList.styles';

interface EpisodeListProps {
  episodes: Episode[];
  currentId?: string | null;
  isVIPMode: boolean;
  /** Fallback picture when an episode has no thumbnail of its own. */
  posterUrl?: string;
  onSelect: (episode: Episode) => void;
}

/** What a row says under the episode title: its length, then free / price / maintenance. */
function episodeMeta(ep: Episode, locked: boolean, free: boolean): string {
  const parts = [ep.duration];
  if (ep.availability === 'UNDER_REVISION') parts.push('đang sửa');
  else if (free) parts.push('miễn phí');
  else if (locked) parts.push(`${ep.price} Coin`);
  return parts.filter(Boolean).join(', ');
}

/** Episodes as rows, each with its thumbnail, length and price. */
export function EpisodeList({ episodes, currentId, isVIPMode, posterUrl, onSelect }: EpisodeListProps) {
  const { colors } = useTheme();
  const owned = useAccountStore((s) => s.ownedEpisodeIds);
  const seasons = groupEpisodesBySeason(episodes);

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.text }]}>
        {episodes.length > 0 ? `${episodes.length} tập` : 'Tập phim'}
      </Text>

      <View style={styles.rows}>
        {seasons.map((season) => (
          <View key={season.seasonNumber} style={styles.seasonGroup}>
            {seasons.length > 1 && (
              <Text style={[styles.seasonHeading, { color: colors.textSecondary }]}>Mùa {season.seasonNumber}</Text>
            )}
            {season.episodes.map((ep) => {
              const isCurrent = ep.id === currentId;
              const underRevision = ep.availability === 'UNDER_REVISION';
              // A hint only: the BE decides when the episode is opened.
              const free = ep.isFreeForMember;
              const locked = !isVIPMode && !free && !ep.isUnlocked && !owned.includes(ep.id);
              const name = episodeLabel(ep, episodes);
              const label = `${name}${locked ? `, ${ep.price} Coin` : ''}${underRevision ? ', đang sửa' : ''}`;
              const picture = ep.thumbnailUrl || posterUrl;
              const named = ep.title && ep.title !== `Tập ${ep.episodeNumber}`;
              const whole = name !== `Tập ${ep.episodeNumber}`;

              return (
                <TouchableOpacity
                  key={ep.id}
                  style={[styles.row, { backgroundColor: colors.card, borderColor: isCurrent ? colors.ruby : 'transparent' }]}
                  onPress={() => onSelect(ep)}
                  activeOpacity={0.8}
                  accessibilityLabel={label}
                >
                  {picture ? (
                    <Image source={{ uri: picture }} style={[styles.thumb, { backgroundColor: colors.cardAlt }]} testID="episode-thumbnail" />
                  ) : (
                    <View style={[styles.thumb, { backgroundColor: colors.cardAlt }]} />
                  )}
                  <View style={styles.rowBody}>
                    <Text style={[styles.rowTitle, { color: isCurrent ? colors.ruby : colors.text }]} numberOfLines={1}>
                      {whole ? (named ? `${name}: ${ep.title}` : name) : named ? `${ep.episodeNumber}. ${ep.title}` : name}
                    </Text>
                    <Text style={[styles.rowMeta, { color: colors.textMuted }]}>{episodeMeta(ep, locked, free)}</Text>
                  </View>
                  {locked && <Ionicons name="lock-closed" size={15} color={colors.coin} />}
                  {underRevision && <Ionicons name="construct-outline" size={15} color={colors.textMuted} />}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
      {episodes.length === 0 && (
        <Text style={[styles.empty, { color: colors.textMuted }]}>Phim chưa phát hành tập nào.</Text>
      )}
    </View>
  );
}
