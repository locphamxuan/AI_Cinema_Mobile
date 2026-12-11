/**
 * BR-34: why the BE refused this phone a slot on the account (`details.reason`), in the words the sign-in screen and
 * the app-start check show.
 */
export const DEVICE_LIMIT_SIGN_IN_ERROR =
  'Tài khoản này đã đạt đủ số thiết bị đăng ký của gói. Hãy gỡ bớt một thiết bị trên máy đang dùng rồi đăng nhập lại.';

/** 10/12/2026: an account that added too many new phones in 30 days cannot add one more for now. */
export const DEVICE_CHANGE_SIGN_IN_ERROR =
  'Tài khoản này đã thêm quá nhiều thiết bị mới trong 30 ngày qua. Hãy đăng nhập trên thiết bị đã đăng ký hoặc liên hệ hỗ trợ.';

const REFUSALS: Record<string, string> = {
  DEVICE_LIMIT_REACHED: DEVICE_LIMIT_SIGN_IN_ERROR,
  DEVICE_CHANGE_LIMIT_REACHED: DEVICE_CHANGE_SIGN_IN_ERROR,
};

/** The message of a device refusal, or null when `reason` is not one (e.g. offline). */
export function deviceRefusal(reason: string | undefined): string | null {
  return (reason && REFUSALS[reason]) || null;
}
