import type { Track } from '../lib/tracks';

/**
 * The opening state (Pre.astro) of a Track's Glitch, or undefined when its page has no Glitch: the Track names none,
 * or its folder src/glitches/<slug>/ lacks index.ts or Pre.astro (a Glitch not built yet). Takes import.meta.glob
 * results, keyed by path ending in /<slug>/index.ts and /<slug>/Pre.astro.
 */
export function glitchPre<P>(
  track: Pick<Track, 'slug' | 'glitch'>,
  modules: Record<string, unknown>,
  pres: Record<string, { default: P }>,
): P | undefined {
  if (!track.glitch) return undefined;
  const find = <T>(files: Record<string, T>, name: string) =>
    Object.entries(files).find(([path]) => path.endsWith(`/${track.slug}/${name}`))?.[1];
  return find(modules, 'index.ts') ? find(pres, 'Pre.astro')?.default : undefined;
}
