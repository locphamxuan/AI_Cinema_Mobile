import { statementDetail } from '../lib/statementText';

describe('statement line details', () => {
  it('turns the BE English ledger notes into Vietnamese', () => {
    expect(statementDetail('Top-up VNPAY')).toBe('Nạp qua VNPay');
    expect(statementDetail('Reward spin: 20 Coin')).toBe('Vòng quay: 20 Coin');
    expect(statementDetail('Daily check-in, day 3 of the streak')).toBe('Điểm danh ngày 3 của chuỗi');
    expect(statementDetail('Renewal cycle 2')).toBe('Gia hạn kỳ thứ 2');
    expect(statementDetail('Joined the plan Gói Tháng')).toBe('Đăng ký Gói Tháng');
    expect(statementDetail('Unlocked one episode')).toBe('Mở khóa một tập phim');
  });

  it('keeps an unknown note as written and drops an empty one', () => {
    expect(statementDetail('Hoàn tiền do lỗi phát')).toBe('Hoàn tiền do lỗi phát');
    expect(statementDetail('  ')).toBeNull();
    expect(statementDetail(null)).toBeNull();
  });
});
