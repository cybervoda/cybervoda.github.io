import { expect, test } from 'vitest';
import { chapterSeconds, getMix, loadMixes, ringBpm, validateMix, youtubeUrl } from '../../src/lib/mixes';
import { loadTracks } from '../../src/lib/tracks';

test('the released Mix loads with its eight chapters', () => {
  expect(loadMixes().map((m) => m.slug)).toEqual(['after-the-trembita']);
  const mix = getMix('after-the-trembita')!;
  expect(mix.chapters).toHaveLength(8);
  expect(mix.chapters[0]).toEqual({ at: '00:00', title: 'The Call Below' });
});

test('its rings pulse at half its tempo', () => {
  expect(ringBpm(getMix('after-the-trembita')!)).toBe(87);
});

test('no Mix slug is a Track slug', () => {
  const tracks = new Set(loadTracks().map((t) => t.slug));
  for (const mix of loadMixes()) expect(tracks.has(mix.slug), mix.slug).toBe(false);
});

test('chapter times read as seconds', () => {
  expect(chapterSeconds('00:00')).toBe(0);
  expect(chapterSeconds('03:40')).toBe(220);
  expect(chapterSeconds('1:03:40')).toBe(3820);
  expect(chapterSeconds('3:4')).toBeNaN();
});

test('YouTube links start at the chapter', () => {
  expect(youtubeUrl('2fq-TFuaVUI')).toBe('https://www.youtube.com/watch?v=2fq-TFuaVUI');
  expect(youtubeUrl('2fq-TFuaVUI', 220)).toBe('https://www.youtube.com/watch?v=2fq-TFuaVUI&t=220s');
});

const good = () => structuredClone(getMix('after-the-trembita')!);
const file = '../data/mixes/after-the-trembita.json';

test('a bad Mix file throws with its file name', () => {
  expect(() => validateMix(file, { ...good(), youtubeId: 'nope' })).toThrow(/after-the-trembita\.json.*youtubeId/);
  expect(() => validateMix(file, { ...good(), cover: '/covers/x.jpg' })).toThrow(/cover/);
  expect(() => validateMix(file, { ...good(), slug: 'other' })).toThrow(/file name/);
});

test('chapters must start at 00:00 and run in order', () => {
  const late = good();
  late.chapters[0].at = '00:10';
  expect(() => validateMix(file, late)).toThrow(/00:00/);
  const back = good();
  back.chapters[2].at = '01:00';
  expect(() => validateMix(file, back)).toThrow(/chapter 3/);
  expect(() => validateMix(file, { ...good(), chapters: [] })).toThrow(/chapters/);
});
