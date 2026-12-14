import { useCallback, useRef, useState } from 'react';
import type { LayoutChangeEvent, ScrollView } from 'react-native';

/** Space kept above the pinned prompt, and the vertical padding of the message list below it. */
const TOP_GAP = 12;
const LIST_PADDING = 14;

/**
 * Where the chat scrolls. After the member asks the AI, the new prompt moves to the top of the list and the answer
 * fills the space under it; a long answer is then read from its start. Otherwise (history, Staff) the list follows
 * its last message.
 */
export function usePinnedPrompt(enabled: boolean) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [asked, setAsked] = useState(false);
  const [viewport, setViewport] = useState(0);
  /** Where the list was last moved to: a growing answer lays the turn out again, but must not scroll it again. */
  const pinnedAt = useRef<number | null>(null);
  const pinned = asked && enabled;

  const pin = useCallback(() => {
    pinnedAt.current = null;
    setAsked(true);
  }, []);
  const unpin = useCallback(() => setAsked(false), []);

  const onListLayout = (e: LayoutChangeEvent) => setViewport(e.nativeEvent.layout.height);
  const onContentSizeChange = () => {
    if (!pinned) scrollRef.current?.scrollToEnd({ animated: true });
  };
  const onTurnLayout = (e: LayoutChangeEvent) => {
    const { y } = e.nativeEvent.layout;
    if (pinnedAt.current === y) return;
    pinnedAt.current = y;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - TOP_GAP), animated: true });
  };

  /** The last turn is at least this tall, so even a short answer leaves room for the prompt to reach the top. */
  const turn = pinned ? { minHeight: Math.max(0, viewport - TOP_GAP - LIST_PADDING), onLayout: onTurnLayout } : undefined;
  return { scrollRef, pinned, pin, unpin, onListLayout, onContentSizeChange, turn };
}
