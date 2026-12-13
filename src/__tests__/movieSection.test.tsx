import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { MovieSection } from '../components/movie/MovieSection';
import { readMark, useMovieMarksStore } from '../store';
import { sharedColors } from '../theme/colors';
import type { Movie } from '../types/movie';

const movies = ['a', 'b', 'c', 'd'].map((id) => ({ id, title: `Phim ${id}`, genre: [], posterUrl: '', recommendReason: `còn ${id}` }) as unknown as Movie);

describe('MovieSection (13/12/2026)', () => {
  it('lists every film in a grid, three a row, with a yellow heading when highlighted', async () => {
    await render(<MovieSection title="Đang xem dở" movies={movies} onMoviePress={() => undefined} highlight />);
    const cards = movies.map((m) => screen.getByLabelText(m.title));
    const width = StyleSheet.flatten(cards[0].props.style).width as number;
    // Three cards and two gaps fit a 750-wide test screen capped at 600; a fourth does not.
    expect(width * 3 + 20).toBeLessThanOrEqual(600 - 32);
    expect(width * 4 + 30).toBeGreaterThan(600 - 32);
    expect(screen.getByText('còn d')).toBeOnTheScreen();
    expect(StyleSheet.flatten(screen.getByText('Đang xem dở').props.style).color).toBe(sharedColors.coin);
  });
});

describe('readMark', () => {
  it('drops an answer read before the member changed the movie', async () => {
    const keep = jest.fn();
    await readMark('m1', async () => useMovieMarksStore.getState().markChanged('m1'), keep);
    expect(keep).not.toHaveBeenCalled();
    await readMark('m1', async () => 'fresh', keep);
    expect(keep).toHaveBeenCalledWith('fresh');
  });
});
