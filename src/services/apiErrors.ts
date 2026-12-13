import { inVietnamese } from '../lib/apiMessages';
import { ROOM_FULL_NOTICE } from '../lib/roomEvents';

/** How the API's refusals read to the member: Vietnamese messages from the BE error envelope. */

/** The API answers in English: each part is worded in Vietnamese, and one it cannot word is left out. */
const joinMessage = (value: unknown): string | undefined => {
  const parts = (Array.isArray(value) ? value : [value])
    .filter((part): part is string => typeof part === 'string' && part !== '')
    .map((part) => inVietnamese(part, ''))
    .filter(Boolean);
  return parts.length ? [...new Set(parts)].join(' ') : undefined;
};

/** What a refusal means when the API said nothing the member can read. */
export function statusMessage(status: number): string {
  if (status === 400 || status === 422) return 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.';
  if (status === 401) return 'Hết hạn đăng nhập, vui lòng đăng nhập lại.';
  if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.';
  if (status === 404) return 'Không tìm thấy nội dung này.';
  if (status === 409) return 'Dữ liệu vừa thay đổi. Vui lòng tải lại rồi thử lại.';
  if (status === 429) return 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.';
  if (status >= 500) return 'Hệ thống đang bận. Vui lòng thử lại sau.';
  return 'Không thực hiện được thao tác này. Vui lòng thử lại.';
}

export const NETWORK_MESSAGE = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
export const TIMEOUT_MESSAGE = 'Máy chủ phản hồi quá lâu. Kiểm tra mạng rồi thử lại.';

/** Refusals the viewer can act on, keyed by the BE `details.reason` (Main Flow 3). */
const REASON_MESSAGES: Record<string, string> = {
  GOOGLE_STAFF_ACCOUNT: 'Đăng nhập bằng Google chỉ dành cho người xem. Tài khoản quản trị và nhân viên hãy đăng nhập bằng mật khẩu.',
  GOOGLE_EMAIL_REGISTERED: 'Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu.',
  GOOGLE_ACCOUNT_MISMATCH: 'Email này đã được liên kết với một tài khoản Google khác.',
  GOOGLE_TERMS_REQUIRED: 'Hãy đồng ý Điều khoản sử dụng để tạo tài khoản.',
  CONCURRENT_LIMIT_REACHED: 'Tài khoản đang xem trên quá nhiều thiết bị cùng lúc. Hãy dừng xem ở thiết bị khác rồi thử lại.',
  DEVICE_LIMIT_REACHED: 'Tài khoản đã đăng ký đủ số thiết bị của gói. Hãy gỡ bớt một thiết bị để xem trên máy này.',
  DEVICE_CHANGE_LIMIT_REACHED: 'Tài khoản đã thêm quá nhiều thiết bị mới trong 30 ngày qua. Hãy dùng thiết bị đã đăng ký hoặc liên hệ hỗ trợ.',
  DEVICE_ID_REQUIRED: 'Không nhận diện được thiết bị. Hãy mở lại ứng dụng rồi thử lại.',
  DEVICE_PLATFORM_NOT_SUPPORTED: 'Tài khoản người xem chỉ xem phim được trên điện thoại Android. Hãy mở ứng dụng AI Cinema trên điện thoại Android.',
  MEDIA_NOT_READY: 'Tập phim chưa sẵn sàng để phát. Vui lòng quay lại sau.',
  EPISODE_UNDER_REVISION: 'Tập phim đang được chỉnh sửa, vui lòng quay lại sau.',
  PLAYBACK_ACCESS_REQUIRED: 'Bạn chưa có quyền xem tập này. Hãy mở khóa tập hoặc đăng ký gói.',
  PLAYBACK_ACCESS_REVOKED: 'Quyền xem tập này đã hết hiệu lực.',
  // BR-69 watch-room gate
  DEVICE_LIMIT_EXCEEDED: 'Tài khoản đang phát trên đủ số thiết bị của gói. Dừng xem ở một thiết bị rồi vào phòng lại.',
  ENTITLEMENT_REQUIRED: 'Bạn chưa có quyền xem tập này. Mở khóa tập hoặc đăng ký gói Tháng để vào phòng.',
  AGE_RESTRICTED: 'Tập này dành cho người từ 18 tuổi trở lên.',
  ROOM_FULL: ROOM_FULL_NOTICE,
  NEW_HOST_REQUIRED: 'Chọn một thành viên đang ở trong phòng để chuyển quyền chủ phòng.',
  NEW_HOST_NOT_IN_ROOM: 'Thành viên được chọn không còn ở trong phòng. Hãy tải lại danh sách rồi thử lại.',
  ROOM_CHANGED: 'Phòng vừa thay đổi. Hãy tải lại rồi thử lại.',
  WATCH_PARTY_PLAN_REQUIRED: 'Gói Tháng còn hiệu lực mới được dùng tính năng Xem cùng nhóm.',
};

/** The BE error envelope; `details` is a list of validation messages or a `{ reason }` object. */
export interface ErrorBody {
  message?: unknown;
  error?: { code?: string; message?: unknown; details?: unknown };
}

export const reasonOf = (body: ErrorBody | null | undefined): string | undefined => {
  const details = body?.error?.details;
  if (!details || typeof details !== 'object' || Array.isArray(details)) return undefined;
  const reason = (details as { reason?: unknown }).reason;
  return typeof reason === 'string' ? reason : undefined;
};

/** Whether a refusal says this phone was removed from the account; the body stays readable for the caller. */
export async function isDeviceRemoval(response: Response): Promise<boolean> {
  try {
    return reasonOf((await response.clone().json()) as ErrorBody | null) === 'DEVICE_SIGNED_OUT';
  } catch {
    return false;
  }
}

/**
 * The backend wraps errors as `{ error: { code, message, details[] } }`; validation details
 * are more useful to the user than the generic message. Plain `{ message }` is still accepted.
 */
export const extractErrorMessage = (body: ErrorBody | null | undefined): string | undefined => {
  const reason = reasonOf(body);
  return (
    (reason ? REASON_MESSAGES[reason] : undefined) ??
    joinMessage(body?.error?.details) ??
    joinMessage(body?.error?.message) ??
    joinMessage(body?.message)
  );
};
