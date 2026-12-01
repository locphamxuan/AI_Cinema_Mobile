import { fireEvent, screen } from '@testing-library/react-native';
import { renderApp } from './system/support/harness';
import { SignInRequiredScreen } from '../components/auth/SignInRequiredScreen';
import { useUiStore } from '../store';

describe('SignInRequiredScreen (sign-in required, 2026-12-01)', () => {
  it('opens the sign-in form or the sign-up form, with no way in as a Guest', async () => {
    await renderApp(<SignInRequiredScreen />);
    expect(screen.queryByText(/khách/i)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(useUiStore.getState()).toMatchObject({ isAuthModalOpen: true, authModalMode: 'login' });
    await fireEvent.press(screen.getByRole('button', { name: 'Tạo tài khoản' }));
    expect(useUiStore.getState().authModalMode).toBe('register');
  });
});
