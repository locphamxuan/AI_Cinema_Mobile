import { accountRoutes, api, fail, mockRouter, ok, renderApp, sessionReply, settle, signIn } from './system/support/harness';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { GenreOnboardingGate } from '../components/auth/GenreOnboardingGate';
import GenrePickerScreen from '../../app/genres';
import { toggleGenre } from '../lib/genrePicker';
import { useSessionStore } from '../store';

const genres = [
  { id: 'g-1', name: 'Hành động' },
  { id: 'g-2', name: 'Tình cảm' },
  { id: 'g-3', name: 'Hoạt hình' },
];

describe('toggleGenre', () => {
  it('adds, removes and stops at the maximum', () => {
    expect(toggleGenre([], 'a')).toEqual(['a']);
    expect(toggleGenre(['a', 'b'], 'a')).toEqual(['b']);
    expect(toggleGenre(['a', 'b'], 'c', 2)).toEqual(['a', 'b']);
  });
});

describe('GenreOnboardingGate', () => {
  it('sends a member who just signed up to the picker', async () => {
    api.on('GET /users/me/genres', ok([]));
    await renderApp(<GenreOnboardingGate />);
    api.on('POST /auth/register', sessionReply());
    accountRoutes();
    await act(async () => {
      await useSessionStore.getState().register('Lan Anh', 'lan.anh@example.com', 'Matkhau123', '2000-05-14');
    });
    await settle();
    expect(mockRouter.push).toHaveBeenCalledWith('/genres');
  });

  it('sends a member with no declared genre, and asks only once', async () => {
    await signIn();
    api.on('GET /users/me/genres', ok([]));
    await renderApp(<GenreOnboardingGate />);
    await settle();
    expect(mockRouter.push).toHaveBeenCalledWith('/genres');
    // The profile is read again (GET /auth/me): the same member is not asked twice.
    await act(() => useSessionStore.setState((s) => ({ user: s.user && { ...s.user } })));
    await settle();
    expect(api.called('GET /users/me/genres')).toHaveLength(1);
  });

  it('leaves a member who already picked genres on Home', async () => {
    await signIn();
    api.on('GET /users/me/genres', ok([genres[0]]));
    await renderApp(<GenreOnboardingGate />);
    await settle();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('never asks a signed-out viewer, and stays on Home after a failed read', async () => {
    await renderApp(<GenreOnboardingGate />);
    await settle();
    expect(api.called('GET /users/me/genres')).toHaveLength(0);

    api.on('GET /users/me/genres', fail(500, 'Internal'));
    await signIn();
    await settle();
    expect(api.called('GET /users/me/genres')).toHaveLength(1);
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});

describe('genre picker screen', () => {
  const chip = (name: string) => screen.getByRole('checkbox', { name });
  const next = () => screen.getByRole('button', { name: 'Tiếp tục' });

  it('needs at least one genre, saves the picks and goes back to Home', async () => {
    await signIn();
    api.on('GET /genres', ok(genres));
    api.on('PUT /users/me/genres', ok([genres[0], genres[2]]));
    await renderApp(<GenrePickerScreen />);
    await settle();
    expect(next()).toBeDisabled();

    await fireEvent.press(chip('Hành động'));
    await fireEvent.press(chip('Hoạt hình'));
    expect(chip('Hành động').props.accessibilityState).toEqual({ checked: true });
    expect(screen.getByText('Đã chọn 2/10')).toBeOnTheScreen();
    await fireEvent.press(next());
    await settle();
    expect(api.called('PUT /users/me/genres')[0].body).toEqual({ genreIds: ['g-1', 'g-3'] });
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('says when saving failed and lets the member try again', async () => {
    await signIn();
    api.on('GET /genres', ok(genres));
    api.on('PUT /users/me/genres', fail(500, 'Internal'), ok([genres[1]]));
    await renderApp(<GenrePickerScreen />);
    await settle();
    await fireEvent.press(chip('Tình cảm'));
    await fireEvent.press(next());
    await settle();
    expect(screen.getByText('Hệ thống đang bận. Vui lòng thử lại sau.')).toBeOnTheScreen();
    expect(mockRouter.back).not.toHaveBeenCalled();

    await fireEvent.press(next());
    await settle();
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('offers a retry when the genre list does not load', async () => {
    await signIn();
    api.on('GET /genres', fail(500, 'Internal'), ok(genres));
    await renderApp(<GenrePickerScreen />);
    await settle();
    await fireEvent.press(screen.getByRole('button', { name: 'Thử lại' }));
    await settle();
    expect(chip('Hành động')).toBeOnTheScreen();
  });
});
