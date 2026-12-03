import { accountRoutes, api, ok, renderApp, settle, signIn } from './support/harness';
import { act, screen, within } from '@testing-library/react-native';
import { activePlan, monthlyPlan } from './support/fixtures';
import VipScreen from '../../../app/vip';
import { useAccountStore } from '../../store';

const yearly = { ...monthlyPlan, id: 'plan-yearly', code: 'yearly', name: 'Gói Năm', description: 'Một năm xem phim', durationDays: 365, isFeatured: false, priceCoins: 999 };
const hidden = { ...monthlyPlan, id: 'plan-off', name: 'Gói đã ngừng bán', isActive: false };

describe('ST-MOB-46 Browse the plans on sale while holding one', () => {
  it('ST-MOB-46 lists every plan the Admin has on sale, marks the one held and offers no second purchase', async () => {
    await signIn();
    accountRoutes({ subscription: activePlan() });
    api.on('GET /membership-plans', ok([monthlyPlan, yearly, hidden]));
    await act(() => useAccountStore.getState().loadAccountData());
    await renderApp(<VipScreen />);
    await settle();

    expect(screen.getByText('Các gói đang mở bán')).toBeOnTheScreen();
    expect(within(screen.getByTestId('plan-plan-monthly')).getByText('Gói của bạn')).toBeOnTheScreen();
    const other = within(screen.getByTestId('plan-plan-yearly'));
    expect(other.getByText('Gói Năm')).toBeOnTheScreen();
    expect(other.getByText('Xu cho 365 ngày')).toBeOnTheScreen();
    expect(other.getByText('Một năm xem phim')).toBeOnTheScreen();
    expect(screen.queryByText('Gói đã ngừng bán')).toBeNull();
    expect(screen.queryByText('Đăng ký')).toBeNull();
  });
});
