import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { clock } from '../../lib/vtt';
import { styles } from '../../styles/components/player/PlaybackOverlays.styles';

/** Resume-or-restart question (flow 3, step 9) for a member who stopped part-way. */
export function ResumePrompt({ at, onAnswer }: { at: number; onAnswer: (resume: boolean) => void }) {
  return (
    <View style={styles.resume}>
      <Text style={styles.resumeText}>Bạn đã xem tới {clock(at)}</Text>
      <TouchableOpacity style={styles.resumeMain} onPress={() => onAnswer(true)} accessibilityRole="button">
        <Text style={styles.resumeMainText}>Xem tiếp</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.resumeAlt} onPress={() => onAnswer(false)} accessibilityRole="button">
        <Text style={styles.resumeText}>Xem từ đầu</Text>
      </TouchableOpacity>
    </View>
  );
}
