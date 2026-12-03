import { onDeviceSignedOut, registerThisDevice } from '../lib/thisDevice';
const mockClearSession = jest.fn(async () => undefined);
const mockRegister = jest.fn();
const mockSignOut = jest.fn();
const mockShowDialog = jest.fn();
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('../services/apiClient', () => ({ apiClient: { clearSession: () => mockClearSession() } }));
jest.mock('../services/deviceService', () => ({ deviceService: { register: () => mockRegister() } }));
jest.mock('../store/sessionStore', () => ({ signOutEverywhere: () => mockSignOut() }));
jest.mock('../lib/dialog', () => ({ showDialog: (...args: unknown[]) => mockShowDialog(...args) }));
jest.mock('../lib/device', () => ({ deviceKey: async () => 'key-b' }));


beforeEach(() => jest.clearAllMocks());

describe('this device (MF-4: removing a phone signs it out)', () => {
  it('signs out only the phone the removal names', async () => {
    await onDeviceSignedOut({ deviceKey: 'key-a' });
    expect(mockSignOut).not.toHaveBeenCalled();
    await onDeviceSignedOut({ deviceKey: 'key-b' });
    expect(mockClearSession).toHaveBeenCalled();
    expect(mockSignOut).toHaveBeenCalled();
    expect(mockShowDialog).toHaveBeenCalledWith('Thiết bị đã bị gỡ', expect.any(String));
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
  });
});
