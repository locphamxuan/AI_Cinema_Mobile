import React from 'react';
import { render } from '@testing-library/react-native';
import { FollowProgress } from '../components/watchParty/FollowProgress';

describe('FollowProgress (watch party member)', () => {
  it('shows where the room is without offering to seek', async () => {
    const view = await render(<FollowProgress currentTime={75} duration={600} />);
    const bar = view.getByRole('progressbar');
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 600, now: 75 });
    expect(bar.props.pointerEvents).toBe('none');
    expect(view.getByText('1:15 / 10:00')).toBeTruthy();
    expect(view.queryByLabelText('Thanh tua')).toBeNull();
  });
});
