import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import type { GenreShelf } from '../../lib/homeFeed';
import { styles } from '../../styles/components/explore/GenreTile.styles';

interface GenreTileProps {
  shelf: GenreShelf;
  width: number;
  onPress: () => void;
}

/** Grounds of the tiles without a poster of their own, dark enough for the white name; picked by the genre's name. */
const GROUNDS: [string, string][] = [
  ['#7A2048', '#2A0F1C'],
  ['#5B2A86', '#1E1030'],
  ['#1F5673', '#0C1F2B'],
  ['#8A4B16', '#2B1707'],
  ['#1F6650', '#0B231C'],
  ['#3B3F8C', '#141633'],
];
const groundOf = (name: string) => GROUNDS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % GROUNDS.length];

/** A genre shown through one of its own posters, or a plain colour, its name set large over the bottom of it. */
export const GenreTile: React.FC<GenreTileProps> = ({ shelf, width, onPress }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[styles.tile, { width, height: Math.round(width * 0.82), backgroundColor: colors.cardAlt }]}
      accessibilityLabel={`${shelf.name}, ${shelf.count} phim`}
    >
      {shelf.cover ? (
        <Image source={{ uri: shelf.cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <LinearGradient colors={groundOf(shelf.name)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      )}
      <LinearGradient colors={['transparent', 'rgba(20, 12, 17, 0.92)']} locations={[0.25, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={2}>
          {shelf.name}
        </Text>
        <Text style={styles.count}>{shelf.count} phim</Text>
      </View>
    </TouchableOpacity>
  );
};
