
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MenuCard, MenuRow } from '../../src/components/common/MenuRow';
import { useTheme } from '../../src/theme';
import { useSessionStore, useAccountStore, useCatalogStore, useUiStore } from '../../src/store';
import { useGridCardWidth } from '../../src/hooks/useGridCardWidth';
import { useUnreadNotifications } from '../../src/hooks/useUnreadNotifications';
import { useWatchHistory } from '../../src/hooks/useWatchHistory';
import { latestPerMovie, watchProgress } from '../../src/lib/watchHistory';
import { confirmSignOut } from '../../src/lib/signOut';
import { styles } from '../../src/styles/screens/tabs/profile.styles';

/** Two rows of three; the History tab lists every film. */
const WATCHING_SHOWN = 6;

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { isAuthenticated, user, logout } = useSessionStore();
  const { wallet, subscription, isVIPMode } = useAccountStore();
  const { movies } = useCatalogStore();
  const { setCheckInModalOpen, setChatModalOpen } = useUiStore();
  const unread = useUnreadNotifications(isAuthenticated);
  const watching = latestPerMovie(useWatchHistory(isAuthenticated)).slice(0, WATCHING_SHOWN);
  const cardWidth = useGridCardWidth();

  const running = isVIPMode && subscription;
  const posterOf = (movieId: string, fallback: string | null) => movies.find((m) => m.id === movieId)?.posterUrl || fallback || undefined;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scroll, { paddingTop: Math.max(insets.top, 10) + 20 }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/account' as Href)}
          style={styles.identity}
          accessibilityRole="button"
          accessibilityLabel="Tài khoản của tôi"
        >
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: colors.cardAlt }]}>
              <Text style={[styles.initial, { color: colors.text }]}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>
          )}
          <View style={styles.identityText}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                {user?.name || 'Thành viên'}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
            <Text style={[styles.sub, { color: colors.textMuted }]} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </TouchableOpacity>

        <LinearGradient colors={colors.vipGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pass}>
          <View style={styles.passText}>
            <Text style={[styles.passTitle, { color: colors.vipText }]}>{running ? subscription.plan.name : 'Gói Tháng'}</Text>
            <Text style={[styles.passLine, { color: colors.vipText }]}>
              {running
                ? `Dùng được đến ${new Date(subscription.currentPeriodEnd).toLocaleDateString('vi-VN')}`
                : 'Xem mọi tập đã phát hành trong kỳ, trả bằng Xu.'}
            </Text>
          </View>
          <TouchableOpacity style={styles.passBtn} onPress={() => router.push('/vip')}>
            <Text style={styles.passBtnText}>{running ? 'Xem gói' : 'Xem giá'}</Text>
          </TouchableOpacity>
        </LinearGradient>

        {isAuthenticated && (
          <View style={styles.block}>
            <Text style={[styles.blockTitle, { color: colors.coin }]}>Đang xem dở</Text>
            {watching.length === 0 ? (
              <Text style={[styles.blockEmpty, { color: colors.textMuted }]}>Phim bạn mở sẽ hiện ở đây để xem tiếp.</Text>
            ) : (
              <View style={styles.historyRow}>
                {watching.map((item) => {
                  const progress = watchProgress(item);
                  return (
                  <TouchableOpacity
                    key={item.episodeId}
                    style={{ width: cardWidth }}
                    disabled={!item.available}
                    onPress={() => router.push({ pathname: '/watch/[id]', params: { id: item.movieId, episodeId: item.episodeId } })}
                    accessibilityLabel={`${item.movieTitle}, tập ${item.episodeNumber}`}
                  >
                    <View>
                      <Image source={{ uri: posterOf(item.movieId, item.thumbnailUrl) }} style={[styles.historyPoster, { width: cardWidth, height: Math.round(cardWidth * 1.36), backgroundColor: colors.cardAlt }]} />
                      {progress.ratio > 0 && (
                        <View style={[styles.historyTrack, { backgroundColor: 'rgba(255,255,255,0.28)' }]} accessibilityElementsHidden>
                          <View style={[styles.historyFill, { width: `${Math.round(progress.ratio * 100)}%`, backgroundColor: colors.ruby }]} />
                        </View>
                      )}
                    </View>
                    <Text style={[styles.historyTitle, { color: colors.text }]} numberOfLines={1}>
                      {item.movieTitle}
                    </Text>
                    <Text style={[styles.historyEp, { color: colors.textMuted }]} numberOfLines={2}>
                      {item.available ? progress.label : item.notice || 'Tập này tạm không xem được'}
                    </Text>
                  </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        )}

        <MenuCard>
          <MenuRow
            icon="wallet-outline"
            label="Ví Xu"
            value={`${wallet.mainCoin} chính, ${wallet.bonusCoin} thưởng`}
            onPress={() => router.push('/wallet')}
          />
          <MenuRow icon="bookmark-outline" label="Phim đã lưu" onPress={() => router.push('/saved')} />
          <MenuRow icon="phone-portrait-outline" label="Thiết bị của tôi" onPress={() => router.push('/devices')} />
          <MenuRow icon="people-outline" label="Bạn bè" onPress={() => router.push('/friends' as Href)} />
          <MenuRow icon="tv-outline" label="Xem cùng nhóm" onPress={() => router.push('/watch-party/create' as Href)} />
          <MenuRow icon="gift-outline" label="Quà hằng ngày" onPress={() => setCheckInModalOpen(true)} />
          <MenuRow icon="notifications-outline" label="Thông báo" count={unread} onPress={() => router.push('/notifications')} />
          <MenuRow icon="chatbubble-ellipses-outline" label="Trợ lý AI & Hỗ trợ" onPress={() => setChatModalOpen(true)} />
          <MenuRow icon="settings-outline" label="Cài đặt" onPress={() => router.push('/settings')} last />
        </MenuCard>

        <MenuCard>
          <MenuRow icon="log-out-outline" label="Đăng xuất" danger onPress={() => confirmSignOut(logout, () => router.replace('/'))} last />
        </MenuCard>
      </ScrollView>
    </View>
  );
}
