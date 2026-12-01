import { groupEpisodesBySeason, movieFormatLabel } from '../lib/movieFormat';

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
});
