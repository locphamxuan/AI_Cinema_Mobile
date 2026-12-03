import { Text, View } from 'react-native';
import { Button } from '../common/Button';
import { useTheme } from '../../theme';
import type { MembershipPlan } from '../../types/episodeAccess';
import { styles } from '../../styles/screens/tabs/vip.styles';

/**
 * One Monthly plan the Admin has on sale: name, price, length and description. With `onJoin` it can be bought; a
 * member who already holds a plan only reads it, and the one they hold is marked.
 */
export function PlanCard({
  plan,
  current = false,
  onJoin,
  loading = false,
  disabled = false,
}: {
  plan: MembershipPlan;
  current?: boolean;
  onJoin?: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const highlighted = current || plan.isFeatured;
  return (
    <View
      testID={`plan-${plan.id}`}
      style={[styles.plan, { backgroundColor: colors.card, borderColor: highlighted ? colors.ruby : 'transparent' }]}
    >
      <View style={styles.planHead}>
        <Text style={[styles.planName, { color: colors.text }]}>{plan.name}</Text>
        {current ? (
          <Text style={[styles.featured, { color: colors.ruby }]}>Gói của bạn</Text>
        ) : (
          plan.isFeatured && <Text style={[styles.featured, { color: colors.ruby }]}>Đề xuất</Text>
        )}
      </View>
      <View style={styles.priceRow}>
        <Text style={[styles.price, { color: colors.text }]}>{plan.priceCoins}</Text>
        <Text style={[styles.per, { color: colors.textMuted }]}>Xu cho {plan.durationDays} ngày</Text>
      </View>
      {plan.description ? <Text style={[styles.desc, { color: colors.textSecondary }]}>{plan.description}</Text> : null}
      {onJoin && (
        <Button
          label="Đăng ký"
          variant={plan.isFeatured ? 'primary' : 'secondary'}
          onPress={onJoin}
          loading={loading}
          disabled={disabled}
        />
      )}
    </View>
  );
}
