import { expect, test } from 'vitest';
import { FREEZE_AT_BEAT, record, ringBirthTimes } from '../../src/glitches/044/index';
import { RING_RADII, ringAmplitude } from '../../src/glitches/044/cup';
import { getTrack } from '../../src/lib/tracks';

test('a ring is born on beats 1, 2 and 3; all freeze on beat 4', () => {
  expect(ringBirthTimes(461.54)).toEqual([0, 461.54, 923.08]);
  expect(FREEZE_AT_BEAT).toBe(3);
});

test('record is complete and public-safe', () => {
  expect(record.name).toBe('the kick next door');
  expect(record.fact).toBe('the cover is drawn as if a kick drum is playing in the next room');
  expect(record.mechanism).toBe('rings born on the beat');
  expect(record.material).toBe('cover interior');
  expect(record.trace).toMatch(/\S/);
  expect(record.date).toBe('2026-12-19');
});

test('the Glitch record has one home: the Track file', () => {
  expect(getTrack('044')!.glitch).toEqual(record);
});

test('the Glitch is not live until the artist approves it', () => {
  expect(getTrack('044')!.glitchLive).not.toBe(true);
});

test('rings freeze at the radii and strengths the released cover has', () => {
  // ripple-main.py: radii 145, 320, 490 with amplitudes 1.0, 0.74, 0.50. The first ring born travels furthest.
  expect(RING_RADII).toEqual([490, 320, 145]);
  expect(ringAmplitude(145)).toBeCloseTo(1.0);
  expect(ringAmplitude(320)).toBeCloseTo(0.74);
  expect(ringAmplitude(490)).toBeCloseTo(0.5);
});
