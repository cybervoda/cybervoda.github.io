import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { decide } from '../../src/glitches/decide';

const base = { hasGlitch: true, visited: false, reducedMotion: false, param: null };
test('first visit plays', () => expect(decide(base)).toBe('play'));
test('return visit shows the trace', () => expect(decide({ ...base, visited: true })).toBe('trace'));
test('reduced motion shows the trace', () => expect(decide({ ...base, reducedMotion: true })).toBe('trace'));
test('?glitch=play forces a play', () => expect(decide({ ...base, visited: true, param: 'play' })).toBe('play'));
test('?glitch=off disables', () => expect(decide({ ...base, param: 'off' })).toBe('off'));
test('reduced motion beats ?glitch=play', () => expect(decide({ ...base, reducedMotion: true, param: 'play' })).toBe('trace'));
test('no Glitch for this Track', () => expect(decide({ ...base, hasGlitch: false })).toBe('off'));

// The pre-paint check is a plain inline script that copies decide's rules. Run it against the same table.
const prepaint = readFileSync(new URL('../../src/glitches/prepaint.inline.js', import.meta.url), 'utf8');

type Env = { live: boolean; visited: boolean | 'blocked'; reducedMotion: boolean; param: string | null };

type Fake = { attrs: Record<string, string>; window: { cvGlitchFallback?: { fired: boolean; timer: number } }; timers: { fn: () => void; ms: number }[] };

/** Runs the inline script in a fake page and returns the data-glitch it sets on <html>. */
function runPrepaint(env: Env): string | null {
  return runPrepaintIn(env).attrs['data-glitch'] ?? null;
}

/** Runs the inline script in a fake page; timers are recorded, not run. */
function runPrepaintIn(env: Env): Fake {
  const attrs: Record<string, string> = { 'data-track': '044', 'data-glitch-live': String(env.live) };
  const document = {
    documentElement: {
      getAttribute: (k: string) => attrs[k] ?? null,
      setAttribute: (k: string, v: string) => { attrs[k] = v; },
    },
  };
  const location = { search: env.param === null ? '' : `?glitch=${env.param}` };
  const localStorage = {
    getItem(key: string) {
      if (env.visited === 'blocked') throw new Error('blocked');
      return key === 'cv:glitch:044' && env.visited ? '1' : null;
    },
  };
  const matchMedia = (q: string) => ({ matches: q === '(prefers-reduced-motion: reduce)' && env.reducedMotion });
  const window: Fake['window'] = {};
  const timers: Fake['timers'] = [];
  const setTimeout = (fn: () => void, ms: number) => timers.push({ fn, ms });
  new Function('document', 'location', 'localStorage', 'matchMedia', 'window', 'setTimeout', prepaint)(
    document, location, localStorage, matchMedia, window, setTimeout,
  );
  return { attrs, window, timers };
}

const toAttr = { play: 'pre', trace: 'trace', off: 'off' } as const;

for (const live of [true, false]) {
  for (const visited of [false, true]) {
    for (const reducedMotion of [false, true]) {
      for (const param of [null, 'play', 'off', 'other']) {
        const row = { live, visited, reducedMotion, param };
        test(`pre-paint agrees with decide: ${JSON.stringify(row)}`, () => {
          const mode = decide({ hasGlitch: live || param === 'play', visited, reducedMotion, param });
          expect(runPrepaint(row)).toBe(toAttr[mode]);
        });
      }
    }
  }
}

test('pre-paint: blocked storage counts as a first visit', () => {
  expect(runPrepaint({ live: true, visited: 'blocked', reducedMotion: false, param: null })).toBe('pre');
});

const firstVisit: Env = { live: true, visited: false, reducedMotion: false, param: null };

test('pre-paint fallback: still "pre" after 4.5 s (the page script never ran), the cover is released', () => {
  const page = runPrepaintIn(firstVisit);
  expect(page.timers.map((t) => t.ms)).toEqual([4500]);
  expect(page.window.cvGlitchFallback).toEqual({ fired: false, timer: 1 });
  page.timers[0].fn();
  expect(page.attrs['data-glitch']).toBe('trace');
  expect(page.window.cvGlitchFallback!.fired).toBe(true);
});

test('pre-paint fallback leaves a page alone once the loader has moved it on', () => {
  const page = runPrepaintIn(firstVisit);
  page.attrs['data-glitch'] = 'playing';
  page.timers[0].fn();
  expect(page.attrs['data-glitch']).toBe('playing');
  expect(page.window.cvGlitchFallback!.fired).toBe(false);
});

test('pre-paint fallback is set only on a first visit that will play', () => {
  expect(runPrepaintIn({ ...firstVisit, visited: true }).timers).toEqual([]);
  expect(runPrepaintIn({ ...firstVisit, param: 'off' }).timers).toEqual([]);
  expect(runPrepaintIn({ ...firstVisit, reducedMotion: true }).timers).toEqual([]);
});
