import { recommendationService } from '../services/recommendationService';
import { apiClient } from '../services/apiClient';

describe('recommendationService (BR-68, real BE data)', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('maps the BE rows to movie cards without the AI reason line', async () => {
    const get = jest.spyOn(apiClient, 'get').mockResolvedValue({
      success: true,
      statusCode: 200,
      data: [{ movieId: 'm1', title: 'Phim A', posterUrl: 'p.jpg', ageRating: 'T18', score: 0.83, source: 'after', reason: 'Vì bạn vừa xem "X"' }],
    });
    const res = await recommendationService.afterWatching('x');
    expect(get).toHaveBeenCalledWith('/recommendations/after/x');
    expect(res.data[0]).toMatchObject({ id: 'm1', title: 'Phim A', posterUrl: 'p.jpg', matchScore: 83, description: '' });
    // "Hợp gu…" / "Đang thịnh hành…" never show under the title (owner, 2026-12-01).
    expect(res.data[0].recommendReason).toBeUndefined();
  });

  it('calls the similar endpoint and is empty on failure', async () => {
    const get = jest.spyOn(apiClient, 'get').mockResolvedValue({ success: false, statusCode: 500, data: null });
    await expect(recommendationService.similar('m9')).resolves.toMatchObject({ data: [] });
    expect(get.mock.calls.map((c) => c[0])).toEqual(['/recommendations/similar/m9']);
  });
});
