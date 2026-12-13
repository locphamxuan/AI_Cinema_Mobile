import type { Movie } from '../types/movie';

export type HomeTabKey = 'recommend' | 'ranking' | 'new' | 'genre';

export const HOME_TABS: { key: HomeTabKey; label: string }[] = [
  { key: 'recommend', label: 'Đề xuất' },
  { key: 'ranking', label: 'Xếp hạng' },
  { key: 'new', label: 'Phim mới' },
  { key: 'genre', label: 'Thể loại' },
];

export const ALL_GENRES = 'Tất cả';

/** Newest release year first; movies with the same year keep the order the BE gave (newest created first). */
export function newestFirst(movies: Movie[]): Movie[] {
  return movies
    .map((movie, index) => ({ movie, index }))
    .sort((a, b) => (b.movie.year || 0) - (a.movie.year || 0) || a.index - b.index)
    .map((entry) => entry.movie);
}

/** Genres that appear in the catalog, the most used first; ties keep first-seen order. */
export function collectGenres(movies: Movie[]): string[] {
  const counts = new Map<string, number>();
  for (const movie of movies) {
    for (const name of movie.genre) {
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

export interface GenreShelf {
  name: string;
  count: number;
  /** A poster no other genre shows; empty when every film of the genre already stands for another one. */
  cover: string;
}

/**
 * One shelf per genre for the Khám phá screen, the fullest first. A film with several genres lends its poster to only
 * one of them (owner, 13/12/2026); a genre may hand its poster over when it has another, so as many as possible get one.
 */
export function genreShelves(movies: Movie[]): GenreShelf[] {
  const names = collectGenres(movies);
  const inGenre = new Map(names.map((name) => [name, movies.filter((movie) => movie.genre.includes(name))]));
  const ownerOf = new Map<string, string>();
  const claim = (name: string, tried: Set<string>): boolean => {
    for (const { posterUrl } of inGenre.get(name) ?? []) {
      if (!posterUrl || tried.has(posterUrl)) continue;
      tried.add(posterUrl);
      const owner = ownerOf.get(posterUrl);
      if (owner === undefined || claim(owner, tried)) {
        ownerOf.set(posterUrl, name);
        return true;
      }
    }
    return false;
  };
  names.forEach((name) => claim(name, new Set()));
  const coverOf = new Map([...ownerOf].map(([poster, name]) => [name, poster]));
  return names.map((name) => ({ name, count: inGenre.get(name)?.length ?? 0, cover: coverOf.get(name) ?? '' }));
}

export function filterByGenre(movies: Movie[], genre: string): Movie[] {
  if (genre === ALL_GENRES) return movies;
  return movies.filter((movie) => movie.genre.includes(genre));
}

/** A rotating window over the catalog, so "Đổi mới" shows different films without a server round trip. */
export function suggestionPage(movies: Movie[], page: number, size: number): Movie[] {
  if (movies.length === 0 || size <= 0) return [];
  if (movies.length <= size) return movies;
  const start = (((page * size) % movies.length) + movies.length) % movies.length;
  return Array.from({ length: size }, (_, i) => movies[(start + i) % movies.length]);
}

const MAX_RECENT_SEARCHES = 8;

/** Puts the term first, drops an earlier copy (case-insensitive) and keeps the list short. */
export function addRecentSearch(list: string[], term: string): string[] {
  const clean = term.trim();
  if (!clean) return list;
  const rest = list.filter((item) => item.toLowerCase() !== clean.toLowerCase());
  return [clean, ...rest].slice(0, MAX_RECENT_SEARCHES);
}
