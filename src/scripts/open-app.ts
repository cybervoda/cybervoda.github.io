// Opening the platform's app from an in-app browser (Instagram, Facebook, TikTok), where a plain web link often
// stays in the browser. Only pairs verified on a real phone (VERIFIED in src/lib/app-links.ts) try the app; with
// ?app=try in the URL every documented pair tries it, on that page load only, so the artist can test before turning
// a pair on. In normal browsers and on desktop nothing changes: there the plain https link already is the app link.
// Without this script every platform name is still a working https link.
// Counting (count.ts) listens in the capture phase, so a tap is counted before this runs and before leaving.
import { appUrl, detectOs, inAppBrowser, isVerified, VERIFIED, type VerifiedPair } from '../lib/app-links';
import type { PlatformId } from '../lib/platforms';

/** How long the app gets to take over before the web page opens instead. */
export const FALLBACK_MS = 1200;

/** The URL parameter that tries every documented app link on this page load, for testing on a phone. */
export const TRY_PARAM = 'app';
export const TRY_VALUE = 'try';

export function startOpeningApps(
  doc: Document = document,
  ua: string = navigator.userAgent,
  verified: ReadonlyArray<VerifiedPair> = VERIFIED,
): void {
  const os = detectOs(ua);
  const browser = inAppBrowser(ua);
  if (os === 'other' || browser === null) return;
  const win = doc.defaultView;
  if (!win) return;
  const forced = new URLSearchParams(win.location.search).get(TRY_PARAM) === TRY_VALUE;

  let trying = false;

  doc.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-platform]');
    if (!link) return;
    const platform = link.dataset.platform as PlatformId;
    if (!forced && !isVerified(browser, os, platform, verified)) return;
    const web = link.href;
    const app = appUrl(platform, web, os);
    if (!app) return;
    e.preventDefault();
    // A second tap while the app is being tried is swallowed on purpose: it waits for the same attempt, so the app
    // link and the fallback each fire at most once.
    if (trying) return;
    trying = true;

    // The page going hidden or the window losing focus means the app took over; pagehide means the visitor left.
    // Any of these: no fallback.
    let left = false;
    const onVisibility = () => {
      if (doc.visibilityState === 'hidden') left = true;
    };
    const onLeave = () => {
      left = true;
    };
    const done = () => {
      win.clearTimeout(timer);
      doc.removeEventListener('visibilitychange', onVisibility);
      win.removeEventListener('pagehide', onLeave);
      win.removeEventListener('blur', onLeave);
      trying = false;
    };
    doc.addEventListener('visibilitychange', onVisibility);
    win.addEventListener('pagehide', onLeave);
    win.addEventListener('blur', onLeave);
    const timer = win.setTimeout(() => {
      const stay = left || doc.visibilityState !== 'visible';
      done();
      if (!stay) win.location.href = web;
    }, FALLBACK_MS);

    try {
      win.location.href = app;
    } catch {
      done();
      win.location.href = web;
    }
  });
}
