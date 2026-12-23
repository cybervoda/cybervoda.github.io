import { expect, test } from 'vitest';
import { getTrack, loadTracks, validateTrack } from '../../src/lib/tracks';
import { t } from '../../src/lib/strings';

test('both released Tracks load, newest first', () => {
  expect(loadTracks().map(t => t.slug)).toEqual(['044', 'sendcast']);
});
test('044 has six platforms and 130 bpm', () => {
  const t = getTrack('044')!;
  expect(Object.keys(t.platforms)).toHaveLength(6);
  expect(t.bpm).toBe(130);
});
test('every platform url is https', () => {
  for (const t of loadTracks()) for (const u of Object.values(t.platforms)) expect(u).toMatch(/^https:\/\//);
});
test('missing string key throws', () => { expect(() => t('nope')).toThrow(); });
test('a bad Track file throws with its file name', () => {
  const bad = { ...getTrack('044')!, platforms: { spotify: 'http://open.spotify.com/x' } };
  expect(() => validateTrack('../data/tracks/044.json', bad)).toThrow(/044\.json/);
});
test('a Track with no video is valid', () => {
  const { video: _, ...noVideo } = { ...getTrack('044')!, video: { youtubeId: 'aaaaaaaaaaa', public: false } };
  expect(validateTrack('../data/tracks/044.json', noVideo).video).toBeUndefined();
});
test('a Track with a video is still checked', () => {
  const bad = { ...getTrack('044')!, video: { youtubeId: '', public: true } };
  expect(() => validateTrack('../data/tracks/044.json', bad)).toThrow(/video/);
});
// An unlisted music video's id stays out of this public repo until the video is public. Only sendcast's is.
test('only sendcast holds a video; the unlisted ones stay out', () => {
  for (const track of loadTracks()) {
    if (track.slug === 'sendcast') expect(track.video).toEqual({ youtubeId: 'DhIjSrGOXSs', public: true });
    else expect(track.video, track.slug).toBeUndefined();
  }
});
