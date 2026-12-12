import { onDeviceSignedOut, registerThisDevice, signOutRemovedDevice } from '../lib/thisDevice';
const mockClearSession = jest.fn(async () => undefined);
const mockRegister = jest.fn();
const mockSignOut = jest.fn();
const mockShowDialog = jest.fn();
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('../services/apiClient', () => ({ apiClient: { clearSession: () => mockClearSession() } }));
jest.mock('../services/deviceService', () => ({ deviceService: { register: () => mockRegister() } }));
let mockSignedIn = true;
jest.mock('../store/sessionStore', () => ({
  signOutEverywhere: () => mockSignOut(),
  useSessionStore: { getState: () => ({ isAuthenticated: mockSignedIn }) },
}));
jest.mock('../lib/dialog', () => ({ showDialog: (...args: unknown[]) => mockShowDialog(...args) }));
jest.mock('../lib/device', () => ({ deviceKey: async () => 'key-b' }));


beforeEach(() => {
  jest.clearAllMocks();
  mockSignedIn = true;
});

describe('this device (MF-4: removing a phone signs it out)', () => {
  it('signs out only the phone the removal names', async () => {
    await onDeviceSignedOut({ deviceKey: 'key-a' });
    expect(mockSignOut).not.toHaveBeenCalled();
    await onDeviceSignedOut({ deviceKey: 'key-b', byAdmin: false });
    expect(mockClearSession).toHaveBeenCalled();
    expect(mockSignOut).toHaveBeenCalled();
    expect(mockShowDialog).toHaveBeenCalledWith('Thiết bị đã bị gỡ', expect.stringContaining('trên một thiết bị khác'));
  });

  it('signs out and tells the member once when the event and refused calls come together', async () => {
    mockSignOut.mockImplementationOnce(() => {
      mockSignedIn = false;
    });
    await Promise.all([signOutRemovedDevice(), signOutRemovedDevice(), onDeviceSignedOut({ deviceKey: 'key-b' })]);
    await signOutRemovedDevice();
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(mockShowDialog).toHaveBeenCalledTimes(1);
  });

  it('says so when an Admin removed the phone', async () => {
    await onDeviceSignedOut({ deviceKey: 'key-b', byAdmin: true });
    expect(mockSignOut).toHaveBeenCalled();
    expect(mockShowDialog).toHaveBeenCalledWith('Thiết bị đã bị gỡ', expect.stringContaining('Quản trị viên đã gỡ máy này'));
  });

  it('registers the phone at sign-in, signs out a removed phone or one over the plan limit', async () => {
    mockRegister.mockResolvedValueOnce({ success: true, data: { deviceId: 'd-1' } });
    await registerThisDevice();
    expect(mockSignOut).not.toHaveBeenCalled();

    mockRegister.mockResolvedValueOnce({ success: false, reason: 'DEVICE_SIGNED_OUT' });
    await registerThisDevice();
    expect(mockSignOut).toHaveBeenCalledTimes(1);

    mockRegister.mockResolvedValueOnce({ success: false, reason: 'DEVICE_LIMIT_REACHED' });
    await registerThisDevice();
    expect(mockSignOut).toHaveBeenCalledTimes(2);
    expect(mockShowDialog).toHaveBeenLastCalledWith('Đã đủ số thiết bị đăng ký', expect.stringContaining('đạt đủ số thiết bị'));

    mockRegister.mockResolvedValueOnce({ success: false, reason: 'DEVICE_CHANGE_LIMIT_REACHED' });
    await registerThisDevice();
    expect(mockSignOut).toHaveBeenCalledTimes(3);
    expect(mockShowDialog).toHaveBeenLastCalledWith('Không thêm được thiết bị mới', expect.stringContaining('30 ngày qua'));

    // Any other failure (e.g. offline) keeps the member signed in.
    mockRegister.mockResolvedValueOnce({ success: false, reason: undefined });
    await registerThisDevice();
    expect(mockSignOut).toHaveBeenCalledTimes(3);
  });
});
