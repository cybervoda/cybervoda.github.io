import { expect, test } from 'vitest';
import { beatMs } from '../../src/scripts/rings';

test('beat length', () => {
  expect(beatMs(130)).toBeCloseTo(461.54, 2);
  expect(beatMs(124)).toBeCloseTo(483.87, 2);
});
