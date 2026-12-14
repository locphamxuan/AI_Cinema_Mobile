import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { showDialog } from '../lib/dialog';
import { watchRoomService } from '../services/watchRoomService';
import { useUiStore } from '../store/uiStore';

interface RoomExitInput {
  roomId: string | undefined;
  me: string | undefined;
  isHost: boolean;
  closed: boolean;
  /** While the screen shows an error, Android back simply closes it. */
  error: string | null;
}

/**
 * BR-60 — leaving a watch room: a member just leaves; the Host first hands the room to another member or disbands it.
 * Android back leaves the same way (the fullscreen player registers its own handler later, so back leaves fullscreen
 * first). Leaving happens once: a double tap would send two leaves and go back twice.
 */
export function useRoomExit({ roomId, me, isHost, closed, error }: RoomExitInput): () => void {
  const router = useRouter();
  const openTransferOwnershipModal = useUiStore((s) => s.openTransferOwnershipModal);
  const leaving = useRef(false);

  const leaveRoom = async (action?: 'TRANSFER' | 'DISBAND', newHostUserId?: string) => {
    if (!roomId || leaving.current) return;
    leaving.current = true;
    const result = await watchRoomService.leave(roomId, action, newHostUserId);
    if (!result.success) {
      leaving.current = false;
      showDialog('Chưa rời được phòng', result.message || 'Vui lòng thử lại.');
      return;
    }
    router.back();
  };

  const openTransferModal = async () => {
    if (!roomId) return;
    const result = await watchRoomService.get(roomId);
    if (!result.success || !result.data) {
      return showDialog('Chưa tải được thành viên', result.message || 'Vui lòng thử lại trước khi chuyển quyền chủ phòng.');
    }
    const participants = result.data.participants ?? [];
    const hostId = result.data.hostUserId ?? me ?? '';
    const candidates = participants.filter((p) => p.userId !== hostId);
    if (!candidates.length) {
      return showDialog('Chưa có thành viên khác', 'Bạn có thể ở lại phòng hoặc rời để đóng phòng.', [
        { text: 'Ở lại', style: 'cancel' },
        { text: 'Rời phòng', style: 'destructive', onPress: () => void leaveRoom() },
      ]);
    }
    openTransferOwnershipModal(participants, hostId, (userId: string) => {
      void leaveRoom('TRANSFER', userId);
    });
  };

  const exit = () => {
    if (!roomId || leaving.current) return;
    if (!isHost || closed) return void leaveRoom();
    showDialog('Rời phòng', 'Bạn là chủ phòng. Chuyển quyền cho người khác hay giải tán phòng?', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Chuyển quyền', onPress: () => void openTransferModal() },
      { text: 'Giải tán', style: 'destructive', onPress: () => void leaveRoom('DISBAND') },
    ]);
  };

  const exitRef = useRef(exit);
  useEffect(() => {
    exitRef.current = exit;
  });
  useEffect(() => {
    if (error) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      exitRef.current();
      return true;
    });
    return () => back.remove();
  }, [error]);

  return exit;
}
