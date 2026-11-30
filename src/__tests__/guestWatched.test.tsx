import { accountRoutes, api, mockRouter, sessionReply, settle, signIn } from './system/support/harness';
import { act } from '@testing-library/react-native';
import { aiLabels, episodePlayer, playEpisode, playTo } from './system/support/watch';
import { addWatchedMovie, MAX_GUEST_WATCHED } from '../lib/guestWatched';
import { homeSections, continueCaption, continueEpisodeOf, type HomeFeed } from '../lib/homeSections';
import { homeFeedService } from '../services/homeFeedService';
import { useGuestWatchStore, useSessionStore } from '../store';
import type { ContinueWatchingDto } from '../types/homeFeed';

const pick = (movieId: string) => ({ movieId, title: movieId, posterUrl: null, score: 0.5, source: 'trending' as const, reason: null });

describe('addWatchedMovie', () => {
  it('puts the film first, keeps one copy and the newest 20', () => {
    expect(addWatchedMovie(['a', 'b'], 'b')).toEqual(['b', 'a']);
    expect(addWatchedMovie(['a'], ' ')).toEqual(['a']);
    const full = Array.from({ length: MAX_GUEST_WATCHED }, (_, i) => `m${i}`);
    const next = addWatchedMovie(full, 'new');
    expect(next).toHaveLength(MAX_GUEST_WATCHED);
    expect(next[0]).toBe('new');
    expect(next).not.toContain(`m${MAX_GUEST_WATCHED - 1}`);
  });
});

describe('homeSections', () => {
  const stopped: ContinueWatchingDto = { movieId: 'c1', title: 'C', episodeId: 'e7', episodeNumber: 2, positionSeconds: 60, durationSeconds: null };
  const member: HomeFeed = { kind: 'member', recommendedForYou: [pick('f1')], trendingMovies: [pick('t1')], continueWatching: [stopped] };

  it('orders a member feed and drops empty sections', () => {
    expect(homeSections(member).map((s) => s.key)).toEqual(['continue', 'forYou', 'trending']);
    expect(homeSections({ ...member, continueWatching: [], trendingMovies: [] }).map((s) => s.key)).toEqual(['forYou']);
    expect(homeSections(null)).toEqual([]);
  });

  it('gives a Guest trending, then similar only when the BE sends it', () => {
    expect(homeSections({ kind: 'guest', trendingMovies: [pick('t1')], similarMovies: [] }).map((s) => s.title)).toEqual(['Đang trending']);
    expect(homeSections({ kind: 'guest', trendingMovies: [pick('t1')], similarMovies: [pick('s1')] }).map((s) => s.title)).toEqual([
      'Đang trending',
      'Phim tương tự',
    ]);
  });

  it('captions and reopens a "Đang xem dở" film on its episode', () => {
    expect(continueCaption(stopped)).toBe('Tập 2');
    expect(continueCaption({ ...stopped, positionSeconds: 600, durationSeconds: 1500 })).toBe('Tập 2 · còn 15 phút');
    expect(continueEpisodeOf(member, 'c1')).toBe('e7');
    expect(continueEpisodeOf(member, 'x')).toBeUndefined();
  });
});

describe('homeFeedService.guest', () => {
  it('sends at most 20 ids', async () => {
    api.on('GET /home-feed/guest', { status: 200, body: { data: { trendingMovies: [], similarMovies: [] } } });
    await homeFeedService.guest(Array.from({ length: 25 }, (_, i) => `m${i}`));
    expect(api.called('GET /home-feed/guest')[0].query.get('watched')?.split(',')).toHaveLength(20);
  });
});

describe('a Guest film counts as watched at the end of an episode', () => {
  it('remembers the film at 90 % of the episode, not before, and keeps the AI label on', async () => {
    await playEpisode();
    const player = episodePlayer();
    await playTo(player, 1000);
    expect(useGuestWatchStore.getState().movieIds).toEqual([]);
    await playTo(player, 1080);
    expect(useGuestWatchStore.getState().movieIds).toEqual(['m-1']);
    expect(aiLabels().length).toBeGreaterThan(0);
  });

  it('remembers it when the episode plays to its end', async () => {
    await playEpisode();
    await act(() => episodePlayer().emit('playToEnd'));
    expect(useGuestWatchStore.getState().movieIds).toEqual(['m-1']);
  });

  it('keeps nothing on the phone for a member', async () => {
    await signIn();
    accountRoutes();
    await playEpisode();
    await act(() => episodePlayer().emit('playToEnd'));
    expect(useGuestWatchStore.getState().movieIds).toEqual([]);
    expect(mockRouter.push).not.toHaveBeenCalledWith('/genres');
  });

  it('forgets the Guest list once the viewer signs in', async () => {
    await act(() => useGuestWatchStore.getState().remember('m-1'));
    api.on('POST /auth/login', sessionReply());
    accountRoutes();
    await act(async () => {
      await useSessionStore.getState().login('lan.anh@example.com', 'Matkhau123');
    });
    await settle();
    expect(useGuestWatchStore.getState().movieIds).toEqual([]);
  });
});
