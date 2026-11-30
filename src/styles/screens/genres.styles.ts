import { StyleSheet } from 'react-native';
import { textStyle } from '../../theme';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  head: { paddingHorizontal: 20, paddingBottom: 16, gap: 6 },
  title: { ...textStyle.display },
  note: { ...textStyle.body },
  body: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1 },
  chipText: { ...textStyle.bodyStrong },
  loading: { marginTop: 40 },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 8 },
  count: { ...textStyle.caption, textAlign: 'center' },
  error: { ...textStyle.label, textAlign: 'center' },
});
