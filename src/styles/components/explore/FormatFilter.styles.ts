import { StyleSheet } from 'react-native';
import { GRID_GAP, GRID_SIDE } from '../../layout';
import { textStyle } from '../../../theme';

export const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP, paddingHorizontal: GRID_SIDE, marginBottom: 20 },
  // Two a row: each starts at 40% and grows into the rest.
  card: {
    flexBasis: '40%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  icon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 },
  label: { ...textStyle.labelStrong, fontSize: 13 },
  count: { ...textStyle.caption, fontSize: 11 },
});
