import { resumePointOf, uuidV4 } from '../lib/playback';
import { playbackService } from '../services/playbackService';
import { extractErrorMessage } from '../services/apiClient';
import { storage, STORAGE_KEYS } from '../lib/storage';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const ok = (body: unknown) => ({ ok: true, status: 200, text: async () => JSON.stringify(body) }) as Response;
const headersOf = (call: unknown[]) => (call[1] as RequestInit).headers as Record<string, string>;

describe('MF-3 playback session', () => {
  beforeEach(() => storage.clear());
  afterEach(() => jest.restoreAllMocks());

  it('opens a member session with the bearer token and the device id of this install (MF-4)', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(ok({ sessionId: 's1' }));
    expect(uuidV4()).toMatch(UUID_V4);

    await storage.set(STORAGE_KEYS.AUTH_TOKEN, 'token');
    await playbackService.openSession('ep-1', 'k1');

    expect(String(fetchMock.mock.calls[0][0])).toContain('/playback/sessions');
    expect(headersOf(fetchMock.mock.calls[0])['X-Guest-Key']).toBeUndefined();
    expect(headersOf(fetchMock.mock.calls[0])['Idempotency-Key']).toBe('k1');
    expect(headersOf(fetchMock.mock.calls[0]).Authorization).toBe('Bearer token');
    expect(headersOf(fetchMock.mock.calls[0])['X-Device-Id']).toMatch(UUID_V4);
    expect(JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))).toEqual({
      episodeId: 'ep-1',
      deviceName: expect.any(String),
      devicePlatform: expect.any(String),
    });
  });

  it('beats with the playhead and the seconds really watched', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(ok({ sessionId: 's1', positionSeconds: 320 }));

    const res = await playbackService.heartbeat('s1', 320, 12);

    expect(String(fetchMock.mock.calls[0][0])).toContain('/playback/sessions/s1/heartbeat');
    expect((fetchMock.mock.calls[0][1] as RequestInit).method).toBe('PATCH');
    expect(JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))).toEqual({ positionSeconds: 320, watchedSeconds: 12 });
    expect(res.data.positionSeconds).toBe(320);
  });

  it('asks about resuming only part-way through the episode', () => {
    const stream = { masterUrl: '', qualities: [], durationSeconds: 1000 };
    expect(resumePointOf({ stream })).toBeNull();
    expect(resumePointOf({ stream, resumePositionSeconds: 320 })).toBe(320);
    expect(resumePointOf({ stream, resumePositionSeconds: 990 })).toBeNull();
  });

  it('explains the stream limit in Vietnamese', () => {
    const body = { error: { message: 'Too many streams', details: { reason: 'CONCURRENT_LIMIT_REACHED' } } };
    expect(extractErrorMessage(body)).toMatch(/nhiều thiết bị/);
  });

  it('explains in Vietnamese that an episode without its AI label cannot play (BR-10)', () => {
    const body = {
      error: { message: 'The episode has no AI label and cannot be played', details: { reason: 'AI_LABEL_MISSING' } },
    };
    expect(extractErrorMessage(body)).toMatch(/chưa có nhãn nội dung AI/);
  });
});
