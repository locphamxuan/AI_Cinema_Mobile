const mockSaved = { value: null as string | null };
jest.mock('../lib/storage', () => ({
  STORAGE_KEYS: { DEVICE_ID: 'ai_cinema_device_id' },
  storage: {
    getString: jest.fn(async () => mockSaved.value),
    set: jest.fn(async (_key: string, value: string) => {
      mockSaved.value = value;
    }),
  },
}));
jest.mock('expo-constants', () => ({ __esModule: true, default: { deviceName: 'Pixel' } }));

/** A fresh copy of the module after `jest.resetModules()`, typed (no bare `require`). */
const loadDevice = () => jest.requireActual<typeof import('../lib/device')>('../lib/device');

describe('playbackSource (stream URLs are bound to this device)', () => {
  beforeEach(() => {
    jest.resetModules();
    mockSaved.value = null;
  });

  it('loads a stream with no header until the device key is known', () => {
    const { playbackSource } = loadDevice();
    expect(playbackSource('https://api/x.m3u8')).toEqual({ uri: 'https://api/x.m3u8' });
  });

  it("sends this install's X-Device-Id with every stream once the API client has read it", async () => {
    mockSaved.value = '9b2f4c1e-0000-4000-8000-00000000000d';
    const device = loadDevice();
    await expect(device.deviceKey()).resolves.toBe(mockSaved.value);
    expect(device.playbackSource('https://api/x.m3u8')).toEqual({
      uri: 'https://api/x.m3u8',
      headers: { 'X-Device-Id': '9b2f4c1e-0000-4000-8000-00000000000d' },
    });
  });

  it('creates and keeps one key for the install', async () => {
    const device = loadDevice();
    const first = await device.deviceKey();
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    await expect(device.deviceKey()).resolves.toBe(first);
    expect(device.knownDeviceKey()).toBe(first);
  });
});
