import { MEMBER_NOTIFICATION_TABS, notificationIcon, notificationTarget } from '../lib/notificationTabs';

describe('member notification routing', () => {
  it('maps the BE web links to the Mobile screens', () => {
    expect(notificationTarget({ type: 'COIN_SPENT', link: '/wallet' })).toEqual({ kind: 'screen', path: '/wallet' });
    expect(notificationTarget({ type: 'SUB_RENEWED', link: '/membership' })).toEqual({ kind: 'screen', path: '/vip' });
    expect(notificationTarget({ type: 'ROOM_INVITE', link: '/watch-rooms/r-1' })).toEqual({
      kind: 'screen',
      path: '/watch-party/r-1',
    });
    expect(notificationTarget({ type: 'SUPPORT_AGENT_REPLIED', link: '/support/conversations/c-1' })).toEqual({ kind: 'chat' });
    expect(notificationTarget({ type: 'EPISODE_PUBLISHED', link: null })).toBeNull();
    expect(notificationTarget({ type: 'EPISODE_UNDER_MAINTENANCE', link: '/movie/m-1' })).toEqual({
      kind: 'screen',
      path: '/movie/m-1',
    });
    expect(notificationTarget({ type: 'DEVICE_REMOVED_BY_ADMIN', link: '/devices' })).toEqual({ kind: 'screen', path: '/devices' });
    // 13/12/2026: friend requests and their answer open the friends screen.
    expect(notificationTarget({ type: 'FRIEND_REQUEST', link: '/friends' })).toEqual({ kind: 'screen', path: '/friends' });
    expect(notificationTarget({ type: 'FRIEND_ACCEPTED', link: '/friends' })).toEqual({ kind: 'screen', path: '/friends' });
    expect(notificationTarget({ type: 'SUB_RENEWAL_REMINDER', link: '/membership' })).toEqual({ kind: 'screen', path: '/vip' });
    // A film taken off the platform has no screen left to open.
    expect(notificationTarget({ type: 'MOVIE_REMOVED', link: '/movie/m-1' })).toBeNull();
  });

  it('files every type the BE sends a member under a tab, and none that no longer exists', () => {
    const types = MEMBER_NOTIFICATION_TABS.flatMap((tab) => tab.types);
    for (const type of [
      'COIN_RECEIVED',
      'SUBSCRIPTION_CANCELLED',
      'REWARD_SPIN_WON',
      'ROOM_INVITE',
      'FRIEND_REQUEST',
      'FRIEND_ACCEPTED',
      'SUB_RENEWAL_REMINDER',
      'SUB_PRICE_CHANGED',
      'SUPPORT_CASE_CLOSED',
      'EPISODE_UNDER_MAINTENANCE',
      'EPISODE_BACK',
      'EPISODE_REMOVED',
      'MOVIE_REMOVED',
      'DEVICE_REMOVED_BY_ADMIN',
      'STREAM_ENDED_BY_ADMIN',
    ]) {
      expect(types).toContain(type);
    }
    expect(types).not.toContain('COIN_ADJUSTED');
    expect(types).not.toContain('SUB_EXPIRING');
    expect(notificationIcon('ROOM_INVITE')).toBe('people-outline');
    expect(notificationIcon('SUPPORT_CASE_CLOSED')).toBe('chatbubbles-outline');
    expect(notificationIcon('STREAM_ENDED_BY_ADMIN')).toBe('phone-portrait-outline');
    expect(notificationIcon('FRIEND_REQUEST')).toBe('person-add-outline');
    expect(notificationIcon('SUB_RENEWAL_REMINDER')).toBe('alarm-outline');
    expect(notificationIcon('SUB_PRICE_CHANGED')).toBe('pricetag-outline');
    expect(notificationTarget({ type: 'SUB_PRICE_CHANGED', link: '/membership' })).toEqual({ kind: 'screen', path: '/vip' });
  });
});
