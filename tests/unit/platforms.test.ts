import { expect, test } from 'vitest';
import { splitPlatforms } from '../../src/lib/platforms';

test('first three in fixed order are main, the rest are more', () => {
  const r = splitPlatforms({ pandora: 'p', deezer: 'd', spotify: 's', tidal: 't', youtubeMusic: 'y', amazonMusic: 'a' });
  expect(r.main.map(l => l.id)).toEqual(['spotify', 'youtubeMusic', 'deezer']);
  expect(r.more.map(l => l.id)).toEqual(['tidal', 'amazonMusic', 'pandora']);
  expect(r.main[1].name).toBe('YouTube Music');
});
test('apple music takes the third place when present', () => {
  const r = splitPlatforms({ spotify: 's', appleMusic: 'a', youtubeMusic: 'y', tidal: 't' });
  expect(r.main.map(l => l.id)).toEqual(['spotify', 'youtubeMusic', 'appleMusic']);
  expect(r.more.map(l => l.id)).toEqual(['tidal']);
});
test('three or fewer platforms: no more', () => {
  expect(splitPlatforms({ spotify: 's', tidal: 't' }).more).toEqual([]);
});
