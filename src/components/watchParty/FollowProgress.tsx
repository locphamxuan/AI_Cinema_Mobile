import { Text, View } from 'react-native';
import { clock } from '../../lib/vtt';
import { styles as party } from '../../styles/components/watchParty/PartyPlayer.styles';

/**
 * Where the room is in the film, for a member who follows the Host: the time and a bar that cannot be dragged or
 * tapped, so the member sees the progress without seeking away from the room.
 */
export function FollowProgress({ currentTime, duration }: { currentTime: number; duration: number }) {
  const ratio = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;
  return (
    <View
      style={party.followProgress}
      pointerEvents="none"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Phòng đang xem tới ${clock(currentTime)} trên ${clock(duration)}`}
      accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(currentTime) }}
    >
      <Text style={party.followTime}>
        {clock(currentTime)} / {clock(duration)}
      </Text>
      <View style={party.followTrack}>
        <View style={[party.followFill, { width: `${ratio * 100}%` }]} />
      </View>
    </View>
  );
}
