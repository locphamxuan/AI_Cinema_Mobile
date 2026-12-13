import { renderApp, settle } from './system/support/harness';
import { fireEvent, screen } from '@testing-library/react-native';
import ExploreScreen from '../../app/(tabs)/explore';
import { useCatalogStore } from '../store';
import type { Movie } from '../types/movie';

const film = (id: string, projectType: Movie['projectType'], genre: string[]) =>
  ({ id, title: `Phim ${id}`, projectType, genre, posterUrl: `${id}.jpg`, description: '', episodes: [] }) as unknown as Movie;

describe('Khám phá (13/12/2026)', () => {
  it('filters by format with a count on each card, and shows the genres of that format', async () => {
    useCatalogStore.setState({
      movies: [film('a', 'FEATURE_FILM', ['Hành động']), film('b', 'MULTI_SEASON', ['Cyberpunk', 'Hành động'])],
    });
    await renderApp(<ExploreScreen />);
    await settle();
    expect(screen.getAllByRole('radio').map((r) => r.props.accessibilityLabel)).toEqual([
      'Tất cả, 2 phim',
      'Phim trọn bộ, 1 phim',
      'Phim nhiều tập, 0 phim',
      'Phim nhiều mùa, 1 phim',
    ]);

    await fireEvent.press(screen.getByRole('radio', { name: 'Phim trọn bộ, 1 phim' }));
    expect(screen.getByRole('radio', { name: 'Phim trọn bộ, 1 phim' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByLabelText('Hành động, 1 phim')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Cyberpunk, 1 phim')).toBeNull();

    await fireEvent.press(screen.getByRole('radio', { name: 'Phim nhiều tập, 0 phim' }));
    expect(screen.getByText('Chưa có phim nào thuộc loại này.')).toBeOnTheScreen();
  });
});
