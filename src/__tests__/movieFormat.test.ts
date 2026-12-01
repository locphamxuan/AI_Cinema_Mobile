import { MOVIE_FORMATS, filterByFormat, groupEpisodesBySeason, movieFormatLabel } from '../lib/movieFormat';

describe('movie format', () => {
  it('distinguishes a feature film, a series and a multi-season film', () => {
    expect(movieFormatLabel('FEATURE_FILM')).toBe('Phim trọn bộ');
    expect(movieFormatLabel('EPISODIC_SERIES')).toBe('Phim nhiều tập');
    expect(movieFormatLabel('MULTI_SEASON')).toBe('Phim nhiều mùa');
    expect(movieFormatLabel(null)).toBeNull();
  });

  it('groups episodes by season in season order without reordering episodes', () => {
    const episodes = [
      { seasonNumber: 2, episodeNumber: 2 },
      { seasonNumber: 1, episodeNumber: 2 },
      { seasonNumber: 2, episodeNumber: 1 },
    ];

    expect(groupEpisodesBySeason(episodes)).toEqual([
      { seasonNumber: 1, episodes: [{ seasonNumber: 1, episodeNumber: 2 }] },
      {
        seasonNumber: 2,
        episodes: [
          { seasonNumber: 2, episodeNumber: 2 },
          { seasonNumber: 2, episodeNumber: 1 },
        ],
      },
    ]);
  });

  it('narrows films to one format and keeps all of them without one', () => {
    const films = [
      { id: 'a', projectType: 'FEATURE_FILM' as const },
      { id: 'b', projectType: 'MULTI_SEASON' as const },
      { id: 'c', projectType: null },
    ];
    expect(filterByFormat(films, 'MULTI_SEASON').map((f) => f.id)).toEqual(['b']);
    expect(filterByFormat(films, null).map((f) => f.id)).toEqual(['a', 'b', 'c']);
    expect(MOVIE_FORMATS.map(movieFormatLabel)).toEqual(['Phim trọn bộ', 'Phim nhiều tập', 'Phim nhiều mùa']);
  });
});
