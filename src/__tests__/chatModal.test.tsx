import React from 'react';
import { Modal, ScrollView, Text, TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ChatModal } from '../components/chat/ChatModal';
import { useSupportChat } from '../hooks/useSupportChat';
import { useSessionStore, useUiStore } from '../store';

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../hooks/useSupportChat', () => ({ useSupportChat: jest.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function chatWith(overrides: Partial<ReturnType<typeof useSupportChat>>) {
  const chat = {
    conversation: { id: 'c1', status: 'RESOLVED' },
    messages: [],
    quickReplies: [],
    loading: false,
    sending: false,
    error: null,
    send: jest.fn(),
    startNew: jest.fn(),
    requestStaff: jest.fn(),
    confirmResolved: jest.fn(),
    refresh: jest.fn(),
    ...overrides,
  };
  jest.mocked(useSupportChat).mockReturnValue(chat as unknown as ReturnType<typeof useSupportChat>);
  return chat;
}

let tree: ReactTestRenderer;
function render() {
  act(() => {
    useSessionStore.setState({ isAuthenticated: true } as never);
    useUiStore.setState({ isChatModalOpen: true } as never);
  });
  act(() => {
    tree = create(<ChatModal />);
  });
  return tree;
}
const press = (label: string) => {
  const node = tree.root.find((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
  act(() => node.props.onPress());
};

afterEach(() => act(() => tree?.unmount()));

describe('ChatModal', () => {
  it('lets the member confirm a case Staff resolved', () => {
    const chat = chatWith({});
    render();
    press('Xác nhận đã giải quyết');
    expect(chat.confirmResolved).toHaveBeenCalled();
  });

  const ask = async (text: string) => {
    act(() => tree.root.findByType(TextInput).props.onChangeText(text));
    await act(async () => tree.root.findByType(TextInput).props.onSubmitEditing());
  };
  const mine = { id: 'm1', senderType: 'MEMBER', content: 'Xin chào', createdAt: '' };
  const turns = () => tree.root.findAll((n) => n.props.testID === 'chat-turn' && typeof n.props.onLayout === 'function');

  it('moves the prompt to the top of the list once, with room for the answer under it', async () => {
    chatWith({ conversation: { id: 'c1', status: 'AI_HANDLING' } as never, messages: [mine] as never, send: jest.fn().mockResolvedValue(true) });
    render();
    expect(turns()).toHaveLength(0);
    const list = tree.root.findAllByType(ScrollView).find((n) => n.props.onContentSizeChange)!;
    act(() => list.props.onLayout({ nativeEvent: { layout: { height: 400 } } }));
    await ask('Xin chào');
    expect(tree.root.findByType(TextInput).props.value).toBe('');
    expect(turns()[0].props.style).toContainEqual({ minHeight: 374 });
    const scrollTo = jest.spyOn(list.instance, 'scrollTo').mockImplementation(() => undefined);
    const layout = { nativeEvent: { layout: { y: 212 } } };
    act(() => turns()[0].props.onLayout(layout));
    act(() => turns()[0].props.onLayout(layout));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 200, animated: true });
  });

  it('gives the prompt back when it was not sent, and does not pin while Staff handles the case', async () => {
    chatWith({ conversation: { id: 'c1', status: 'AI_HANDLING' } as never, messages: [mine] as never, send: jest.fn().mockResolvedValue(false) });
    render();
    await ask('Xin chào');
    expect(tree.root.findByType(TextInput).props.value).toBe('Xin chào');
    expect(turns()).toHaveLength(0);
    act(() => tree.unmount());
    chatWith({ conversation: { id: 'c1', status: 'STAFF_HANDLING' } as never, messages: [mine] as never, send: jest.fn().mockResolvedValue(true) });
    render();
    await ask('Xin chào');
    expect(turns()).toHaveLength(0);
  });

  it('reads the case again from the error row, and closes with the back button of Android', () => {
    const chat = chatWith({ conversation: { id: 'c1', status: 'AI_HANDLING' } as never, error: 'Máy chủ phản hồi quá lâu' });
    render();
    let retry = tree.root.findAllByType(Text).find((t) => t.props.children === 'Thử lại')!;
    while (typeof retry.props.onPress !== 'function') retry = retry.parent!;
    act(() => retry.props.onPress());
    expect(chat.refresh).toHaveBeenCalled();
    act(() => tree.root.findByType(Modal).props.onRequestClose());
    expect(useUiStore.getState().isChatModalOpen).toBe(false);
  });
});
