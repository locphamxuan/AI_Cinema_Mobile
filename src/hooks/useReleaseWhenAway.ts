import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * Lets the stream go as soon as the viewer is not watching (BR-34: only a playing stream holds a slot): another screen
 * pushed over the player, or the app sent to the background. `release` drops the session; the player's own cleanup
 * stops it at its position, and pressing play again opens a new one that resumes there.
 */
export function useReleaseWhenAway(release: () => void) {
  const latest = useRef(release);
  useEffect(() => {
    latest.current = release;
  });
  useFocusEffect(useCallback(() => () => latest.current(), []));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') latest.current();
    });
    return () => sub.remove();
  }, []);
}
