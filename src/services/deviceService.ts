import { apiClient } from './apiClient';
import { API_ROUTES } from '../constants/apiRoutes';
import { deviceIdentity, deviceKey } from '../lib/device';
import type { ApiResponse } from '../types/api';
import type { DeviceOverview } from '../types/device';

const { DEVICES } = API_ROUTES;

/** MF-4: the member's registered devices and live streams, and the actions that free a slot. */
export const deviceService = {
  /** X-Device-Id lets the BE flag this install as the current device. */
  async overview(): Promise<ApiResponse<DeviceOverview>> {
    return apiClient.get<DeviceOverview>(DEVICES.LIST, { headers: { 'X-Device-Id': await deviceKey() } });
  },
  /** Registers this phone on the account (right after sign-in), against the plan's device limit. */
  async register(): Promise<ApiResponse<{ deviceId: string }>> {
    return apiClient.post<{ deviceId: string }>(DEVICES.LIST, deviceIdentity(), { headers: { 'X-Device-Id': await deviceKey() } });
  },
  /** Also ends what that device is playing and signs that phone out of the account. */
  remove: (deviceId: string) => apiClient.delete<null>(DEVICES.REMOVE(deviceId)),
  endStream: (sessionId: string) => apiClient.post<null>(DEVICES.END_SESSION(sessionId)),
};
