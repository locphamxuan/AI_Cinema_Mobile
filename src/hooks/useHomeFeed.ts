import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { homeFeedService } from '../services/homeFeedService';
import type { HomeFeed } from '../lib/homeSections';

type Result = { viewer: string; feed: HomeFeed | null; error: string | null };

const LOAD_ERROR = 'Chưa tải được trang chủ. Kiểm tra mạng rồi thử lại.';

/**
 * Home's sections, always from GET /home-feed (sign-in required since 2026-12-01). Nothing is built from the catalog
 * on the phone, so T18 never reaches a member under 18. Another account on screen never sees the previous one's feed,
 * and the feed is read again each time Home comes back into view (after watching something, it moves).
 */
export function useHomeFeed(isAuthenticated: boolean, userId: string | undefined) {
  const viewer = isAuthenticated ? `member:${userId ?? ''}` : '';
  const [result, setResult] = useState<Result | null>(null);
  // Answers for a viewer that is no longer the one on screen are thrown away.
  const viewerRef = useRef(viewer);
  useEffect(() => {
    viewerRef.current = viewer;
  }, [viewer]);
  const shown = result && result.viewer === viewer ? result : null;

  const load = useCallback(async () => {
    const asked = viewer;
    if (!asked) return;
    const feed = await homeFeedService.member();
    if (viewerRef.current !== asked) return;
    setResult({ viewer: asked, feed: feed.success ? feed.data : null, error: feed.success ? null : feed.message || LOAD_ERROR });
  }, [viewer]);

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
