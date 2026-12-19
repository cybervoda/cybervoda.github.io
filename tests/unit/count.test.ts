import { afterEach, expect, test, vi } from 'vitest';
import { count, sourceTag } from '../../src/scripts/count';

const g = globalThis as any;

afterEach(() => {
  delete g.goatcounter;
  vi.useRealTimers();
});

test('source tag is read and cleaned', () => {
  expect(sourceTag('?s=tiktok')).toBe('tiktok');
  expect(sourceTag('?s=<script>')).toBeUndefined();
  expect(sourceTag('')).toBeUndefined();
});

test('source tag allows lowercase letters, digits and - up to 24 characters only', () => {
  expect(sourceTag('?x=1&s=ig-story-2')).toBe('ig-story-2');
  expect(sourceTag('?s=' + 'a'.repeat(24))).toBe('a'.repeat(24));
  expect(sourceTag('?s=' + 'a'.repeat(25))).toBeUndefined();
  expect(sourceTag('?s=TikTok')).toBeUndefined();
  expect(sourceTag('?s=tik_tok')).toBeUndefined();
  expect(sourceTag('?s=')).toBeUndefined();
});

test('count is silent without goatcounter', () => {
  expect(() => count('play/044/spotify')).not.toThrow();
});

test('count sends the event to goatcounter', () => {
  const calls: unknown[] = [];
  g.goatcounter = { count: (o: unknown) => calls.push(o) };
  count('more/044');
  expect(calls).toEqual([{ path: 'more/044', title: 'more/044', event: true, referrer: undefined }]);
});

test('count never throws when goatcounter does', () => {
  g.goatcounter = { count: () => { throw new Error('blocked'); } };
  expect(() => count('video/044')).not.toThrow();
});

test('a repeat of the same event within 1500 ms is counted once (a double tap)', () => {
  vi.useFakeTimers({ now: 1_000_000 });
  const calls: { path: string }[] = [];
  g.goatcounter = { count: (o: { path: string }) => calls.push(o) };
  count('play/044/deezer');
  vi.advanceTimersByTime(300);
  count('play/044/deezer');
  vi.advanceTimersByTime(1199);
  count('play/044/deezer');
  expect(calls.map(c => c.path)).toEqual(['play/044/deezer']);
});

test('the same event after 1500 ms, or a different event at once, is counted again', () => {
  vi.useFakeTimers({ now: 2_000_000 });
  const calls: { path: string }[] = [];
  g.goatcounter = { count: (o: { path: string }) => calls.push(o) };
  count('play/044/tidal');
  count('more/044');
  vi.advanceTimersByTime(1500);
  count('play/044/tidal');
  expect(calls.map(c => c.path)).toEqual(['play/044/tidal', 'more/044', 'play/044/tidal']);
});
