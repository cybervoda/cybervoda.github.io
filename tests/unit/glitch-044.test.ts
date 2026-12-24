import { expect, test } from 'vitest';
import { getTrack } from '../../src/lib/tracks';

// The Glitch itself needs a browser to load: tests/e2e/glitch-play.spec.ts plays it.
test('044 plays "the next room" for visitors: the artist approved it', () => {
  expect(getTrack('044')!.glitchLive).toBe(true);
  expect(getTrack('044')!.glitch!.name).toBe('the next room');
});
