import { expect, test } from 'vitest';
import { layerTimes, record } from '../../src/glitches/sendcast/index';
import { LAYERS, ORANGE, TRACE } from '../../src/glitches/sendcast/grid';
import { getTrack } from '../../src/lib/tracks';

test('four layers on beats 1, 2, 3 and the half-beat before 4; orange on beat 4', () => {
  const b = 483.87;
  expect(layerTimes(b)).toEqual({ layers: [0, b, 2 * b, 2.5 * b], orange: 3 * b });
});

test('grid has four layers and one orange square', () => {
  expect(LAYERS).toHaveLength(4);
  expect(ORANGE).toHaveLength(1);
});

test('record', () => {
  expect(record.name).toBe('draw distance');
  expect(record.fact).toBe('in the video the castle loads in piece by piece');
  expect(record.mechanism).toBe('pop-in');
  expect(record.material).toBe('cover');
  expect(record.trace).toMatch(/\S/);
  expect(record.date).toBe('2026-12-19');
});

test('the Glitch record has one home: the Track file', () => {
  expect(getTrack('sendcast')!.glitch).toEqual(record);
});

test('the Glitch is not live until the artist approves it', () => {
  expect(getTrack('sendcast')!.glitchLive).not.toBe(true);
});

test('the layers are the S in four bands of rows, bottom (darkest) first, twelve squares each', () => {
  const rows = LAYERS.map((l) => [...new Set(l.cells.map(([, r]) => r))].sort((a, b) => a - b));
  expect(rows).toEqual([
    [22, 23, 24, 25, 26],
    [16, 17, 18, 19, 20],
    [10, 11, 12, 13, 14],
    [4, 5, 6, 7, 8],
  ]);
  for (const l of LAYERS) expect(l.cells).toHaveLength(12);
  // Darkest first: each layer is lighter than the one before it.
  const light = (hex: string) => [1, 3, 5].reduce((s, i) => s + parseInt(hex.slice(i, i + 2), 16), 0);
  for (let i = 1; i < LAYERS.length; i++) expect(light(LAYERS[i].fill)).toBeGreaterThan(light(LAYERS[i - 1].fill));
});

test('the trace moves the orange square one grid step up, onto empty ground', () => {
  const [[col, row]] = ORANGE;
  expect(TRACE).toEqual([col, row - 1]);
  const taken = LAYERS.flatMap((l) => l.cells.map(([c, r]) => `${c},${r}`));
  expect(taken).not.toContain(`${TRACE[0]},${TRACE[1]}`);
});
