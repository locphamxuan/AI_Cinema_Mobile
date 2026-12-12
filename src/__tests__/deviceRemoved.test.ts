import { apiClient } from '../services/apiClient';

const answer = (status: number, body: unknown) => {
  const make = (): Response =>
    ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body), clone: make }) as unknown as Response;
  return make();
};

afterEach(() => jest.restoreAllMocks());

describe('a call refused because this phone was removed (MF-4)', () => {
  it('reports the removal without trying to refresh the session', async () => {
    const removed = jest.fn();
    apiClient.onDeviceRemoved(removed);
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockImplementation(async () => answer(401, { error: { details: { reason: 'DEVICE_SIGNED_OUT' } } }));

    const res = await apiClient.get('/notifications/unread-count');

    expect(removed).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(res).toMatchObject({ success: false, statusCode: 401, reason: 'DEVICE_SIGNED_OUT' });
  });

  it('leaves any other 401 to the session refresh', async () => {
    const removed = jest.fn();
    apiClient.onDeviceRemoved(removed);
    jest.spyOn(global, 'fetch').mockImplementation(async () => answer(401, { message: 'Invalid or expired token' }));
    await apiClient.get('/notifications/unread-count');
    expect(removed).not.toHaveBeenCalled();
  });
});
