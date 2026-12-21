// Mixes: long DJ mixes that live on YouTube. One data file per Mix, src/data/mixes/<slug>.json, and one 16:9 picture.
// A Mix page is served at /<slug>/, beside the Track pages, so a slug must not be a Track's or a reserved one.
import { loadTracks } from './tracks';

export type Chapter = { at: string; title: string };

export type Mix = {
  slug: string;
  title: string;
  released: string;
  /** The mix's tempo. Its rings pulse at half of it, so a drum and bass mix does not flicker (ringBpm). */
  bpm: number;
  minutes: number;
  youtubeId: string;
  /** 16:9 picture, a site path such as /mixes/<slug>.jpg; also the share image. */
  cover: string;
  chapters: Chapter[];
};

/** Root-level paths the site already uses for its own pages. */
export const RESERVED_SLUGS = ['mixes', '404', 'fonts', 'img', 'covers', '_astro', '_demo'];

const files = import.meta.glob<unknown>('../data/mixes/*.json', { eager: true, import: 'default' });

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9-]+$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const TIME = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isText(v: unknown): v is string {
  return typeof v === 'string' && v.trim() !== '';
}

/** "03:40" or "1:03:40" as seconds; NaN when it is neither. */
export function chapterSeconds(at: string): number {
  const m = TIME.exec(at);
  if (!m) return NaN;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

/** The mix on YouTube, from a chapter's start when given. A plain https link, so the YouTube app takes it on a phone. */
export function youtubeUrl(id: string, seconds = 0): string {
  return `https://www.youtube.com/watch?v=${id}${seconds > 0 ? `&t=${seconds}s` : ''}`;
}

/** The tempo the rings pulse at: half the mix's tempo. */
export function ringBpm(mix: Mix): number {
  return mix.bpm / 2;
}

/** Checks one Mix file; throws with the file name on the first problem. */
export function validateMix(file: string, data: unknown): Mix {
  const fail = (problem: string): never => {
    throw new Error(`Bad Mix file ${file}: ${problem}`);
  };
  if (!isObject(data)) return fail('not a JSON object');

  const expectedSlug = file.replace(/^.*\//, '').replace(/\.json$/, '');
  if (!isText(data.slug) || !SLUG.test(data.slug)) fail('slug must be lowercase letters, digits and -');
  if (data.slug !== expectedSlug) fail(`slug "${String(data.slug)}" must match the file name "${expectedSlug}"`);
  if (!isText(data.title)) fail('title must be a non-empty string');
  if (typeof data.released !== 'string' || !DATE.test(data.released)) fail('released must be YYYY-MM-DD');
  if (typeof data.bpm !== 'number' || !(data.bpm > 0)) fail('bpm must be a positive number');
  if (typeof data.minutes !== 'number' || !(data.minutes > 0)) fail('minutes must be a positive number');
  if (typeof data.youtubeId !== 'string' || !YOUTUBE_ID.test(data.youtubeId)) fail('youtubeId must be an 11-character YouTube id');
  if (typeof data.cover !== 'string' || !data.cover.startsWith('/mixes/')) fail('cover must start with /mixes/');

  if (!Array.isArray(data.chapters) || data.chapters.length === 0) return fail('chapters must be a non-empty list');
  let previous = -1;
  data.chapters.forEach((chapter: unknown, i: number) => {
    if (!isObject(chapter) || !isText(chapter.title)) fail(`chapter ${i + 1} needs a title`);
    const at = (chapter as Record<string, unknown>).at;
    const seconds = typeof at === 'string' ? chapterSeconds(at) : NaN;
    if (Number.isNaN(seconds)) fail(`chapter ${i + 1} "at" must be mm:ss or h:mm:ss`);
    if (i === 0 && seconds !== 0) fail('the first chapter must start at 00:00');
    if (seconds <= previous) fail(`chapter ${i + 1} must start after chapter ${i}`);
    previous = seconds;
  });

  return data as Mix;
}

/** All Mixes, newest first. Throws if a Mix's slug is a Track's or a reserved one. */
export function loadMixes(): Mix[] {
  const taken = new Set([...RESERVED_SLUGS, ...loadTracks().map((t) => t.slug)]);
  return Object.entries(files)
    .map(([file, data]) => validateMix(file, data))
    .map((mix) => {
      if (taken.has(mix.slug)) throw new Error(`Bad Mix file ${mix.slug}.json: the slug "${mix.slug}" is already used`);
      return mix;
    })
    .sort((a, b) => (a.released < b.released ? 1 : a.released > b.released ? -1 : 0));
}

export function getMix(slug: string): Mix | undefined {
  return loadMixes().find((m) => m.slug === slug);
}
