/** One device the member registered to watch on (MF-4). */
export interface RegisteredDevice {
  id: string;
  name: string;
  /** IOS, ANDROID, WEB or OTHER. */
  platform: string;
  createdAt: string;
  lastSeenAt: string;
  /** This install. */
  current: boolean;
}

/** A stream of the member that is playing right now, on one of their devices. */
export interface LiveStream {
  id: string;
  deviceId: string | null;
  startedAt: string;
  lastHeartbeatAt: string;
  positionSeconds: number;
  /** Length of the episode; null when the BE does not know it. */
  durationSeconds: number | null;
  episode: { id: string; title: string; episodeNumber: number; movieTitle: string };
}

export interface DeviceOverview {
  /** `maxNewDevicesPer30Days` is null when the plan sets no 30-day limit on new devices (BR-34). */
  limits: { maxRegisteredDevices: number; maxConcurrentStreams: number; maxNewDevicesPer30Days: number | null };
  devices: RegisteredDevice[];
  activeSessions: LiveStream[];
}
