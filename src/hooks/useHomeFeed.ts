import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { homeFeedService } from '../services/homeFeedService';
import { useGuestWatchStore } from '../store/guestWatchStore';
import type { HomeFeed } from '../lib/homeSections';

type Result = { viewer: string; feed: HomeFeed | null; error: string | null };

const LOAD_ERROR = 'Chưa tải được trang chủ. Kiểm tra mạng rồi thử lại.';

/**
 * Home's sections, always from the BE: GET /home-feed for a Member, GET /home-feed/guest with the films watched on
 * this device for a Guest. Nothing is built from the catalog on the phone, so T18 never reaches a Guest or a member
 * under 18. Another account on screen never sees the previous one's feed, and the feed is read again each time Home
 * comes back into view (after watching something, it moves).
 */
export function useHomeFeed(isAuthenticated: boolean, userId: string | undefined) {
  const watched = useGuestWatchStore((s) => s.movieIds);
  const watchedKey = isAuthenticated ? '' : watched.join(',');
  const viewer = isAuthenticated ? `member:${userId ?? ''}` : `guest:${watchedKey}`;
  const [result, setResult] = useState<Result | null>(null);
  // Answers for a viewer that is no longer the one on screen are thrown away.
  const viewerRef = useRef(viewer);
  useEffect(() => {
    viewerRef.current = viewer;
  }, [viewer]);
  const current = result && result.viewer === viewer ? result : null;
  // While a Guest's list changes, the previous feed stays on screen rather than a blank page.
  const shown = current ?? (result && !isAuthenticated && result.viewer.startsWith('guest:') ? result : null);

  const load = useCallback(async () => {
    const asked = viewer;
    const feed: { success: boolean; message?: string; data: HomeFeed } = isAuthenticated
      ? await homeFeedService.member().then((res) => ({ ...res, data: { kind: 'member' as const, ...res.data } }))
      : await homeFeedService.guest(watchedKey ? watchedKey.split(',') : []).then((res) => ({ ...res, data: { kind: 'guest' as const, ...res.data } }));
    if (viewerRef.current !== asked) return;
    setResult({ viewer: asked, feed: feed.success ? feed.data : null, error: feed.success ? null : feed.message || LOAD_ERROR });
  }, [isAuthenticated, viewer, watchedKey]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return {
    feed: shown?.feed ?? null,
    loading: shown === null,
    error: shown?.error ?? null,
    reload: load,
  };
}
