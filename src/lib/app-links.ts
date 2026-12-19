// Opening a platform's app on the Track. Every value here comes from the table in docs/app-links.md, which links
// the source for each one. A platform/OS pair with no documented form gets null and the plain web link stays.
import type { PlatformId } from './platforms';

export type Os = 'ios' | 'android' | 'other';

/** iPhone/iPad/iPod or Android from the user agent; everything else (desktop, iPad asking for desktop sites) is 'other'. */
export function detectOs(ua: string): Os {
  if (/\b(iPhone|iPad|iPod)\b/.test(ua)) return 'ios';
  if (/\bAndroid\b/.test(ua)) return 'android';
  return 'other';
}

export type InAppBrowser = 'instagram' | 'facebook' | 'tiktok';

// The markers these apps put in their in-app browser's user agent: Instagram ("Instagram <version>"),
// Facebook ("FBAN/", "FBAV/", "FB_IAB/"), TikTok ("musical_ly_<version>", "BytedanceWebview").
// YouTube's in-app browser has no documented marker, so it cannot be recognised (docs/app-links.md).
const IN_APP: ReadonlyArray<[InAppBrowser, RegExp]> = [
  ['instagram', /\bInstagram\b/],
  ['tiktok', /\bmusical_ly_|\bBytedanceWebview\b/],
  ['facebook', /\bFBAN\/|\bFBAV\/|\bFB_IAB\//],
];

/** Which in-app browser (Instagram, Facebook or TikTok) the user agent is, or null for any other browser. */
export function inAppBrowser(ua: string): InAppBrowser | null {
  for (const [browser, marker] of IN_APP) if (marker.test(ua)) return browser;
  return null;
}

/** True inside the in-app browsers of Instagram, Facebook and TikTok. */
export function isInAppBrowser(ua: string): boolean {
  return inAppBrowser(ua) !== null;
}

export type VerifiedPair = { browser: InAppBrowser; os: Os; platform: PlatformId };

/**
 * The pairs where trying the app link was verified on a real phone (docs/app-links.md, phone checklist). Only these
 * try the app; every other tap is the plain https link. Empty at launch: a verified row is turned on by adding one
 * line here, for example { browser: 'instagram', os: 'android', platform: 'spotify' }.
 */
export const VERIFIED: ReadonlyArray<VerifiedPair> = [];

/** True when this in-app browser, OS and platform is a verified pair. */
export function isVerified(
  browser: InAppBrowser,
  os: Os,
  platform: PlatformId,
  verified: ReadonlyArray<VerifiedPair> = VERIFIED,
): boolean {
  return verified.some((v) => v.browser === browser && v.os === os && v.platform === platform);
}

// Android: the package each platform's own /.well-known/assetlinks.json names for the host of its Track links.
// Tidal is missing on purpose: listen.tidal.com's assetlinks.json does not verify (it redirects).
const ANDROID_APPS: Partial<Record<PlatformId, { host: string; pkg: string }>> = {
  spotify: { host: 'open.spotify.com', pkg: 'com.spotify.music' },
  youtubeMusic: { host: 'music.youtube.com', pkg: 'com.google.android.apps.youtube.music' },
  appleMusic: { host: 'music.apple.com', pkg: 'com.apple.android.music' },
  deezer: { host: 'www.deezer.com', pkg: 'deezer.android.app' },
  amazonMusic: { host: 'music.amazon.com', pkg: 'com.amazon.mp3' },
  pandora: { host: 'www.pandora.com', pkg: 'com.pandora.android' },
};

// iOS: only Spotify documents a scheme for a Track, spotify:track:<id>.
const SPOTIFY_TRACK = /^\/track\/([A-Za-z0-9]{22})$/;

/** The link that opens the app on this Track, or null when no documented one exists. */
export function appUrl(id: PlatformId, webUrl: string, os: Os): string | null {
  if (os === 'other') return null;
  let url: URL;
  try {
    url = new URL(webUrl);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;

  if (os === 'ios') {
    if (id !== 'spotify' || url.hostname !== 'open.spotify.com') return null;
    const m = SPOTIFY_TRACK.exec(url.pathname);
    return m ? `spotify:track:${m[1]}` : null;
  }

  const app = ANDROID_APPS[id];
  if (!app || url.hostname !== app.host) return null;
  // Chrome's intent syntax: the unchanged https link for that package, and the web link for Android's own fallback.
  return `intent://${url.host}${url.pathname}${url.search}#Intent;scheme=https;package=${app.pkg};S.browser_fallback_url=${encodeURIComponent(webUrl)};end`;
}
