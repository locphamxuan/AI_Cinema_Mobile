import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ROOM_EVENT, useWatchRoomSocket } from '../hooks/useWatchRoomSocket';

type Handler = (payload?: unknown) => void;
const mockHandlers = new Map<string, Handler>();
const mockEmit = jest.fn();
jest.mock('socket.io-client', () => ({
  io: () => ({
    on: (event: string, fn: Handler) => mockHandlers.set(event, fn),
    emit: (...args: unknown[]) => mockEmit(...args),
    removeAllListeners: jest.fn(),
    disconnect: jest.fn(),
  }),
}));

const probe: { hook?: ReturnType<typeof useWatchRoomSocket> } = {};
const keep = (hook: ReturnType<typeof useWatchRoomSocket>) => {
  probe.hook = hook;
};
function Probe() {
  keep(useWatchRoomSocket('r1'));
  return null;
}

const fire = (event: string, payload?: unknown) =>
  act(() => {
    mockHandlers.get(event)?.(payload);
  });

describe('useWatchRoomSocket shared screen (BR-60)', () => {
  let root: ReactTestRenderer;
  beforeEach(async () => {
    mockHandlers.clear();
    mockEmit.mockClear();
    await act(async () => {
      root = create(<Probe />);
    });
  });
  afterEach(() => act(() => root.unmount()));

  it('asks for the room screen once joined and catches up on quality and chat', () => {
    fire(ROOM_EVENT.JOINED, { room: { id: 'r1', hostUserId: 'h', participantCount: 2 } });
    expect(mockEmit).toHaveBeenCalledWith(ROOM_EVENT.SCREEN_STATE, { roomId: 'r1' });
    const chat = [{ id: '1', userId: 'h', fullName: 'Host', text: 'hi', sentAt: 1 }];
    fire(ROOM_EVENT.SCREEN, { quality: '720p', chat });
    expect(probe.hook!.live).toMatchObject({ quality: '720p', chat });
  });

  it('appends chat lines, explains a refused one, and sends with the room id', () => {
    fire(ROOM_EVENT.CHAT_MESSAGE, { id: '2', userId: 'm', fullName: 'Bình', text: 'xin chào', sentAt: 2 });
    expect(probe.hook!.live.chat.map((m) => m.text)).toEqual(['xin chào']);
    fire(ROOM_EVENT.CHAT_REJECTED, { reason: 'RATE_LIMITED' });
    expect(probe.hook!.live.notice).toContain('nhanh quá');
    act(() => {
      probe.hook!.sendChat('hello');
    });
    expect(mockEmit).toHaveBeenCalledWith(ROOM_EVENT.CHAT, { roomId: 'r1', text: 'hello' });
  });

  it('follows the Host quality and sends the Host pick with the room id', () => {
    fire(ROOM_EVENT.QUALITY_CHANGED, { quality: '480p' });
    expect(probe.hook!.live.quality).toBe('480p');
    act(() => {
      probe.hook!.sendQuality('1080p');
    });
    expect(mockEmit).toHaveBeenCalledWith(ROOM_EVENT.QUALITY, { roomId: 'r1', quality: '1080p' });
  });

  it('follows the room speed from the snapshot and the Host, and sends a new Host pick', () => {
    fire(ROOM_EVENT.SCREEN, { quality: 'auto', rate: 1.25, chat: [] });
    expect(probe.hook!.live.rate).toBe(1.25);
    fire(ROOM_EVENT.RATE_CHANGED, { rate: 2 });
    expect(probe.hook!.live.rate).toBe(2);
    act(() => {
      probe.hook!.sendRate(0.75);
    });
    expect(mockEmit).toHaveBeenCalledWith(ROOM_EVENT.RATE, { roomId: 'r1', rate: 0.75 });
  });

  it('keeps the count the BE sends and drops "everyone left" once someone comes back', () => {
    fire(ROOM_EVENT.LAST_ONE_LEFT);
    expect(probe.hook!.live.notice).toContain('đã rời phòng');
    fire(ROOM_EVENT.PARTICIPANT_JOINED, { userId: 'm', count: 2 });
    expect(probe.hook!.live).toMatchObject({ participantCount: 2, notice: null });
    fire(ROOM_EVENT.PARTICIPANT_LEFT, { userId: 'm', count: 1 });
    expect(probe.hook!.live.participantCount).toBe(1);
  });
});
