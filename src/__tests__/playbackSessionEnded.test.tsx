import React from 'react';
import { act, render } from '@testing-library/react-native';
import type { VideoPlayer } from 'expo-video';
import { usePlaybackSession } from '../hooks/usePlaybackSession';
import { playbackService } from '../services/playbackService';
import type { StreamingSession } from '../types/playback';

jest.mock('../services/playbackService', () => ({
  playbackService: { heartbeat: jest.fn(), stop: jest.fn(async () => ({ success: true })), complete: jest.fn() },
}));
jest.mock('../lib/playerSafe', () => ({ onLivePlayer: (fn: () => void) => fn() }));

function fakePlayer() {
  return { playing: true, currentTime: 0, pause: jest.fn(), addListener: () => ({ remove: () => undefined }) };
}

function Probe({ player, onStopped }: { player: ReturnType<typeof fakePlayer>; onStopped: (m: string) => void }) {
  usePlaybackSession(player as unknown as VideoPlayer, { sessionId: 's-1', stream: { durationSeconds: 600 } } as StreamingSession, 30, onStopped);
  return null;
}

describe('usePlaybackSession when the BE ended the stream (device removed / ended on another phone)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('pauses, tells the screen and sends no stop of its own', async () => {
    jest.mocked(playbackService.heartbeat).mockResolvedValue({
      success: false,
      data: null as never,
      reason: 'SESSION_NOT_ACTIVE',
      message: 'Phiên đã kết thúc',
    });
    const player = fakePlayer();
    const onStopped = jest.fn();
    const view = await render(<Probe player={player} onStopped={onStopped} />);
    await act(async () => {
      jest.advanceTimersByTime(3_000);
    });
    expect(player.pause).toHaveBeenCalled();
    expect(onStopped).toHaveBeenCalledWith('Phiên đã kết thúc');
    await view.unmount();
    expect(playbackService.stop).not.toHaveBeenCalled();
  });
});
