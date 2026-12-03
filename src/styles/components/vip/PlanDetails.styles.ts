import { StyleSheet } from 'react-native';
import { textStyle } from '../../../theme';

export const styles = StyleSheet.create({
  card: { borderRadius: 14, padding: 16, gap: 10 },
  title: { ...textStyle.bodyStrong },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { ...textStyle.label, flexShrink: 0 },
  value: { ...textStyle.labelStrong, flex: 1, textAlign: 'right' },
  benefits: { ...textStyle.label, lineHeight: 19 },
});
