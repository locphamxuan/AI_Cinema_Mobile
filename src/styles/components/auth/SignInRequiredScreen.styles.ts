import { StyleSheet } from 'react-native';
import { textStyle as typeScale } from '../../../theme/typography';

export const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logo: { width: 96, height: 96, borderRadius: 24 },
  title: { ...typeScale.hero, textAlign: 'center' },
  subtitle: { ...typeScale.body, textAlign: 'center', maxWidth: 320 },
  actions: { gap: 12 },
});
