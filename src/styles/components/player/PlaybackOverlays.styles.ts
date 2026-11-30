import { StyleSheet } from 'react-native';
import { fonts } from '../../../theme';

export const styles = StyleSheet.create({
  resume: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  resumeText: { color: '#FFFFFF', fontSize: 12 },
  resumeMain: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: '#FF3D7F' },
  resumeMainText: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 12 },
  resumeAlt: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.12)' },
});
