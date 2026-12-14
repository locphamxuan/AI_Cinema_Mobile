import React from 'react';
import { ActivityIndicator, BackHandler, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../src/components/common/Button';
import { LoadError } from '../src/components/common/LoadError';
import { genreService, MAX_GENRES, MIN_GENRES } from '../src/services/homeFeedService';
import { genreOnboarding, toggleGenre } from '../src/lib/genrePicker';
import { useSessionStore } from '../src/store';
import { useTheme } from '../src/theme';
import type { GenreDto } from '../src/types/homeFeed';
import { styles } from '../src/styles/screens/genres.styles';

/**
 * Shown to a member who has not said what they like yet (right after signing up, or a sign-in whose account has no
 * declared genres): 1 to 10 genres, then Home opens on "Đề xuất dành riêng cho bạn". It cannot be skipped, but a
 * failed read or save says so and lets the member try again.
 */
export default function GenrePickerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const userId = useSessionStore((s) => s.user?.id);
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const [genres, setGenres] = React.useState<GenreDto[] | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  const read = React.useCallback(
    () =>
      genreService.all().then((res) => {
        if (res.success) setGenres(res.data);
        else setLoadError(res.message || 'Chưa tải được danh sách thể loại. Kiểm tra mạng rồi thử lại.');
      }),
    [],
  );
  const retry = () => {
    setLoadError(null);
    void read();
  };

  React.useEffect(() => {
    void read();
  }, [read]);

  // The Android back button does not skip the picker.
  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  // Signed out meanwhile (another device, an expired session): a signed-out viewer never sees the picker.
  React.useEffect(() => {
    if (!isAuthenticated) router.replace('/');
  }, [isAuthenticated, router]);

  const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = async () => {
    if (picked.length < MIN_GENRES || saving) return;
    setSaving(true);
    setSaveError(null);
    const res = await genreService.declare(picked);
    setSaving(false);
    if (!res.success) {
      setSaveError(res.message || 'Chưa lưu được thể loại. Vui lòng thử lại.');
      return;
    }
    if (userId) genreOnboarding.markAnswered(userId);
    goHome();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 10) + 16 }]}>
      <View style={styles.head}>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
          Bạn thích thể loại nào?
        </Text>
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Chọn từ {MIN_GENRES} đến {MAX_GENRES} thể loại để chúng tôi đề xuất phim hợp gu bạn.
        </Text>
      </View>

      <View style={styles.body}>
      {genres === null && loadError ? (
        <LoadError message={loadError} onRetry={retry} />
      ) : genres === null ? (
        <ActivityIndicator style={styles.loading} color={colors.ruby} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {genres.map((genre) => {
            const selected = picked.includes(genre.id);
            return (
              <TouchableOpacity
                key={genre.id}
                onPress={() => setPicked((list) => toggleGenre(list, genre.id))}
                style={[styles.chip, { borderColor: selected ? colors.ruby : colors.border, backgroundColor: selected ? colors.rubySoft : 'transparent' }]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={genre.name}
              >
                <Text style={[styles.chipText, { color: selected ? colors.ruby : colors.text }]}>{genre.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {saveError ? <Text style={[styles.error, { color: colors.ruby }]}>{saveError}</Text> : null}
        <Text style={[styles.count, { color: colors.textMuted }]}>
          Đã chọn {picked.length}/{MAX_GENRES}
        </Text>
        <Button label="Tiếp tục" onPress={() => void save()} loading={saving} disabled={picked.length < MIN_GENRES} />
      </View>
    </View>
  );
}
