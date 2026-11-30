import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { Button } from '../common/Button';
import { styles } from '../../styles/screens/watchParty.styles';

interface Participant {
  userId: string;
  fullName: string;
}

interface TransferOwnershipModalProps {
  visible: boolean;
  participants: Participant[];
  hostId: string;
  onTransfer: (userId: string) => void;
  onCancel: () => void;
}

/** Bottom sheet the Host uses to hand the room to a member still in it before leaving. */
export const TransferOwnershipModal: React.FC<TransferOwnershipModalProps> = ({
  visible,
  participants,
  hostId,
  onTransfer,
  onCancel,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const candidates = participants.filter((p) => p.userId !== hostId);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
        <Pressable style={{ flex: 1 }} onPress={onCancel} accessibilityLabel="Đóng" />
        <View style={[styles.modalContent, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={[styles.modalHandle, { backgroundColor: colors.borderLight }]} />
          <Text style={[styles.modalTitle, { color: colors.text }]}>Chọn chủ phòng mới</Text>
          <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
            Người được chọn sẽ điều khiển phim cho cả phòng. Bạn rời phòng ngay sau khi chuyển quyền.
          </Text>
          <FlatList
            data={candidates}
            keyExtractor={(item) => item.userId}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.candidateRow}
                onPress={() => {
                  onTransfer(item.userId);
                  onCancel();
                }}
                accessibilityRole="button"
                accessibilityLabel={`Chuyển quyền cho ${item.fullName}`}
              >
                <View style={[styles.candidateAvatar, { backgroundColor: colors.ruby }]}>
                  <Text style={[styles.candidateAvatarText, { color: colors.white }]}>{item.fullName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.candidateInfo}>
                  <Text style={[styles.candidateName, { color: colors.text }]}>{item.fullName}</Text>
                  <Text style={[styles.candidateRole, { color: colors.textMuted }]}>Thành viên</Text>
                </View>
                <View style={styles.candidateAction}>
                  <Text style={[styles.candidateActionText, { color: colors.ruby }]}>Chuyển quyền</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={[styles.candidateSeparator, { borderBottomColor: colors.border }]} />}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={40} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>Không còn thành viên nào khác trong phòng.</Text>
              </View>
            }
          />
          <Button label="Huỷ" variant="secondary" onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
};
