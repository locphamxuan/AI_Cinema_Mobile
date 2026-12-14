/** Tabs of the Member's notifications: the kinds of event each one gathers (BE `notifications.type`). */
export interface MemberNotificationTab {
  key: string;
  label: string;
  types: string[];
}

export const MEMBER_NOTIFICATION_TABS: MemberNotificationTab[] = [
  { key: 'all', label: 'Tất cả', types: [] },
  {
    key: 'wallet',
    label: 'Xu',
    types: [
      'COIN_TOPUP_SUCCESS',
      'COIN_TOPUP_FAILED',
      'COIN_SPENT',
      'COIN_RECEIVED',
      'COIN_LOW_BALANCE',
    ],
  },
  {
    key: 'plan',
    label: 'Gói Tháng',
    types: ['SUB_RENEWAL_REMINDER', 'SUB_PRICE_CHANGED', 'SUB_RENEWED', 'SUB_RENEWAL_FAILED', 'SUBSCRIPTION_CANCELLED'],
  },
  {
    key: 'movies',
    label: 'Phim và quà',
    types: [
      'EPISODE_ACCESS_REFUNDED',
      'REWARD_SPIN_WON',
      'EPISODE_UNDER_MAINTENANCE',
      'EPISODE_BACK',
      'EPISODE_REMOVED',
      'MOVIE_REMOVED',
    ],
  },
  {
    key: 'social',
    label: 'Bạn bè và hỗ trợ',
    types: ['FRIEND_REQUEST', 'FRIEND_ACCEPTED', 'ROOM_INVITE', 'SUPPORT_AGENT_REPLIED', 'SUPPORT_CASE_CLOSED'],
  },
  // MF-4: an Admin removed one of the member's phones or ended one of their streams.
  { key: 'devices', label: 'Thiết bị', types: ['DEVICE_REMOVED_BY_ADMIN', 'STREAM_ENDED_BY_ADMIN'] },
];

/** Icon of a notification kind (Ionicons). */
export function notificationIcon(type: string): string {
  if (type === 'COIN_SPENT' || type === 'COIN_LOW_BALANCE') return 'remove-circle-outline';
  if (type.startsWith('COIN_TOPUP_FAILED')) return 'alert-circle-outline';
  if (type.startsWith('COIN')) return 'wallet-outline';
  if (type === 'SUB_RENEWAL_REMINDER') return 'alarm-outline';
  if (type === 'SUB_PRICE_CHANGED') return 'pricetag-outline';
  if (type.startsWith('SUB')) return 'card-outline';
  if (type === 'REWARD_SPIN_WON') return 'gift-outline';
  if (type === 'EPISODE_ACCESS_REFUNDED') return 'wallet-outline';
  if (type === 'ROOM_INVITE') return 'people-outline';
  if (type === 'FRIEND_REQUEST') return 'person-add-outline';
  if (type === 'FRIEND_ACCEPTED') return 'person-outline';
  if (type === 'EPISODE_UNDER_MAINTENANCE') return 'construct-outline';
  if (type === 'EPISODE_REMOVED' || type === 'MOVIE_REMOVED') return 'trash-outline';
  if (type.startsWith('SUPPORT')) return 'chatbubbles-outline';
  if (type === 'DEVICE_REMOVED_BY_ADMIN' || type === 'STREAM_ENDED_BY_ADMIN') return 'phone-portrait-outline';
  return 'film-outline';
}

/** Where tapping a notification takes the member: a screen of the app, the support chat, or nowhere. */
export type NotificationTarget = { kind: 'screen'; path: string } | { kind: 'chat' } | null;

/**
 * Reads the BE `link` (written for the web: /wallet, /membership, /devices, /friends, /watch-rooms/:id,
 * /support/conversations/:id, /movie/:id) and maps it to the Mobile screen that shows the same thing. A film taken off the platform opens nothing.
 */
export function notificationTarget(item: { type: string; link: string | null }): NotificationTarget {
  const link = item.link ?? '';
  const roomId = link.match(/^\/watch-rooms\/([^/?#]+)/)?.[1];
  if (roomId) return { kind: 'screen', path: `/watch-party/${roomId}` };
  if (link.startsWith('/support/conversations') || item.type.startsWith('SUPPORT')) return { kind: 'chat' };
  if (link.startsWith('/membership')) return { kind: 'screen', path: '/vip' };
  if (link.startsWith('/wallet')) return { kind: 'screen', path: '/wallet' };
  if (link.startsWith('/devices')) return { kind: 'screen', path: '/devices' };
  if (link.startsWith('/friends')) return { kind: 'screen', path: '/friends' };
  const movieId = link.match(/^\/movie\/([^/?#]+)/)?.[1];
  if (movieId && item.type !== 'MOVIE_REMOVED') return { kind: 'screen', path: `/movie/${movieId}` };
  return null;
}