import { PLATFORM_ORDER, type PlatformId } from './platforms';

export type GlitchRecord = {
  name: string;
  fact: string;
  mechanism: string;
  material: string;
  trace: string;
  date: string;
};

export type Track = {
  slug: string;
  title: string;
  released: string;
  bpm: number;
  cover: string;
  platforms: Partial<Record<PlatformId, string>>;
  video?: { youtubeId: string; public: boolean };
  glitch?: GlitchRecord;
  /** False until the artist has approved that Glitch on his phone. */
  glitchLive?: boolean;
};

const files = import.meta.glob<unknown>('../data/tracks/*.json', { eager: true, import: 'default' });

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const GLITCH_FIELDS = ['name', 'fact', 'mechanism', 'material', 'trace', 'date'] as const;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isText(v: unknown): v is string {
  return typeof v === 'string' && v.trim() !== '';
}

/** Checks one Track file; throws with the file name on the first problem. */
export function validateTrack(file: string, data: unknown): Track {
  const fail = (problem: string): never => {
    throw new Error(`Bad Track file ${file}: ${problem}`);
  };
  if (!isObject(data)) return fail('not a JSON object');

  const expectedSlug = file.replace(/^.*\//, '').replace(/\.json$/, '');
  if (!isText(data.slug)) fail('slug must be a non-empty string');
  if (data.slug !== expectedSlug) fail(`slug "${String(data.slug)}" must match the file name "${expectedSlug}"`);
  if (!isText(data.title)) fail('title must be a non-empty string');
  if (typeof data.released !== 'string' || !DATE.test(data.released)) fail('released must be YYYY-MM-DD');
  if (typeof data.bpm !== 'number' || !(data.bpm > 0)) fail('bpm must be a positive number');
  if (typeof data.cover !== 'string' || !data.cover.startsWith('/covers/')) fail('cover must start with /covers/');

  if (!isObject(data.platforms)) return fail('platforms must be an object');
  const ids = Object.keys(data.platforms);
  if (ids.length === 0) fail('platforms must have at least one link');
  for (const id of ids) {
    if (!(PLATFORM_ORDER as string[]).includes(id)) fail(`unknown platform "${id}"`);
    const url = data.platforms[id];
    if (typeof url !== 'string' || !url.startsWith('https://')) fail(`platform "${id}" url must start with https://`);
  }

  if (data.video !== undefined) {
    if (!isObject(data.video) || !isText(data.video.youtubeId) || typeof data.video.public !== 'boolean') {
      fail('video must be { youtubeId: string, public: boolean }');
    }
  }
  if (data.glitch !== undefined) {
    if (!isObject(data.glitch)) return fail('glitch must be an object');
    for (const field of GLITCH_FIELDS) {
      if (!isText(data.glitch[field])) fail(`glitch.${field} must be a non-empty string`);
    }
  }
  if (data.glitchLive !== undefined && typeof data.glitchLive !== 'boolean') fail('glitchLive must be true or false');

  return data as Track;
}

/** All Tracks, newest release first. */
export function loadTracks(): Track[] {
  return Object.entries(files)
    .map(([file, data]) => validateTrack(file, data))
    .sort((a, b) => b.released.localeCompare(a.released));
}

export function getTrack(slug: string): Track | undefined {
  return loadTracks().find((track) => track.slug === slug);
}
