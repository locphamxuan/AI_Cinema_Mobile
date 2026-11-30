import { api, ok, settle } from './support/harness';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { granted, streamingSession } from './support/fixtures';
import { episodePlayer, playEpisode, playTo } from './support/watch';

describe('ST-MOB-13 Resume and next episode', () => {
  it('ST-MOB-13 offers to resume where the member stopped', async () => {
    await playEpisode('ep-1', { resumePositionSeconds: 300 });
    expect(screen.getByText('Bạn đã xem tới 5:00')).toBeOnTheScreen();
    await fireEvent.press(screen.getByText('Xem tiếp'));
    expect(episodePlayer().currentTime).toBe(300);
    expect(screen.queryByText('Bạn đã xem tới 5:00')).toBeNull();
  });

  it('ST-MOB-13 completes the finished episode and asks the BE before the next one opens', async () => {
    api.on('POST /playback/sessions/s-ep-1/complete', ok({ status: 'COMPLETED' }));
    await playEpisode('ep-1');
    await playTo(episodePlayer(), 1200);
    await act(() => episodePlayer().emit('playToEnd'));
    await settle();
    expect(api.called('POST /playback/sessions/s-ep-1/complete')).toHaveLength(1);

    api.on('GET /episodes/ep-2/access', ok(granted('ep-2', 'FREE')));
    api.on('POST /playback/sessions', ok(streamingSession('ep-2'), 201));
    const before = api.calls.length;
    await fireEvent.press(screen.getByLabelText(/^Tập 2/));
    await settle();
    const after = api.calls.slice(before).map((c) => `${c.method} ${c.path}`);
    expect(after.indexOf('GET /episodes/ep-2/access')).toBeGreaterThanOrEqual(0);
    expect(after.indexOf('GET /episodes/ep-2/access')).toBeLessThan(after.indexOf('POST /playback/sessions'));
    expect(episodePlayer('ep-2')).toBeDefined();
  });
});
