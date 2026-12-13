import { Share, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../theme';
import { styles } from '../../styles/screens/watchParty.styles';

/** The room code, with a button to share an invitation that carries it. */
export function RoomCodeCard({ roomCode }: { roomCode: string }) {
  const { colors } = useTheme();
  const share = () => void Share.share({ message: `Vào xem phim cùng mình trên AI Cinema, mã phòng: ${roomCode}` });
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.cardLabel, { color: colors.textMuted }]}>Mã phòng</Text>
      <View style={styles.codeRow}>
        <Text style={[styles.codeText, { color: colors.text }]}>{roomCode}</Text>
        <TouchableOpacity
          style={[styles.smallBtn, { backgroundColor: colors.ruby }]}
          onPress={share}
          accessibilityLabel="Chia sẻ mã phòng"
        >
          <Text style={styles.smallBtnText}>Chia sẻ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
