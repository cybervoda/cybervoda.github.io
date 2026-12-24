import { expect, test } from 'vitest';
import { LAYERS, ORANGE } from '../../src/glitches/sendcast/grid';
import { getTrack } from '../../src/lib/tracks';

// The Glitch itself needs a browser to load: tests/e2e/glitch-play.spec.ts plays it.
test('sendcast plays "out of bounds" for visitors: the artist approved it', () => {
  expect(getTrack('sendcast')!.glitchLive).toBe(true);
  expect(getTrack('sendcast')!.glitch!.name).toBe('out of bounds');
});

test('the floor plan is the S in four bands of rows, bottom first, twelve squares each, and one orange square', () => {
  const rows = LAYERS.map((l) => [...new Set(l.map(([, r]) => r))].sort((a, b) => a - b));
  expect(rows).toEqual([
    [22, 23, 24, 25, 26],
    [16, 17, 18, 19, 20],
    [10, 11, 12, 13, 14],
    [4, 5, 6, 7, 8],
  ]);
  for (const l of LAYERS) expect(l).toHaveLength(12);
  expect(ORANGE).toHaveLength(1);
});
