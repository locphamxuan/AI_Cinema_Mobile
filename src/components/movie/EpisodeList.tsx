import { useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { episodeLabel, namedTitle } from '../../lib/episodeLabel';
import { groupEpisodesBySeason } from '../../lib/movieFormat';
import type { Episode, MovieProjectType } from '../../types/movie';
import { useTheme } from '../../theme';
import { useAccountStore } from '../../store';
import { styles } from '../../styles/components/movie/EpisodeList.styles';

interface EpisodeListProps {
  episodes: Episode[];
  /** The format chosen when the film was made: a multi-season film lists one season at a time. */
  projectType?: MovieProjectType | null;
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
  else if (locked) parts.push(`${ep.price} Xu`);
  return parts.filter(Boolean).join(', ');
}

/**
 * Episodes as rows, each with its thumbnail, length and price. A multi-season film shows a chip per season and the
 * episodes of the chosen one (the season of the episode playing, else the first), even when it has a single season
 * or a single episode so far.
 */
export function EpisodeList({ episodes, projectType, currentId, isVIPMode, posterUrl, onSelect }: EpisodeListProps) {
  const { colors } = useTheme();
  const owned = useAccountStore((s) => s.ownedEpisodeIds);
  const seasons = groupEpisodesBySeason(episodes);
  const bySeason = projectType === 'MULTI_SEASON' || seasons.length > 1;
  const playingSeason = episodes.find((ep) => ep.id === currentId)?.seasonNumber;
  const [chosen, setChosen] = useState<number | null>(null);
  const shownSeason = seasons.find((s) => s.seasonNumber === (chosen ?? playingSeason)) ?? seasons[0];
  const shown = bySeason ? (shownSeason ? [shownSeason] : []) : seasons;

  return (
    <View style={styles.section}>
      <Text style={[styles.heading, { color: colors.text }]}>
        {bySeason && seasons.length > 0
          ? `${seasons.length} mùa · ${episodes.length} tập`
          : episodes.length > 0
            ? `${episodes.length} tập`
            : 'Tập phim'}
      </Text>

      {bySeason && seasons.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasonChips} accessibilityRole="tablist">
          {seasons.map((season) => {
            const active = season.seasonNumber === shownSeason?.seasonNumber;
            return (
              <TouchableOpacity
                key={season.seasonNumber}
                onPress={() => setChosen(season.seasonNumber)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Mùa ${season.seasonNumber}, ${season.episodes.length} tập`}
                style={[
                  styles.seasonChip,
                  { backgroundColor: active ? colors.ruby : colors.card, borderColor: active ? colors.ruby : colors.border },
                ]}
              >
                <Text style={[styles.seasonChipText, { color: active ? colors.white : colors.text }]}>Mùa {season.seasonNumber}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <View style={styles.rows}>
        {shown.map((season) => (
          <View key={season.seasonNumber} style={styles.seasonGroup}>
            {season.episodes.map((ep) => {
              const isCurrent = ep.id === currentId;
              const underRevision = ep.availability === 'UNDER_REVISION';
              // A hint only: the BE decides when the episode is opened.
              const free = ep.isFreeForMember;
              const locked = !isVIPMode && !free && !ep.isUnlocked && !owned.includes(ep.id);
              const name = episodeLabel(ep, projectType);
              const label = `${bySeason ? `Mùa ${ep.seasonNumber}, ` : ''}${name}${locked ? `, ${ep.price} Xu` : ''}${underRevision ? ', đang sửa' : ''}`;
              const picture = ep.thumbnailUrl || posterUrl;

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
                      {namedTitle(ep) ? `${name}: ${ep.title}` : name}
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
