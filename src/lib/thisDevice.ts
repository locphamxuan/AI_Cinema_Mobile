import { router } from 'expo-router';
import { apiClient } from '../services/apiClient';
import { deviceService } from '../services/deviceService';
import { signOutEverywhere } from '../store/sessionStore';
import { deviceKey } from './device';
import { showDialog } from './dialog';

/** This phone was removed from the account on another device: its sessions are gone, so it signs out at once. */
export async function signOutRemovedDevice(): Promise<void> {
  await apiClient.clearSession();
  signOutEverywhere();
  showDialog('Thiết bị đã bị gỡ', 'Máy này đã bị gỡ khỏi tài khoản trên một thiết bị khác. Hãy đăng nhập lại nếu cần.');
}

/** The realtime DEVICE_SIGNED_OUT event: only the phone it names signs out. */
export async function onDeviceSignedOut(event: { deviceKey?: string } | undefined): Promise<void> {
  if (event?.deviceKey && event.deviceKey === (await deviceKey())) await signOutRemovedDevice();
}

/**
 * Registers this phone on the account right after sign-in or app start (BR-34), so every phone of the account shows
 * in "Thiết bị của tôi" from the start. A removed phone is signed out; one over the plan's limit is told so.
 */
export async function registerThisDevice(): Promise<void> {
  const res = await deviceService.register();
  if (res.success) return;
  if (res.reason === 'DEVICE_SIGNED_OUT') return signOutRemovedDevice();
  if (res.reason === 'DEVICE_LIMIT_REACHED') {
    showDialog('Đã đủ số thiết bị của gói', 'Gỡ một máy cũ trong "Thiết bị của tôi" để xem phim trên máy này.', [
      { text: 'Để sau', style: 'cancel' },
      { text: 'Quản lý thiết bị', onPress: () => router.push('/devices') },
    ]);
  }
}
