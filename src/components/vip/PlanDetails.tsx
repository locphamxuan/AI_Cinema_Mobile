import { Text, View } from 'react-native';
import { useTheme } from '../../theme';
import type { MembershipPlan, MySubscription } from '../../types/episodeAccess';
import { styles } from '../../styles/components/vip/PlanDetails.styles';

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('vi-VN') : 'chưa rõ');

const coins = (amount: number) => `${amount.toLocaleString('vi-VN')} Xu`;

/** The plan status as the member reads it. */
const STATUS: Record<MySubscription['status'], string> = {
  ACTIVE: 'Đang dùng',
  PAST_DUE: 'Chờ gia hạn (thiếu Xu)',
  PENDING: 'Chờ thanh toán',
};

/**
 * The member's own plan, read in full (owner, 03/12/2026): its status, price and length of a period, the period
 * running now, the next renewal and what the plan includes as the Admin describes it.
 */
export function PlanDetails({ subscription, plan }: { subscription: MySubscription; plan?: MembershipPlan }) {
  const { colors } = useTheme();
  const nextPrice = subscription.nextPriceCoins ?? subscription.priceCoins;
  const rows: [string, string][] = [
    ['Gói', subscription.plan.name],
    ['Trạng thái', STATUS[subscription.status]],
    ['Giá mỗi kỳ', coins(nextPrice)],
    // The Admin changed the price since: the period running now stays as it was paid.
    ...(nextPrice !== subscription.priceCoins
      ? [['Kỳ này đã trả', coins(subscription.priceCoins)] as [string, string]]
      : []),
    ['Thời hạn mỗi kỳ', `${subscription.plan.durationDays} ngày`],
    ['Kỳ hiện tại', `${day(subscription.currentPeriodStart)} – ${day(subscription.currentPeriodEnd)}`],
    [
      'Gia hạn tiếp theo',
      subscription.autoRenew && subscription.nextRenewalAt ? day(subscription.nextRenewalAt) : 'Không tự gia hạn',
    ],
  ];
  return (
    <View testID="plan-details" style={[styles.card, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>Thông tin gói</Text>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
          <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        </View>
      ))}
      <Text style={[styles.benefits, { color: colors.textSecondary }]}>
        {plan?.description ?? 'Xem mọi tập đã phát hành trong suốt kỳ của gói, không cần mở khoá bằng Xu.'}
      </Text>
    </View>
  );
}
