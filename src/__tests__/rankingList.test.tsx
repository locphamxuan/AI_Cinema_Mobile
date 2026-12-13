import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { RankingList } from '../components/home/RankingList';
import type { Movie } from '../types/movie';

it('keeps a place of two or three digits on one line, in smaller numerals (13/12/2026)', async () => {
  const movies = Array.from({ length: 100 }, (_, i) => ({ id: `m${i}`, title: `Phim ${i}`, genre: [], posterUrl: '' }) as unknown as Movie);
  await render(<RankingList movies={movies} onMoviePress={() => undefined} />);
  const size = (place: string) => StyleSheet.flatten(screen.getByText(place).props.style).fontSize as number;
  expect(screen.getByText('10').props.numberOfLines).toBe(1);
  expect(size('10')).toBeLessThan(size('9'));
  expect(size('100')).toBeLessThan(size('10'));
});
