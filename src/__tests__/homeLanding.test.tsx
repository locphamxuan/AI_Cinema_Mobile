import { accountRoutes, api, beUser, fail, mockRouter, ok, renderApp, settle, signIn } from './system/support/harness';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { movieDto } from './system/support/fixtures';
import HomeScreen from '../../app/(tabs)/index';
import { useGuestWatchStore } from '../store';

const catalog = [movieDto({ id: 'm-old', title: 'Phim Cũ', releaseYear: 2020 }), movieDto({ id: 'm-new', title: 'Phim Mới Ra', releaseYear: 2026 })];
const tab = (name: string) => screen.getByRole('tab', { name });
const pick = (movieId: string, title: string, source = 'hybrid') => ({ movieId, title, ageRating: 'T13', posterUrl: null, score: 0.8, source, reason: null });
const resume = { movieId: 'm-old', title: 'Phim Cũ', ageRating: 'T13', posterUrl: null, episodeId: 'ep-3', episodeNumber: 3, positionSeconds: 300, durationSeconds: 1200 };
/** Section headings on screen, top to bottom. */
const headings = () =>
  screen.queryAllByText(/^(Đang xem dở|Đề xuất dành riêng cho bạn|Đang trending|Phim tương tự)$/).map((node) => node.props.children);

function memberHome(feed: Record<string, unknown>) {
  accountRoutes();
  api.on('GET /movies', ok(catalog));
  api.on('GET /auth/me', ok(beUser()));
  api.on('GET /daily-rewards/status', ok(null));
  api.on('GET /home-feed', ok({ recommendedForYou: [], trendingMovies: [], continueWatching: [], ...feed }));
}

describe('Home for a Member (GET /home-feed)', () => {
  it('shows "Đang xem dở", then "Đề xuất dành riêng cho bạn", then "Đang trending"', async () => {
    await signIn();
    memberHome({ recommendedForYou: [pick('m-a', 'Phim A')], trendingMovies: [pick('m-b', 'Phim B', 'trending')], continueWatching: [resume] });
    await renderApp(<HomeScreen />);
    await settle();
    expect(headings()).toEqual(['Đang xem dở', 'Đề xuất dành riêng cho bạn', 'Đang trending']);
    expect(screen.getByText('Tập 3 · còn 15 phút')).toBeOnTheScreen();
    expect(api.called('GET /home-feed/guest')).toHaveLength(0);
  });

  it('leaves out "Đang xem dở" while the member has watched nothing', async () => {
    await signIn();
    memberHome({ recommendedForYou: [pick('m-a', 'Phim A')], trendingMovies: [pick('m-b', 'Phim B', 'trending')] });
    await renderApp(<HomeScreen />);
    await settle();
    expect(headings()).toEqual(['Đề xuất dành riêng cho bạn', 'Đang trending']);
  });

  it('reopens the episode the member stopped on from "Đang xem dở"', async () => {
    await signIn();
    memberHome({ continueWatching: [resume] });
    await renderApp(<HomeScreen />);
    await settle();
    await fireEvent.press(screen.getByRole('button', { name: 'Phim Cũ' }));
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/watch/[id]', params: { id: 'm-old', episodeId: 'ep-3' } });
  });

  it('opens the movie page from the other sections', async () => {
    await signIn();
    memberHome({ recommendedForYou: [pick('m-a', 'Phim A')] });
    await renderApp(<HomeScreen />);
    await settle();
    await fireEvent.press(screen.getByRole('button', { name: 'Phim A' }));
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/movie/[id]', params: { id: 'm-a' } });
  });

  it('shows the failure with a retry instead of a guessed list', async () => {
    await signIn();
    memberHome({});
    api.on('GET /home-feed', fail(500, 'Internal'), ok({ recommendedForYou: [pick('m-a', 'Phim A')], trendingMovies: [], continueWatching: [] }));
    await renderApp(<HomeScreen />);
    await settle();
    expect(screen.getByText('Hệ thống đang bận. Vui lòng thử lại sau.')).toBeOnTheScreen();
    expect(headings()).toEqual([]);
    await fireEvent.press(screen.getByRole('button', { name: 'Thử lại' }));
    await settle();
    expect(headings()).toEqual(['Đề xuất dành riêng cho bạn']);
  });
});

describe('Home for a Guest (GET /home-feed/guest)', () => {
  it('sends no watched list and shows only "Đang trending" before anything was watched', async () => {
    api.on('GET /movies', ok(catalog));
    api.on('GET /home-feed/guest', ok({ trendingMovies: [pick('m-b', 'Phim B', 'trending')], similarMovies: [] }));
    await renderApp(<HomeScreen />);
    await settle();
    expect(api.called('GET /home-feed/guest')[0].query.get('watched')).toBeNull();
    expect(headings()).toEqual(['Đang trending']);
  });

  it('sends the films watched on the device, newest first, and adds "Phim tương tự" when the BE gives it', async () => {
    await act(() => {
      useGuestWatchStore.getState().remember('m-1');
      useGuestWatchStore.getState().remember('m-2');
    });
    api.on('GET /movies', ok(catalog));
    api.on('GET /home-feed/guest', ok({ trendingMovies: [pick('m-b', 'Phim B', 'trending')], similarMovies: [pick('m-c', 'Phim C', 'similar')] }));
    await renderApp(<HomeScreen />);
    await settle();
    expect(api.called('GET /home-feed/guest')[0].query.get('watched')).toBe('m-2,m-1');
    expect(headings()).toEqual(['Đang trending', 'Phim tương tự']);
  });

  it('reads the feed again when the Guest finishes another film', async () => {
    api.on('GET /movies', ok(catalog));
    api.on('GET /home-feed/guest', ok({ trendingMovies: [pick('m-b', 'Phim B', 'trending')], similarMovies: [] }));
    await renderApp(<HomeScreen />);
    await settle();
    await act(() => useGuestWatchStore.getState().remember('m-9'));
    await settle();
    expect(api.called('GET /home-feed/guest').map((c) => c.query.get('watched'))).toEqual([null, 'm-9']);
    expect(screen.getByText('Đang trending')).toBeOnTheScreen();
  });
});

describe('an empty Home', () => {
  it('offers a button that opens "Phim mới"', async () => {
    await signIn();
    memberHome({});
    await renderApp(<HomeScreen />);
    await settle();
    expect(screen.getByText(/Chưa có phim để đề xuất/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Xem phim mới' }));
    expect(tab('Phim mới').props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByLabelText('Phim Mới Ra')).toBeOnTheScreen();
    expect(screen.getByLabelText('Phim Cũ')).toBeOnTheScreen();
  });

  it('shows no such button when there are picks', async () => {
    await signIn();
    memberHome({ recommendedForYou: [pick('m-old', 'Phim Cũ')] });
    await renderApp(<HomeScreen />);
    await settle();
    expect(screen.getByText('Đề xuất dành riêng cho bạn')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Xem phim mới' })).toBeNull();
  });
});
