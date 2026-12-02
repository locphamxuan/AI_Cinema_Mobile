import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ParticipantsPanel } from '../components/watchParty/ParticipantsPanel';
import { useSessionStore } from '../store';

const texts = (tree: ReactTestRenderer) =>
  tree.root
    .findAll((n) => String(n.type) === 'Text')
    .map((n) => n.children.filter((c) => typeof c === 'string').join(''));

describe('ParticipantsPanel', () => {
  beforeEach(() => useSessionStore.setState({ user: { id: 'me' } } as never));

  it('marks whoever holds the Host seat, whatever the last sync said', async () => {
    let tree!: ReactTestRenderer;
    await act(async () => {
      tree = create(
        <ParticipantsPanel
          participants={[
            { userId: 'h', fullName: 'Lộc' },
            { userId: 'me', fullName: 'Bảo' },
          ]}
          hostUserId="h"
        />,
      );
    });
    const shown = texts(tree);
    expect(shown).toContain('Đang xem cùng (2/4 người)');
    expect(shown).toContain('Chủ phòng');
    expect(shown).toContain('Bạn');
    expect(shown).not.toContain('Thành viên');
    act(() => tree.unmount());
  });
});
