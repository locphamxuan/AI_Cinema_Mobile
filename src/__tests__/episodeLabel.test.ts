import { episodeLabel, namedTitle } from '../lib/episodeLabel';

describe('episodeLabel', () => {
  const ofSeason2 = { seasonNumber: 2, episodeNumber: 3, numberInSeason: 1 };

  it('counts an episode within its season, whatever its film-wide number', () => {
    expect(episodeLabel(ofSeason2, 'MULTI_SEASON')).toBe('Tập 1');
    expect(episodeLabel(ofSeason2, 'MULTI_SEASON', true)).toBe('Mùa 2 · Tập 1');
  });

  it('keeps a one-episode season of a multi-season film as a season, never a whole film', () => {
    expect(episodeLabel({ seasonNumber: 3, episodeNumber: 5, numberInSeason: 1 }, 'MULTI_SEASON', true)).toBe('Mùa 3 · Tập 1');
  });

  it('names a feature film as a whole and a series episode by its number', () => {
    expect(episodeLabel({ seasonNumber: 1, episodeNumber: 1, numberInSeason: 1 }, 'FEATURE_FILM')).toBe('Phim trọn bộ');
    expect(episodeLabel({ seasonNumber: 1, episodeNumber: 4, numberInSeason: 4 }, 'EPISODIC_SERIES', true)).toBe('Tập 4');
    expect(episodeLabel({ seasonNumber: 1, episodeNumber: 4 }, null)).toBe('Tập 4');
  });

  it('shows a title only when it says more than the number', () => {
    expect(namedTitle({ ...ofSeason2, title: 'Tập 1' })).toBe(false);
    expect(namedTitle({ ...ofSeason2, title: 'Tập 3' })).toBe(false);
    expect(namedTitle({ ...ofSeason2, title: 'Mưa đầu mùa' })).toBe(true);
  });
});
