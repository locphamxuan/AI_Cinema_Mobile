import { onLivePlayer } from '../lib/playerSafe';
import { useEffect, useRef, useState } from 'react';
import type { VideoPlayer } from 'expo-video';
import { resumePointOf } from '../lib/playback';
import { playbackService } from '../services/playbackService';
import type { StreamingSession } from '../types/playback';
import { seekPlayer } from '../lib/playerControl';

/** The BE expects a beat every 10-15s and closes a silent session, paused or not. */
const HEARTBEAT_SECONDS = 15;
/** The first beat comes early, so the device list shows where the episode is soon after it starts. */
const FIRST_BEAT_SECONDS = 3;
/** Answers that mean the BE closed this stream: ended on another phone, the device removed, a lost slot or access. */
const ENDED_ELSEWHERE = new Set(['SESSION_NOT_ACTIVE', 'CONCURRENT_LIMIT_REACHED', 'PLAYBACK_ACCESS_REVOKED']);
const ENDED_MESSAGE = 'Phiên xem đã kết thúc (dừng trên thiết bị khác, máy bị gỡ hoặc đã hết suất xem cùng lúc).';

/**
 * Main Flow 3 inside the player: beats while the episode plays, completes the session at the end
 * and stops it when the viewer leaves. `currentTime` is the player clock the controls already read.
 */
export function usePlaybackSession(
  player: VideoPlayer,
  session: StreamingSession | undefined,
  currentTime: number,
  /** Told when the BE closed the stream; the player is already paused. */
  onStopped?: (message: string) => void,
) {
  const [resumeAt, setResumeAt] = useState(() => (session ? resumePointOf(session) : null));
  const finished = useRef(false);
  const position = useRef(0);
  const sessionId = session?.sessionId;
  const stopped = useRef(onStopped);
  useEffect(() => {
    stopped.current = onStopped;
  });

  // Declared first so the effects below already read this render's position.
  useEffect(() => {
    position.current = Math.floor(currentTime);
  }, [currentTime]);

  // Heartbeat, completion at the end and stop on leave.
  useEffect(() => {
    if (!sessionId) return;
    // Counts the seconds that really played; a pause beats with 0 so it neither expires nor earns.
    let seconds = 0;
    let watched = 0;
    let beaten = false;
    const beat = () => {
      const credit = watched;
      seconds = 0;
      watched = 0;
      beaten = true;
      void playbackService.heartbeat(sessionId, position.current, credit).then((res) => {
        if (res.success || finished.current || !ENDED_ELSEWHERE.has(res.reason ?? '')) return;
        // The stream is over server side: no stop call, the player pauses and the screen explains why.
        finished.current = true;
        onLivePlayer(() => player.pause());
        stopped.current?.(res.message || ENDED_MESSAGE);
      });
    };
    const tick = setInterval(() => {
      if (finished.current) return;
      onLivePlayer(() => {
        if (player.playing) watched += 1;
      });
      seconds += 1;
      if (seconds >= HEARTBEAT_SECONDS || (!beaten && seconds >= FIRST_BEAT_SECONDS)) beat();
    }, 1000);
    // Play / pause beats at once: the device list shows the right position, and a pause starts the slot's release.
    const toggled = player.addListener('playingChange', () => {
      if (!finished.current && seconds > 0) beat();
    });
    const ended = player.addListener('playToEnd', () => {
      if (finished.current) return;
      finished.current = true;
      void playbackService.complete(sessionId, position.current);
    });
    return () => {
      clearInterval(tick);
      ended.remove();
      toggled.remove();
      if (!finished.current) void playbackService.stop(sessionId, position.current);
    };
  }, [player, sessionId]);

  const answerResume = (resume: boolean) => {
    if (resume && resumeAt !== null) seekPlayer(player, resumeAt);
    setResumeAt(null);
  };

  return { resumeAt, answerResume };
}
