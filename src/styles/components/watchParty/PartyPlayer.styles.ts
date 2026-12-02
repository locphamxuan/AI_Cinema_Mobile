import { StyleSheet } from 'react-native';
import { textStyle } from '../../../theme';

export const styles = StyleSheet.create({
  memberBar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    gap: 8,
  },
  memberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  followProgress: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  followTime: { color: '#fff', ...textStyle.captionStrong, fontVariant: ['tabular-nums'] },
  followTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  followFill: { height: '100%', backgroundColor: '#FF3D7F' },
  followPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  followText: { color: '#fff', ...textStyle.captionStrong },
  memberActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
