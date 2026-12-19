import { expect, test } from 'vitest';
import { appUrl, detectOs, inAppBrowser, isInAppBrowser, isVerified, VERIFIED } from '../../src/lib/app-links';
import type { PlatformId } from '../../src/lib/platforms';
import t044 from '../../src/data/tracks/044.json';
import sendcast from '../../src/data/tracks/sendcast.json';

// Every expected string comes from the table in docs/app-links.md.

test('os detection', () => {
  expect(detectOs('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe('ios');
  expect(detectOs('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe('android');
  expect(detectOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('other');
});

test('in-app browsers are recognised', () => {
  expect(isInAppBrowser('... Instagram 350.0.0.0 ...')).toBe(true);
  expect(isInAppBrowser('... musical_ly_38.0.0 ... BytedanceWebview ...')).toBe(true);
  expect(isInAppBrowser('Mozilla/5.0 (iPhone) Version/18.0 Mobile Safari/604.1')).toBe(false);
});

test('facebook in-app browsers are recognised, plain browsers are not', () => {
  expect(isInAppBrowser('Mozilla/5.0 (iPhone) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.0]')).toBe(true);
  expect(isInAppBrowser('Mozilla/5.0 (Linux; Android 15; wv) [FB_IAB/FB4A;FBAV/450.0.0.0;]')).toBe(true);
  expect(isInAppBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/131.0 Mobile Safari/537.36')).toBe(false);
});

test('which in-app browser it is', () => {
  expect(inAppBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9) Instagram 350.0.0.0')).toBe('instagram');
  expect(inAppBrowser('Mozilla/5.0 (iPhone) Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.0]')).toBe('facebook');
  expect(inAppBrowser('Mozilla/5.0 (Linux; Android 15; wv) [FB_IAB/FB4A;FBAV/450.0.0.0;]')).toBe('facebook');
  expect(inAppBrowser('... musical_ly_38.0.0 ... BytedanceWebview ...')).toBe('tiktok');
  expect(inAppBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/131.0 Mobile Safari/537.36')).toBeNull();
});

// App opening is off until a pair is verified on a real phone (docs/app-links.md).
test('no pair is verified at launch', () => {
  expect(VERIFIED).toEqual([]);
  expect(isVerified('instagram', 'android', 'spotify')).toBe(false);
});

test('a pair is verified only when its exact row is listed', () => {
  const list = [{ browser: 'instagram', os: 'android', platform: 'spotify' }] as const;
  expect(isVerified('instagram', 'android', 'spotify', list)).toBe(true);
  expect(isVerified('tiktok', 'android', 'spotify', list)).toBe(false);
  expect(isVerified('instagram', 'ios', 'spotify', list)).toBe(false);
  expect(isVerified('instagram', 'android', 'deezer', list)).toBe(false);
});

test('desktop never gets an app link', () => {
  expect(appUrl('spotify', 'https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ', 'other')).toBeNull();
  for (const [id, url] of Object.entries(t044.platforms)) expect(appUrl(id as PlatformId, url, 'other')).toBeNull();
});

// iOS: only Spotify documents a scheme for a Track (spotify:track:<id>).
test('ios spotify: the documented spotify: URI', () => {
  expect(appUrl('spotify', t044.platforms.spotify, 'ios')).toBe('spotify:track:6OQCGqaGoQcsjTIwMwKIjQ');
  expect(appUrl('spotify', sendcast.platforms.spotify, 'ios')).toBe('spotify:track:5xlbhkHt9Vo9Hj8WExZizl');
});
test('ios youtube music: none documented', () => {
  expect(appUrl('youtubeMusic', t044.platforms.youtubeMusic, 'ios')).toBeNull();
});
test('ios apple music: none documented', () => {
  expect(appUrl('appleMusic', sendcast.platforms.appleMusic, 'ios')).toBeNull();
});
test('ios deezer: none documented', () => {
  expect(appUrl('deezer', t044.platforms.deezer, 'ios')).toBeNull();
});
test('ios tidal: none documented', () => {
  expect(appUrl('tidal', t044.platforms.tidal, 'ios')).toBeNull();
});
test('ios amazon music: none documented', () => {
  expect(appUrl('amazonMusic', t044.platforms.amazonMusic, 'ios')).toBeNull();
});
test('ios pandora: none documented', () => {
  expect(appUrl('pandora', t044.platforms.pandora, 'ios')).toBeNull();
});

// Android: Chrome's intent:// form, carrying the unchanged https link to the package that the platform's own
// assetlinks.json names for that host, with the web link as S.browser_fallback_url.
test('android spotify', () => {
  expect(appUrl('spotify', t044.platforms.spotify, 'android')).toBe(
    'intent://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ#Intent;scheme=https;package=com.spotify.music;S.browser_fallback_url=https%3A%2F%2Fopen.spotify.com%2Ftrack%2F6OQCGqaGoQcsjTIwMwKIjQ;end',
  );
});
test('android youtube music', () => {
  expect(appUrl('youtubeMusic', t044.platforms.youtubeMusic, 'android')).toBe(
    'intent://music.youtube.com/watch?v=_VsZoF67ppc#Intent;scheme=https;package=com.google.android.apps.youtube.music;S.browser_fallback_url=https%3A%2F%2Fmusic.youtube.com%2Fwatch%3Fv%3D_VsZoF67ppc;end',
  );
});
test('android apple music', () => {
  expect(appUrl('appleMusic', sendcast.platforms.appleMusic, 'android')).toBe(
    'intent://music.apple.com/us/album/sendcast/6849012231?i=6849012234#Intent;scheme=https;package=com.apple.android.music;S.browser_fallback_url=https%3A%2F%2Fmusic.apple.com%2Fus%2Falbum%2Fsendcast%2F6849012231%3Fi%3D6849012234;end',
  );
});
test('android deezer', () => {
  expect(appUrl('deezer', t044.platforms.deezer, 'android')).toBe(
    'intent://www.deezer.com/track/4488174872#Intent;scheme=https;package=deezer.android.app;S.browser_fallback_url=https%3A%2F%2Fwww.deezer.com%2Ftrack%2F4488174872;end',
  );
});
test('android tidal: listen.tidal.com is not a verified app link host, so none', () => {
  expect(appUrl('tidal', t044.platforms.tidal, 'android')).toBeNull();
});
test('android amazon music', () => {
  expect(appUrl('amazonMusic', t044.platforms.amazonMusic, 'android')).toBe(
    'intent://music.amazon.com/albums/B0HWTXL6Z4?trackAsin=B0HWTB4JPK#Intent;scheme=https;package=com.amazon.mp3;S.browser_fallback_url=https%3A%2F%2Fmusic.amazon.com%2Falbums%2FB0HWTXL6Z4%3FtrackAsin%3DB0HWTB4JPK;end',
  );
});
test('android pandora', () => {
  expect(appUrl('pandora', t044.platforms.pandora, 'android')).toBe(
    'intent://www.pandora.com/TR:220433827#Intent;scheme=https;package=com.pandora.android;S.browser_fallback_url=https%3A%2F%2Fwww.pandora.com%2FTR%3A220433827;end',
  );
});

test('a link of an unexpected shape gets no app link', () => {
  expect(appUrl('spotify', 'https://open.spotify.com/album/6OQCGqaGoQcsjTIwMwKIjQ', 'ios')).toBeNull();
  expect(appUrl('spotify', 'https://example.com/track/6OQCGqaGoQcsjTIwMwKIjQ', 'android')).toBeNull();
  expect(appUrl('deezer', 'http://www.deezer.com/track/4488174872', 'android')).toBeNull();
  expect(appUrl('deezer', 'not a url', 'android')).toBeNull();
});
