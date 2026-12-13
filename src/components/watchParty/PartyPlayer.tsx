import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAppSubtitlesOnly } from '../../hooks/useAppSubtitlesOnly';
import { usePlayerClock } from '../../hooks/usePlayerClock';
import { usePlaybackSession } from '../../hooks/usePlaybackSession';
import { useStreamQuality } from '../../hooks/useStreamQuality';
import { useSubtitleCues } from '../../hooks/useSubtitleCues';
import { attachWebStream, toggleWebFullscreen, watchWebFullscreen } from '../../lib/attachWebStream';
import { lockLandscape, lockPortrait } from '../../lib/orientation';
import { seekTarget } from '../../lib/seek';
import { cueAt } from '../../lib/vtt';
import type { SubtitleTrack } from '../../types/movie';
import type { StreamingSession } from '../../types/playback';
import type { RoomPlaybackState, RoomSync } from '../../types/watchRoom';
import { PlayerControls } from '../player/PlayerControls';
import { FollowProgress } from './FollowProgress';
import { PlayerSettingsSheet } from '../player/PlayerSettingsSheet';
import { AiLabelOverlay } from '../player/AiLabelOverlay';
import { FullscreenStage } from '../player/FullscreenStage';
import { styles } from '../../styles/components/player/EpisodePlayer.styles';
import { playbackSource } from '../../lib/device';
import { styles as party } from '../../styles/components/watchParty/PartyPlayer.styles';
import { seekPlayer, setPlayerRate } from '../../lib/playerControl';
import { sharedColors } from '../../theme';

/** How far a member may drift from the Host before jumping to the Host's position (seconds). */
const DRIFT_TOLERANCE_S = 2;
const HIDE_CONTROLS_MS = 3000;

interface PartyPlayerProps {
  session: StreamingSession;
  isHost: boolean;
  sync: RoomSync | null;
  subtitles: SubtitleTrack[];
  audioLabel: string;
  onHostAction: (state: RoomPlaybackState, positionSeconds: number) => void;
  onEnded: () => void;
  /** The quality the Host picked for the room. */
  quality: string;
  /** Host only: pick the room quality. */
  onQualityChange: (quality: string) => void;
  /** The speed the Host picked for the room. */
  rate: number;
  /** Host only: pick the room speed (a member handed the Host seat gets it too). */
  onRateChange: (rate: number) => void;
}

/**
 * Where a member should be for the Host's last sync, or null when the socket sent no usable position: seeking a
 * native player to NaN is rejected by AVPlayer on iOS, so a broken payload must never reach `player.currentTime`.
 */
export function syncTarget(sync: RoomSync, now = Date.now()): number | null {
  if (!Number.isFinite(sync.positionSeconds)) return null;
  const lag = sync.state === 'PLAYING' && Number.isFinite(sync.serverTimestamp) ? (now - sync.serverTimestamp) / 1000 : 0;
  return Math.max(0, sync.positionSeconds + Math.max(0, lag));
}

/**
 * The shared screen of a watch room (BR-69, 13/11/2026): the room watches the Host's screen. The Host has the full
 * controls (play, ±10 s, seek bar, quality, speed) and every action reaches the room; members follow the Host's clock,
 * quality and speed and only pick their own subtitles. The AI label stays on top the whole time (BR-10, mandatory).
 */
export function PartyPlayer(props: PartyPlayerProps) {
  const { session, isHost, sync, subtitles, audioLabel, onHostAction, onEnded } = props;
  const { quality, onQualityChange, rate, onRateChange } = props;
  const player = useVideoPlayer(playbackSource(session.stream.masterUrl), (p) => {
    p.timeUpdateEventInterval = 0.25;
  });
  const { currentTime, duration, playing } = usePlayerClock(player);
  // Heartbeats keep this viewer's own streaming session alive.
  const playback = usePlaybackSession(player, session, currentTime);
  const stream = useStreamQuality(player, session.stream.masterUrl, quality);
  const host = useRef<React.ComponentRef<typeof View>>(null);
  const [controls, setControls] = useState(true);
  const [touchedAt, setTouchedAt] = useState(0);
  const [settings, setSettings] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [trackId, setTrackId] = useState<string | null>(null);
  useAppSubtitlesOnly(player);
  const cues = useSubtitleCues(trackId);
  const line = trackId ? cueAt(cues, currentTime) : null;

  useEffect(() => attachWebStream(host.current, stream.url), [stream.url]);
  useEffect(() => watchWebFullscreen(host.current, setFullscreen), []);
  useEffect(() => () => void lockPortrait(), []);
  useEffect(() => {
    const sub = player.addListener('playToEnd', () => onEnded());
    return () => sub.remove();
  }, [player, onEnded]);

  // A room never asks where to resume: everyone starts where the Host is.
  useEffect(() => {
    if (playback.resumeAt !== null) playback.answerResume(false);
  }, [playback]);

  // Everyone plays at the room speed, so nobody drifts away from the Host.
  useEffect(() => {
    setPlayerRate(player, rate);
  }, [player, rate]);

  // Members follow the Host: jump when drifting, mirror play / pause.
  useEffect(() => {
    if (isHost || !sync) return;
    const target = syncTarget(sync);
    if (target !== null && Math.abs(player.currentTime - target) > DRIFT_TOLERANCE_S) seekPlayer(player, target);
    if (sync.state === 'PLAYING') player.play();
    else player.pause();
  }, [sync, isHost, player]);

  useEffect(() => {
    if (!controls || !playing || settings) return;
    const timer = setTimeout(() => setControls(false), HIDE_CONTROLS_MS);
    return () => clearTimeout(timer);
  }, [controls, playing, settings, touchedAt]);

  const touched =
    <A extends unknown[]>(action: (...args: A) => void) =>
    (...args: A) => {
      setTouchedAt(Date.now());
      action(...args);
    };
  const seekTo = (seconds: number) => {
    const target = seekTarget(seconds, duration);
    if (target === null) return;
    seekPlayer(player, target);
    onHostAction(playing ? 'PLAYING' : 'PAUSED', target);
  };
  const togglePlay = () => {
    if (playing) player.pause();
    else player.play();
    onHostAction(playing ? 'PAUSED' : 'PLAYING', player.currentTime);
  };
  const toggleFullscreen = () => {
    if (Platform.OS === 'web') return toggleWebFullscreen(host.current);
    const next = !fullscreen;
    setFullscreen(next);
    void (next ? lockLandscape() : lockPortrait());
  };

  return (
    <FullscreenStage fullscreen={fullscreen} onExit={toggleFullscreen}>
      <View style={styles.fill} ref={host}>
        <VideoView style={styles.fill} player={player} nativeControls={false} contentFit="contain" />
        <Pressable
          style={styles.fill}
          onPress={touched(() => setControls((v) => !v))}
          accessibilityLabel={controls ? 'Ẩn điều khiển' : 'Hiện điều khiển'}
        />
        {line ? (
          <View style={[styles.subtitleBox, controls && styles.subtitleRaised]} pointerEvents="none">
            <Text style={styles.subtitle}>{line}</Text>
          </View>
        ) : null}
        {controls && isHost ? (
          <PlayerControls
            currentTime={currentTime}
            duration={duration}
            playing={playing}
            fullscreen={fullscreen}
            rate={rate}
            onTogglePlay={touched(togglePlay)}
            onSeekBy={touched((s: number) => seekTo(currentTime + s))}
            onSeekTo={touched(seekTo)}
            onSettings={() => setSettings(true)}
            onToggleFullscreen={() => touched(toggleFullscreen)()}
          />
        ) : null}
        {controls && !isHost ? (
          <View style={party.memberBar}>
            <FollowProgress currentTime={currentTime} duration={duration} />
            <View style={party.memberRow}>
              <View style={party.followPill}>
                <Ionicons name="people" size={13} color={sharedColors.white} />
                <Text style={party.followText}>Đang xem theo chủ phòng</Text>
              </View>
              <View style={party.memberActions}>
                <TouchableOpacity onPress={() => setSettings(true)} accessibilityLabel="Phụ đề và chất lượng" hitSlop={8}>
                  <Ionicons name="settings-outline" size={20} color={sharedColors.white} />
                </TouchableOpacity>
                <TouchableOpacity onPress={toggleFullscreen} accessibilityLabel="Toàn màn hình" hitSlop={8}>
                  <Ionicons name={fullscreen ? 'contract' : 'expand'} size={20} color={sharedColors.white} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}
        {/* Last child: above the video and the controls (BR-10). */}
        <AiLabelOverlay text={session.aiLabel?.text} />
      </View>
      <PlayerSettingsSheet
        visible={settings}
        onClose={() => setSettings(false)}
        subtitles={subtitles}
        subtitleTrackId={trackId}
        onSubtitleChange={setTrackId}
        audioLabel={audioLabel}
        rate={rate}
        onRateChange={onRateChange}
        // Only the Host seat sets the speed: a member's own speed would drift from the room.
        hideRate={!isHost}
        quality={{ options: stream.options, value: quality, onChange: isHost ? onQualityChange : undefined }}
      />
    </FullscreenStage>
  );
}
