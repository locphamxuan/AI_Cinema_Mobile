/**
 * The BE writes ledger descriptions in English for its own records ("Top-up VNPAY", "Reward spin: 20 Coin").
 * The statement shows the member the Vietnamese meaning of the ones it knows; anything else (an Admin's own
 * note, for one) is shown as written.
 */
const RULES: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Top-up (\w+)$/i, (m) => `Nạp qua ${m[1].toUpperCase() === 'VNPAY' ? 'VNPay' : m[1]}`],
  // Prize names written before 2026-12-01 still say "Coin"; the app says "Xu".
  [/^Reward spin: (.+)$/i, (m) => `Vòng quay: ${m[1].replace(/\bCoins?\b/g, 'Xu')}`],
  [/^Daily check-in, day (\d+) of the streak$/i, (m) => `Điểm danh ngày ${m[1]} của chuỗi`],
  [/^Renewal cycle (\d+)$/i, (m) => `Gia hạn kỳ thứ ${m[1]}`],
  [/^Joined the plan (.+)$/i, (m) => `Đăng ký ${m[1]}`],
  [/^Unlocked one episode$/i, () => 'Mở khóa một tập phim'],
  [/^Bonus Coins of a new account$/i, () => 'Quà Xu thưởng cho tài khoản mới'],
  [/^Refunded by an Admin$/i, () => 'Hoàn Xu bởi quản trị viên'],
];

export function statementDetail(description: string | null | undefined): string | null {
  const text = description?.trim();
  if (!text) return null;
  for (const [pattern, say] of RULES) {
    const match = text.match(pattern);
    if (match) return say(match);
  }
  return text;
}
