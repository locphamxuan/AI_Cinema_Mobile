import { accountRoutes, api, ok, renderApp, settle, signIn } from './support/harness';
import { act, screen, within } from '@testing-library/react-native';
import { activePlan, monthlyPlan } from './support/fixtures';
import VipScreen from '../../../app/vip';
import { useAccountStore } from '../../store';

describe('ST-MOB-47 Read the plan the member holds', () => {
  it('ST-MOB-47 shows status, price, period, next renewal and what the plan includes', async () => {
    await signIn();
    accountRoutes({ subscription: activePlan() });
    api.on('GET /membership-plans', ok([monthlyPlan]));
    await act(() => useAccountStore.getState().loadAccountData());
    await renderApp(<VipScreen />);
    await settle();

    const details = within(screen.getByTestId('plan-details'));
    expect(details.getByText('Thông tin gói')).toBeOnTheScreen();
    expect(details.getByText('Đang dùng')).toBeOnTheScreen();
    expect(details.getByText('99 Xu')).toBeOnTheScreen();
    expect(details.getByText('30 ngày')).toBeOnTheScreen();
    expect(details.getByText('Xem mọi tập trong 30 ngày')).toBeOnTheScreen();
    expect(details.queryByText('Không tự gia hạn')).toBeNull();
  });

  it('ST-MOB-47 shows the new price for the next period once the Admin raised it, beside what this one cost', async () => {
    await signIn();
    accountRoutes({ subscription: activePlan({ priceCoins: 10, nextPriceCoins: 299 }) });
    api.on('GET /membership-plans', ok([{ ...monthlyPlan, priceCoins: 299 }]));
    await act(() => useAccountStore.getState().loadAccountData());
    await renderApp(<VipScreen />);
    await settle();

    const details = within(screen.getByTestId('plan-details'));
    expect(details.getByText('299 Xu')).toBeOnTheScreen();
    expect(details.getByText('Kỳ này đã trả')).toBeOnTheScreen();
    expect(details.getByText('10 Xu')).toBeOnTheScreen();
    expect(screen.getByText('299 Xu mỗi kỳ')).toBeOnTheScreen();
  });

  it('ST-MOB-47 says the plan will not renew once auto-renew is off', async () => {
    await signIn();
    accountRoutes({ subscription: activePlan({ autoRenew: false, nextRenewalAt: null }) });
    api.on('GET /membership-plans', ok([monthlyPlan]));
    await act(() => useAccountStore.getState().loadAccountData());
    await renderApp(<VipScreen />);
    await settle();

    expect(within(screen.getByTestId('plan-details')).getByText('Không tự gia hạn')).toBeOnTheScreen();
  });
});
