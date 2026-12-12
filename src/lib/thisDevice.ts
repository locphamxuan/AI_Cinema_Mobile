import { apiClient } from '../services/apiClient';
import { deviceService } from '../services/deviceService';
import { signOutEverywhere, useSessionStore } from '../store/sessionStore';
import { deviceKey } from './device';
import { deviceRefusal } from './deviceRefusal';
import { showDialog } from './dialog';

let leaving = false;

function removalMessage(byAdmin?: boolean): string {
  if (byAdmin === undefined) return 'Máy này đã bị gỡ khỏi tài khoản. Hãy đăng nhập lại hoặc liên hệ hỗ trợ nếu cần.';
  return byAdmin
    ? 'Quản trị viên đã gỡ máy này khỏi tài khoản. Liên hệ hỗ trợ nếu bạn cần trợ giúp.'
    : 'Máy này đã bị gỡ khỏi tài khoản trên một thiết bị khác. Hãy đăng nhập lại nếu cần.';
}

/**
 * This phone was removed from the account, on another device or by an Admin (`byAdmin`, unknown when the API only
 * refused a call): its sessions are gone, so it signs out at once. The realtime event and several refused calls can
 * come together; only the first one signs out and tells the member.
 */
export async function signOutRemovedDevice(byAdmin?: boolean): Promise<void> {
  if (leaving || !useSessionStore.getState().isAuthenticated) return;
  leaving = true;
  try {
    await apiClient.clearSession();
    signOutEverywhere();
    showDialog('Thiết bị đã bị gỡ', removalMessage(byAdmin));
  } finally {
    leaving = false;
  }
}

/** The realtime DEVICE_SIGNED_OUT event: only the phone it names signs out. */
export async function onDeviceSignedOut(event: { deviceKey?: string; byAdmin?: boolean } | undefined): Promise<void> {
  if (event?.deviceKey && event.deviceKey === (await deviceKey())) await signOutRemovedDevice(event.byAdmin);
}

/**
 * Registers this phone on the account right after sign-in or app start (BR-34), so every phone of the account shows
 * in "Thiết bị của tôi" from the start. A removed phone is signed out; one over the plan's limit is told so.
 */
export async function registerThisDevice(): Promise<void> {
  const res = await deviceService.register();
  if (res.success) return;
  if (res.reason === 'DEVICE_SIGNED_OUT') return signOutRemovedDevice();
  const refusal = deviceRefusal(res.reason);
  if (refusal) {
    // A phone that never got a slot (e.g. the plan ended meanwhile) goes back to the sign-in screen.
    await apiClient.clearSession();
    signOutEverywhere();
    showDialog(res.reason === 'DEVICE_LIMIT_REACHED' ? 'Đã đủ số thiết bị đăng ký' : 'Không thêm được thiết bị mới', refusal);
  }
}
