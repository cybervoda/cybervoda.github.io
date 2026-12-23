import { test, expect } from '@playwright/test';

test('more reveals the rest in place and moves nothing above it', async ({ page }) => {
  await page.goto('/044/');
  const before = await page.locator('a[data-platform="deezer"]').boundingBox();
  await page.locator('[data-more]').click();
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer', 'Tidal', 'Amazon Music', 'Pandora']);
  await expect(page.locator('[data-more]')).toBeHidden();
  expect(await page.locator('a[data-platform="deezer"]').boundingBox()).toEqual(before);
});

test('more moves nothing below it either', async ({ page }) => {
  await page.goto('/044/');
  const foot = page.locator('.foot');
  const before = await foot.boundingBox();
  await page.locator('[data-more]').click();
  await expect(page.locator('a[data-platform="pandora"]')).toBeVisible();
  expect(await foot.boundingBox()).toEqual(before);
});

test('more is plain text, the fourth line, at least 48px tall, and says so', async ({ page }) => {
  await page.goto('/044/');
  const more = page.locator('button[data-more]');
  await expect(more).toBeVisible();
  await expect(more).toHaveText('more');
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  const s = await more.evaluate(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderTopWidth, c.boxShadow]; });
  expect(s).toEqual(['rgba(0, 0, 0, 0)', '0px', 'none']);
  const b = (await more.boundingBox())!;
  const deezer = (await page.locator('a[data-platform="deezer"]').boundingBox())!;
  expect(b.height).toBeGreaterThanOrEqual(48);
  expect(b.y).toBeGreaterThanOrEqual(deezer.y + deezer.height - 1);
});

test('more fires cv:more once and hands focus to the first revealed name', async ({ page }) => {
  await page.goto('/044/');
  await page.evaluate(() => { (window as any).cvMore = 0; document.addEventListener('cv:more', () => (window as any).cvMore++); });
  await page.locator('[data-more]').click();
  expect(await page.evaluate(() => (window as any).cvMore)).toBe(1);
  await expect(page.locator('a[data-platform="tidal"]')).toBeFocused();
});

test('more works from the keyboard', async ({ page }) => {
  await page.goto('/044/');
  await page.locator('[data-more]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('a[data-platform="tidal"]')).toBeFocused();
});

// Drops every bundled module script, so only the inline head script runs: this is the first frame before
// deferred scripts, and also the case where the bundled script fails to load.
async function withoutBundledScripts(page: import('@playwright/test').Page) {
  await page.route('**/044/', async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '');
    await route.fulfill({ response: res, body: html });
  });
}

test('the extra names are never visible in the first frame with JavaScript on', async ({ page }) => {
  await withoutBundledScripts(page);
  await page.goto('/044/', { waitUntil: 'domcontentloaded' });
  expect(await page.locator('script[type="module"]').count()).toBe(0);
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer']);
  await expect(page.locator('[data-more]')).toBeVisible();
});

test('more still opens if the bundled script fails to load', async ({ page }) => {
  await withoutBundledScripts(page);
  await page.goto('/044/');
  const before = await page.locator('.foot').boundingBox();
  await page.locator('[data-more]').click();
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer', 'Tidal', 'Amazon Music', 'Pandora']);
  await expect(page.locator('[data-more]')).toBeHidden();
  expect(await page.locator('.foot').boundingBox()).toEqual(before);
});

test('with JavaScript off all six names are reachable and there is no more', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/044/');
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer', 'Tidal', 'Amazon Music', 'Pandora']);
  await expect(page.locator('[data-more]')).toBeHidden();
  await ctx.close();
});

test('no video link while the video is not public', async ({ page }) => {
  await page.goto('/044/');
  await expect(page.locator('[data-video-open]')).toHaveCount(0);
});

test.describe('a Track with a public video', () => {
  // The player itself is YouTube's; the tests need only the frame.
  test.beforeEach(({ context }) => context.route(/youtube(-nocookie)?\.com/, (route) => route.fulfill({ contentType: 'text/html', body: 'player' })));

  test('the player is open from the start, 16:9, below its link, without autoplay', async ({ page }) => {
    await page.goto('/sendcast/?glitch=off');
    const frame = page.locator('[data-video-frame]');
    await expect(frame).toBeVisible();
    await expect(frame.locator('iframe')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/DhIjSrGOXSs');
    const link = (await page.locator('[data-video-open]').boundingBox())!;
    const box = (await frame.boundingBox())!;
    expect(link.height).toBeGreaterThanOrEqual(48);
    expect(box.y).toBeGreaterThanOrEqual(link.y + link.height);
    expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);
  });

  test('the video stands close below more, and opening more moves only what is below it', async ({ page }) => {
    await page.goto('/sendcast/?glitch=off');
    const y = async (s: string) => (await page.locator(s).first().boundingBox())!;
    const more = await y('[data-more]');
    const link = await y('[data-video-open]');
    expect(link.y - (more.y + more.height)).toBeLessThanOrEqual(13);
    const above = await y('a[data-platform="appleMusic"]');
    await page.locator('[data-more]').click();
    await expect(page.locator('a[data-platform="pandora"]')).toBeVisible();
    expect(await y('a[data-platform="appleMusic"]')).toEqual(above);
    const last = await y('a[data-platform="pandora"]');
    expect((await y('[data-video-open]')).y).toBeGreaterThanOrEqual(last.y + last.height);
  });

  test('a tap on the link goes to YouTube and fires cv:video', async ({ page }) => {
    await page.goto('/sendcast/?glitch=off');
    await page.evaluate(() => {
      (window as any).cvVideo = 0;
      document.addEventListener('cv:video', () => (window as any).cvVideo++);
      document.addEventListener('click', (e) => e.preventDefault());
    });
    await page.locator('[data-video-open]').click();
    await expect(page.locator('[data-video-open]')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=DhIjSrGOXSs');
    expect(await page.evaluate(() => (window as any).cvVideo)).toBe(1);
  });
});
