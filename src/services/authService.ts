import { apiClient } from './apiClient';
import { API_ROUTES } from '../constants/apiRoutes';
import { storage, STORAGE_KEYS } from '../lib/storage';
import { adaptUserProfile } from '../lib/apiAdapter';
import type {
  ApiResponse,
  AuthResponseDto,
  ChangePasswordRequestDto,
  GoogleLoginRequestDto,
  LoginRequestDto,
  ProfileDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
  UpdateProfileRequestDto,
} from '../types/api';
import type { UserProfile } from '../types/auth';

// Auth calls answer 401 for bad credentials; that must not trigger a token refresh.
const AUTH_CALL = { skipAuthRefresh: true } as const;

// The mobile app is for viewers only (BE `UserRole.MEMBER`).
const MEMBER_ROLE = 'MEMBER';
const STAFF_ON_MOBILE_MESSAGE =
  'Tài khoản sản xuất, kiểm duyệt và quản trị chỉ dùng trên trang web quản lý ở máy tính. Ứng dụng điện thoại chỉ dành cho người xem.';
/** MF-1 (07/11/2026): a partner studio logs in on its own Studio Web, never on the viewer app. */
const STUDIO_ROLE = 'STUDIO';
const STUDIO_ON_MOBILE_MESSAGE =
  'Tài khoản Hãng phim đối tác dùng trang web dành cho Hãng phim để ký hợp đồng và nộp phim. Ứng dụng điện thoại chỉ dành cho người xem.';

class AuthService {
  async login(dto: LoginRequestDto): Promise<ApiResponse<AuthResponseDto>> {
    const trimmedEmail = dto.email.trim().toLowerCase();
    const res = await apiClient.post<AuthResponseDto>(
      API_ROUTES.AUTH.LOGIN,
      { email: trimmedEmail, password: dto.password },
      AUTH_CALL
    );
    return this.acceptSession(res, 'Email hoặc mật khẩu chưa đúng.');
  }

  /**
   * Signs in with a Google ID token in one tap; a new email opens a member account under the
   * Google name. Google sign-in is for members only: the backend refuses staff accounts.
   */
  async googleLogin(dto: GoogleLoginRequestDto): Promise<ApiResponse<AuthResponseDto>> {
    const res = await apiClient.post<AuthResponseDto>(API_ROUTES.AUTH.GOOGLE, dto, AUTH_CALL);
    return this.acceptSession(res, 'Chưa đăng nhập được bằng Google. Thử lại sau ít phút.');
  }

  /**
   * Asks the backend to e-mail a 6-digit reset code. It answers 200 whether or not the account
   * exists (and sends at most one code a minute), so success says nothing about the account.
   */
  async forgotPassword(email: string): Promise<ApiResponse<null>> {
    return apiClient.post<null>(API_ROUTES.AUTH.FORGOT_PASSWORD, { email: email.trim().toLowerCase() }, AUTH_CALL);
  }

  /** Sets a new password with the e-mailed code; the answer is a session, kept like a sign-in. */
  async resetPassword(dto: ResetPasswordRequestDto): Promise<ApiResponse<AuthResponseDto>> {
    const res = await apiClient.post<AuthResponseDto>(
      API_ROUTES.AUTH.RESET_PASSWORD,
      { email: dto.email.trim().toLowerCase(), otp: dto.otp.trim(), newPassword: dto.newPassword },
      AUTH_CALL,
    );
    const fallback = 'Chưa đặt lại được mật khẩu. Thử lại sau ít phút.';
    // Keep the real status (none for a network failure): 401 here means a wrong code, not a bad password.
    if (!res.success) return { ...res, message: res.message || fallback };
    return this.acceptSession(res, fallback);
  }

  /** Keeps a member session; any other role works on the web portal, so its session is ended. */
  private async acceptSession(
    res: ApiResponse<AuthResponseDto>,
    fallbackMessage: string,
  ): Promise<ApiResponse<AuthResponseDto>> {
    const token = res.data?.accessToken || res.data?.token;
    const user = res.data?.user;

    if (res.success && token && user && user.role !== MEMBER_ROLE) {
      // Content Managers, Staff and Admins work on the web portal, a studio on the Studio Web; end the session.
      if (res.data.refreshToken) {
        await apiClient.post(API_ROUTES.AUTH.LOGOUT, { refreshToken: res.data.refreshToken }, AUTH_CALL);
      }
      return {
        success: false,
        data: null as unknown as AuthResponseDto,
        message: user.role === STUDIO_ROLE ? STUDIO_ON_MOBILE_MESSAGE : STAFF_ON_MOBILE_MESSAGE,
        statusCode: 403,
      };
    }

    if (res.success && token && user) {
      await apiClient.saveSession({ accessToken: token, refreshToken: res.data.refreshToken });
      await storage.set(STORAGE_KEYS.USER_DATA, user);
      return { ...res, data: { ...res.data, accessToken: token, token, user } };
    }

    return {
      success: false,
      data: null as unknown as AuthResponseDto,
      message: res.message || fallbackMessage,
      statusCode: res.statusCode || 401,
      reason: res.reason,
    };
  }

  async register(dto: RegisterRequestDto): Promise<ApiResponse<AuthResponseDto>> {
    const trimmedEmail = dto.email.trim().toLowerCase();
    const fullName = (dto.fullName || dto.name || '').trim();
    const dateOfBirth = dto.dateOfBirth.trim();
    const res = await apiClient.post<AuthResponseDto>(
      API_ROUTES.AUTH.REGISTER,
      { email: trimmedEmail, password: dto.password, fullName, dateOfBirth, acceptedTerms: dto.acceptedTerms },
      AUTH_CALL
    );

    if (res.success) {
      return this.acceptSession(res, 'Chưa tạo được tài khoản. Thử lại sau ít phút.');
    }

    return {
      success: false,
      data: null as unknown as AuthResponseDto,
      message: res.message || 'Chưa tạo được tài khoản. Thử lại sau ít phút.',
      statusCode: res.statusCode || 400,
    };
  }

  async getProfile(): Promise<ApiResponse<UserProfile>> {
    const res = await apiClient.get<ProfileDto>(API_ROUTES.AUTH.PROFILE);
    return { ...res, data: res.success ? adaptUserProfile(res.data) : (null as unknown as UserProfile) };
  }

  /** PATCH /auth/me: the member edits their name, phone number and birthday (BR-54 keeps the 18+ rule). */
  async updateProfile(dto: UpdateProfileRequestDto): Promise<ApiResponse<UserProfile>> {
    const res = await apiClient.patch<ProfileDto>(API_ROUTES.AUTH.PROFILE, dto);
    return { ...res, data: res.success ? adaptUserProfile(res.data) : (null as unknown as UserProfile) };
  }

  /**
   * POST /auth/me/password: every other session is signed out and the answer is a fresh session for this
   * device, kept like a sign-in so the member stays signed in here.
   */
  async changePassword(dto: ChangePasswordRequestDto): Promise<ApiResponse<AuthResponseDto>> {
    // An expiring access token is refreshed first; a 401 afterwards means a wrong current password, never retried.
    const res = await apiClient.post<AuthResponseDto>(API_ROUTES.AUTH.CHANGE_PASSWORD, dto, { noRetryOn401: true });
    if (!res.success) return res;
    const token = res.data?.accessToken || res.data?.token;
    if (token) await apiClient.saveSession({ accessToken: token, refreshToken: res.data.refreshToken });
    return res;
  }

  /** Revokes the refresh token on the backend, then forgets the local session either way. */
  async logout(): Promise<void> {
    const refreshToken = await storage.getString(STORAGE_KEYS.REFRESH_TOKEN, '');
    if (refreshToken) {
      await apiClient.post(API_ROUTES.AUTH.LOGOUT, { refreshToken }, AUTH_CALL);
    }
    await apiClient.clearSession();
  }
}

export const authService = new AuthService();
