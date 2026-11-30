import React from 'react';
import { Modal, Pressable, Text, TouchableOpacity, View, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useUiStore } from '../../store/uiStore';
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

export const TransferOwnershipModal: React.FC<TransferOwnershipModalProps> = ({
  visible,
  participants,
  hostId,
  onTransfer,
  onCancel,
}) => {
  const { colors } = useTheme();
  const candidates = participants.filter((p) => p.userId !== hostId);

  const close = () => {
    onCancel();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={close} presentationStyle="pageSheet">
      <Pressable style={styles.modalOverlay} onPress={close} accessibilityLabel="Đóng">
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Chọn chủ phòng mới</Text>
            <TouchableOpacity onPress={close} style={styles.modalClose} accessibilityLabel="Đóng">
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.modalSubtitle}>Chỉ thành viên đang ở trong phòng mới được chọn.</Text>
          <FlatList
            data={candidates}
            keyExtractor={(item) => item.userId}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.candidateRow}
                onPress={() => {
                  onTransfer(item.userId);
                  close();
                }}
                accessibilityRole="button"
                accessibilityLabel={`Chuyển quyền cho ${item.fullName}`}
              >
                <View style={[styles.candidateAvatar, { backgroundColor: colors.ruby }]}>
                  <Text style={styles.candidateAvatarText}>{item.fullName.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.candidateInfo}>
                  <Text style={styles.candidateName}>{item.fullName}</Text>
                  <Text style={styles.candidateRole}>Thành viên</Text>
                </View>
                <View style={styles.candidateAction}>
                  <Text style={[styles.candidateActionText, { color: colors.ruby }]}>Chuyển quyền</Text>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </View>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.candidateSeparator} />}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={40} color={colors.textMuted} />
                <Text style={styles.emptyText}>Không có thành viên khác trong phòng</Text>
              </View>
            }
          />
        </View>
      </Pressable>
    </Modal>
  );
};