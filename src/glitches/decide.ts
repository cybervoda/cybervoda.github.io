import type { GlitchMode } from './types';

export type { GlitchMode };

/**
 * Whether this visit plays the Glitch, shows only its trace, or shows nothing.
 * prepaint.inline.js repeats these rules before first paint; tests/unit/decide.test.ts holds both to one table.
 */
export function decide(input: { hasGlitch: boolean; visited: boolean; reducedMotion: boolean; param: string | null }): GlitchMode {
  const { hasGlitch, visited, reducedMotion, param } = input;
  if (!hasGlitch || param === 'off') return 'off';
  if (reducedMotion) return 'trace';
  if (param === 'play') return 'play';
  return visited ? 'trace' : 'play';
}
