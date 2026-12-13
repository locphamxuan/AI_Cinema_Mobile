import { StyleSheet } from 'react-native';
import { textStyle } from '../../../theme';

export const styles = StyleSheet.create({
  section: { marginTop: 20 },
  heading: { ...textStyle.title, marginBottom: 8, paddingHorizontal: 16 },
  caption: { ...textStyle.caption, marginBottom: 10, paddingHorizontal: 16 },
});
