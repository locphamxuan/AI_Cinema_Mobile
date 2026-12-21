import { apiClient } from '../services/apiClient';
import { engagementService } from '../services/engagementService';

const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64').replace(/=+$/, '');
const token = (name: string, exp: number) => `${b64({ alg: 'HS256' })}.${b64({ exp, name })}.s`;
const LATER = Math.floor(Date.now() / 1000) + 3600;
const VTT = 'WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nXin chào\n';

function respond(status: number, body = '') {
  return { ok: status < 400, status, text: async () => body, json: async () => JSON.parse(body || '{}') } as Response;
}
const pathOf = (url: unknown) => new URL(String(url), 'http://x').pathname.replace(/^\/api/, '');
const authOf = (init?: RequestInit) => (init?.headers as Record<string, string> | undefined)?.Authorization ?? '';

afterEach(async () => {
  jest.restoreAllMocks();
  await apiClient.clearSession();
});

// 21/12/2026: GET /subtitles/:id became sign-in only, but the app read it with a bare fetch, so no film showed subtitles.
describe('subtitle files are read with the member token', () => {
  it('sends the access token when reading a WebVTT track', async () => {
    const access = token('a1', LATER);
    await apiClient.saveSession({ accessToken: access, refreshToken: 'r1' });
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue(respond(200, VTT));

    await expect(engagementService.subtitleText('sub-1')).resolves.toBe(VTT);
    const [url, init] = fetchMock.mock.calls[0];
    expect(pathOf(url)).toBe('/subtitles/sub-1');
    expect(authOf(init)).toBe(`Bearer ${access}`);
  });

  it('refreshes a refused token once and reads the track again', async () => {
    await apiClient.saveSession({ accessToken: token('old', LATER), refreshToken: 'r1' });
    const renewed = token('new', LATER);
    const fetchMock = jest.spyOn(global, 'fetch').mockImplementation(async (url, init) => {
      if (pathOf(url) === '/auth/refresh') return respond(200, JSON.stringify({ accessToken: renewed, refreshToken: 'r2' }));
      return authOf(init) === `Bearer ${renewed}` ? respond(200, VTT) : respond(401, '{}');
    });

    await expect(engagementService.subtitleText('sub-1')).resolves.toBe(VTT);
    expect(fetchMock.mock.calls.map(([url]) => pathOf(url))).toEqual(['/subtitles/sub-1', '/auth/refresh', '/subtitles/sub-1']);
  });

  it('gives null when the track cannot be read', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(respond(404));
    await expect(engagementService.subtitleText('sub-9')).resolves.toBeNull();
  });
});
