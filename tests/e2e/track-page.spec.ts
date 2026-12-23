import { test, expect } from './fixtures';

test('title, cover and three main platforms in order', async ({ page }) => {
  await page.goto('/044/');
  await expect(page.locator('h1')).toHaveText('044');
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer']);
  await expect(page.locator('a[data-platform="spotify"]')).toHaveAttribute('href', 'https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ');
});

test('main platforms are inside the first screen and at least 48px tall', async ({ page }) => {
  await page.goto('/044/');
  const vh = page.viewportSize()!.height;
  const links = page.locator('a[data-platform]:visible');
  await expect(links).toHaveCount(3);
  for (const a of await links.all()) {
    const b = (await a.boundingBox())!;
    expect(b.y + b.height).toBeLessThanOrEqual(vh);
    expect(b.height).toBeGreaterThanOrEqual(48);
  }
});

test('no horizontal scroll', async ({ page }) => {
  await page.goto('/044/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('platform links carry no button shape', async ({ page }) => {
  await page.goto('/044/');
  const s = await page.locator('a[data-platform="spotify"]').evaluate(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderTopWidth, c.boxShadow]; });
  expect(s).toEqual(['rgba(0, 0, 0, 0)', '0px', 'none']);
});

test('share preview uses the Track cover', async ({ page }) => {
  await page.goto('/sendcast/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://cybervoda.github.io/covers/sendcast.jpg');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'sendcast · cybervoda');
});

test('works with JavaScript off', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/044/');
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('a[data-platform="deezer"]')).toHaveAttribute('href', /^https:\/\/www\.deezer\.com/);
  await ctx.close();
});

test('no mask or avatar image', async ({ page }) => {
  await page.goto('/044/');
  expect(await page.locator('img').count()).toBe(2); // cover and its reflection
});

test.describe('at 390 x 844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('without a video, the socials are inside the first screen with more closed', async ({ page }) => {
    await page.goto('/_demo/?glitch=off');
    await expect(page.locator('[data-more]')).toBeVisible();
    const socials = (await page.locator('.foot .socials').boundingBox())!;
    expect(socials.y).toBeGreaterThanOrEqual(0);
    expect(socials.y + socials.height).toBeLessThanOrEqual(844);
  });
});

test('the names behind more step about 48 px, below more at its own place', async ({ page }) => {
  await page.goto('/044/');
  const deezer = (await page.locator('a[data-platform="deezer"]').boundingBox())!;
  const more = (await page.locator('[data-more]').boundingBox())!;
  // "more" keeps its distance below the third name.
  expect(Math.abs(more.y - (deezer.y + deezer.height))).toBeLessThanOrEqual(1);
  await page.locator('[data-more]').click();
  const boxes = await Promise.all(['tidal', 'amazonMusic', 'pandora'].map(async id => (await page.locator(`a[data-platform="${id}"]`).boundingBox())!));
  expect(Math.abs(boxes[0].y - more.y)).toBeLessThanOrEqual(1);
  for (const b of boxes) {
    expect(b.height).toBeGreaterThanOrEqual(48);
    expect(b.height).toBeLessThanOrEqual(50);
  }
});

test('zero layout shift over a full first load with the Glitch playing', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WebKit has no layout-shift entries');
  await page.addInitScript(() => {
    // Centred words move by a fraction of a pixel when the typeface replaces the fallback, and how far depends on
    // the machine's fallback font. That is not what this test is about, so shifts are counted from the moment the
    // typeface is in: the whole Glitch play and the start of the rings come after it.
    (window as any).__cls = 0;
    let fontsAt = Infinity;
    // After `load`, because before the stylesheet is read no typeface is pending and `ready` would resolve early.
    addEventListener('load', () => document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { fontsAt = performance.now(); }))));
    new PerformanceObserver(list => {
      for (const e of list.getEntries() as any[]) if (e.startTime > fontsAt) (window as any).__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto('/044/?glitch=play');
  await page.waitForLoadState('load');
  // The Glitch is done (it is capped at 2.5 s) and the rings have started.
  await expect(page.locator('.ring').first()).toBeAttached({ timeout: 5000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).__cls)).toBe(0);
});
