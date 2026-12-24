import { test, expect, type Page } from './fixtures';

// Nothing here can open a real app. Playwright's Chromium reports the app link as a failed request and stays on
// the page; WebKit ignores it and stays. Either way the page is still visible, which is exactly "the app did not
// open". "The app opened" is simulated by hiding the page (visibilitychange). Proof on real phones is Task 12.
// No pair is verified yet (VERIFIED in src/lib/app-links.ts is empty), so an app link is tried only with ?app=try,
// which forces the attempt for every documented pair on that page load. The attempt tests use it.

const ANDROID_INSTAGRAM = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Instagram 350.0.0.0';
const IOS_INSTAGRAM = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0.0.0';
const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';
const MAC_INSTAGRAM = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Instagram 350.0.0.0';

const SPOTIFY_044 = 'https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ';
const SPOTIFY_044_INTENT =
  'intent://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ#Intent;scheme=https;package=com.spotify.music;S.browser_fallback_url=https%3A%2F%2Fopen.spotify.com%2Ftrack%2F6OQCGqaGoQcsjTIwMwKIjQ;end';

/** Fulfils the web page of a platform and counts how often it is opened. */
async function webPage(page: Page, host: string) {
  const opened: string[] = [];
  await page.route(`https://${host}/**`, r => {
    opened.push(r.request().url());
    return r.fulfill({ body: 'ok', contentType: 'text/html' });
  });
  return opened;
}

/** App links the page tried to open. Only Chromium reports them; WebKit reports nothing. */
function appLinks(page: Page) {
  const tried: string[] = [];
  page.on('request', r => {
    if (!r.url().startsWith('http')) tried.push(r.url());
  });
  return tried;
}

/** Makes the page look hidden or visible again, as when the visitor goes to an app and comes back. */
async function setVisibility(page: Page, state: 'hidden' | 'visible') {
  await page.evaluate(s => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => s });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => s === 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
}

test.describe('android in-app browser', () => {
  test.use({ userAgent: ANDROID_INSTAGRAM });

  test('by default no app link is tried: the web page opens at once', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/');
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(opened).toEqual([SPOTIFY_044]);
    expect(tried).toEqual([]);
  });

  test('when the window loses focus during the attempt, the app took over: no fallback', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    await page.goto('/044/?app=try');
    await page.locator('a[data-platform="spotify"]').click();
    // Some in-app browsers blur the window for the app without hiding the page.
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await page.waitForTimeout(2000);
    expect(new URL(page.url()).pathname).toBe('/044/');
    expect(opened).toEqual([]);
  });

  test('a modifier click is left to the browser', async ({ page, context }) => {
    await context.route('https://open.spotify.com/**', r => r.fulfill({ body: 'ok', contentType: 'text/html' }));
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    await page.locator('a[data-platform="spotify"]').click({ modifiers: ['ControlOrMeta'] });
    await page.waitForTimeout(1600);
    expect(new URL(page.url()).pathname).toBe('/044/');
    expect(tried).toEqual([]);
  });

  test('when the app does not open, the web page does', async ({ page, browserName }) => {
    const opened = await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    const t0 = Date.now();
    await page.locator('a[data-platform="spotify"]').click();
    await page.waitForURL(/open\.spotify\.com/, { timeout: 3000 });
    // The web page waited for the app's chance: a normal link would have left at once.
    expect(Date.now() - t0).toBeGreaterThanOrEqual(1100);
    expect(opened).toEqual([SPOTIFY_044]);
    // Requests drop the #Intent;...;end part; the full string is checked in tests/unit/app-links.test.ts.
    if (browserName === 'chromium') expect(tried).toEqual([SPOTIFY_044_INTENT.split('#')[0]]);
  });

  test('when the app opens, the web page does not open on return', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    await page.goto('/044/?app=try');
    await page.locator('a[data-platform="spotify"]').click();
    await setVisibility(page, 'hidden');
    await page.waitForTimeout(1600);
    await setVisibility(page, 'visible');
    await page.waitForTimeout(1600);
    expect(new URL(page.url()).pathname).toBe('/044/');
    expect(opened).toEqual([]);
  });

  test('the web page opens once, even after two quick taps', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    await page.goto('/044/?app=try');
    const link = page.locator('a[data-platform="spotify"]');
    await link.click();
    await page.waitForTimeout(300);
    await link.click();
    await page.waitForURL(/open\.spotify\.com/, { timeout: 3000 });
    await page.waitForTimeout(2000);
    expect(opened).toEqual([SPOTIFY_044]);
  });

  test('after the visitor has left, the fallback does not fire', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    await page.goto('/044/?app=try');
    await page.locator('a[data-platform="spotify"]').click();
    // The page is put away (bfcache or app switch) before the 1200 ms are up.
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })));
    await page.waitForTimeout(2000);
    expect(new URL(page.url()).pathname).toBe('/044/');
    expect(opened).toEqual([]);
  });

  test('a platform without an app link is a normal link', async ({ page }) => {
    // Tidal has no verified Android app link (see docs/app-links.md).
    const opened = await webPage(page, 'listen.tidal.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    await page.locator('[data-more]').click();
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/listen\.tidal\.com/), page.locator('a[data-platform="tidal"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(opened).toEqual(['https://listen.tidal.com/track/589100979']);
    expect(tried).toEqual([]);
  });

  test('the click is counted before leaving', async ({ page }) => {
    // The stand-in for GoatCounter from count.spec.ts: calls are kept in sessionStorage, so they survive leaving.
    // A return visit: a first one would also count its Glitch play.
    await page.addInitScript(() => {
      for (const slug of ['044', 'sendcast']) localStorage.setItem(`cv:glitch:${slug}`, '1');
      (window as any).goatcounter = {
        count: (o: unknown) => {
          const calls = JSON.parse(sessionStorage.getItem('__c') || '[]');
          calls.push(o);
          sessionStorage.setItem('__c', JSON.stringify(calls));
        },
      };
    });
    await webPage(page, 'open.spotify.com');
    await page.goto('/044/?s=ig&app=try');
    // Counted at the tap itself, before the app link is tried and before any fallback.
    await page.locator('a[data-platform="spotify"]').click();
    const atTap = await page.evaluate(() => JSON.parse(sessionStorage.getItem('__c') || '[]'));
    expect(atTap).toEqual([{ path: 'play/044/spotify', title: 'play/044/spotify', event: true, referrer: 'ig' }]);
    await page.waitForURL(/open\.spotify\.com/, { timeout: 3000 });
    await page.goBack();
    await page.waitForURL(/\/044\//);
    // Exactly once for the tap, whichever way it left.
    expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('__c') || '[]'))).toEqual([
      { path: 'play/044/spotify', title: 'play/044/spotify', event: true, referrer: 'ig' },
    ]);
  });
});

test.describe('android in-app browser, JavaScript off', () => {
  test.use({ userAgent: ANDROID_INSTAGRAM, javaScriptEnabled: false });

  test('platform names are plain https links that work', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    await page.goto('/044/');
    for (const href of await page.locator('a[data-platform]').evaluateAll(as => as.map(a => a.getAttribute('href')))) {
      expect(href).toMatch(/^https:\/\//);
    }
    await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
    expect(opened).toEqual([SPOTIFY_044]);
  });
});

test.describe('ios in-app browser', () => {
  test.use({ userAgent: IOS_INSTAGRAM });

  test('by default spotify is a normal link: no 1.2 s wait', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/');
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(opened).toEqual([SPOTIFY_044]);
    expect(tried).toEqual([]);
  });

  test('spotify tries the app and falls back to the web page', async ({ page, browserName }) => {
    const opened = await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    const t0 = Date.now();
    await page.locator('a[data-platform="spotify"]').click();
    await page.waitForURL(/open\.spotify\.com/, { timeout: 3000 });
    expect(Date.now() - t0).toBeGreaterThanOrEqual(1100);
    expect(opened).toEqual([SPOTIFY_044]);
    if (browserName === 'chromium') expect(tried).toEqual(['spotify:track:6OQCGqaGoQcsjTIwMwKIjQ']);
  });

  test('a platform with no documented iOS form is a normal link', async ({ page }) => {
    const opened = await webPage(page, 'music.youtube.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/music\.youtube\.com/), page.locator('a[data-platform="youtubeMusic"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(opened).toEqual(['https://music.youtube.com/watch?v=_VsZoF67ppc']);
    expect(tried).toEqual([]);
  });
});

test.describe('normal mobile browser', () => {
  test.use({ userAgent: ANDROID_CHROME });

  test('the unchanged https link acts at once (it is the app link)', async ({ page }) => {
    const opened = await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(opened).toEqual([SPOTIFY_044]);
    expect(tried).toEqual([]);
  });
});

test.describe('desktop', () => {
  test.use({ userAgent: MAC_INSTAGRAM });

  test('does nothing, even with an in-app marker: a modifier click keeps the page', async ({ page, context }) => {
    await context.route('https://open.spotify.com/**', r => r.fulfill({ body: 'ok', contentType: 'text/html' }));
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    await page.locator('a[data-platform="spotify"]').click({ modifiers: ['ControlOrMeta'] });
    await page.waitForTimeout(1600);
    expect(new URL(page.url()).pathname).toBe('/044/');
    expect(tried).toEqual([]);
  });

  test('does nothing, even with an in-app marker: a plain click leaves at once', async ({ page }) => {
    await webPage(page, 'open.spotify.com');
    const tried = appLinks(page);
    await page.goto('/044/?app=try');
    const t0 = Date.now();
    await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
    // Wall-clock bound for local runs only: on the shared CI machine a plain WebKit navigation takes about a
    // second by itself. The empty `tried` list below is what proves no app link was attempted.
    if (!process.env.CI) expect(Date.now() - t0).toBeLessThan(1000);
    expect(tried).toEqual([]);
  });
});
