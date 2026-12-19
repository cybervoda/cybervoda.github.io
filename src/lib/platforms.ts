export type PlatformId =
  | 'spotify'
  | 'youtubeMusic'
  | 'appleMusic'
  | 'deezer'
  | 'tidal'
  | 'amazonMusic'
  | 'pandora';

export type PlatformLink = { id: PlatformId; name: string; url: string };

export const PLATFORM_ORDER: PlatformId[] = [
  'spotify',
  'youtubeMusic',
  'appleMusic',
  'deezer',
  'tidal',
  'amazonMusic',
  'pandora',
];

export const PLATFORM_NAMES: Record<PlatformId, string> = {
  spotify: 'Spotify',
  youtubeMusic: 'YouTube Music',
  appleMusic: 'Apple Music',
  deezer: 'Deezer',
  tidal: 'Tidal',
  amazonMusic: 'Amazon Music',
  pandora: 'Pandora',
};

const MAIN_COUNT = 3;

/** The first three platforms the Track has, in fixed order, are main; the rest go behind "more". */
export function splitPlatforms(
  platforms: Partial<Record<PlatformId, string>>,
): { main: PlatformLink[]; more: PlatformLink[] } {
  const links: PlatformLink[] = PLATFORM_ORDER.filter((id) => platforms[id]).map((id) => ({
    id,
    name: PLATFORM_NAMES[id],
    url: platforms[id] as string,
  }));
  return { main: links.slice(0, MAIN_COUNT), more: links.slice(MAIN_COUNT) };
}
