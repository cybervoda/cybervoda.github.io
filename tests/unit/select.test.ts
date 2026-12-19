import { expect, test } from 'vitest';
import { glitchPre } from '../../src/glitches/select';

const record = { name: 'n', fact: 'f', mechanism: 'm', material: 'm', trace: 't', date: '2026-12-19' };
const Pre044 = () => 'pre-044';
const modules = { '../glitches/044/index.ts': () => Promise.resolve({}) };
const pres = { '../glitches/044/Pre.astro': { default: Pre044 } };

test('a Track naming a Glitch whose folder exists gets its opening state', () => {
  expect(glitchPre({ slug: '044', glitch: record }, modules, pres)).toBe(Pre044);
});

test('a Track naming a Glitch whose module folder is missing has no Glitch', () => {
  expect(glitchPre({ slug: 'sendcast', glitch: record }, modules, pres)).toBeUndefined();
});

test('a folder without index.ts or without Pre.astro counts as missing', () => {
  expect(glitchPre({ slug: '044', glitch: record }, {}, pres)).toBeUndefined();
  expect(glitchPre({ slug: '044', glitch: record }, modules, {})).toBeUndefined();
});

test('a Track with no Glitch record has no Glitch, even if a folder exists', () => {
  expect(glitchPre({ slug: '044' }, modules, pres)).toBeUndefined();
});

test('slugs match whole folder names only', () => {
  expect(glitchPre({ slug: '44', glitch: record }, modules, pres)).toBeUndefined();
});
