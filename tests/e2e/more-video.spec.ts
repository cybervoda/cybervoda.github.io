import { test, expect } from './fixtures';

test('more reveals the rest in place and moves nothing above it', async ({ page }) => {
  await page.goto('/044/');
  const before = await page.locator('a[data-platform="deezer"]').boundingBox();
  await page.locator('[data-more]').click();
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer', 'Tidal', 'Amazon Music', 'Pandora']);
  await expect(page.locator('[data-more]')).toBeHidden();
  expect(await page.locator('a[data-platform="deezer"]').boundingBox()).toEqual(before);
});

test('without a video, more moves nothing below it either', async ({ page }) => {
  await page.goto('/_demo/?glitch=off');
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
  await page.route(/\/(044|_demo)\/(\?.*)?$/, async (route) => {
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
  await page.goto('/_demo/?glitch=off');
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

test('no video link on a Track without a video', async ({ page }) => {
  await page.goto('/_demo/?glitch=off');
  await expect(page.locator('[data-video-open]')).toHaveCount(0);
});

test.describe('a Track with a public video', () => {
  test('the player is open from the start, 16:9, below its link, without autoplay', async ({ page }) => {
    await page.goto('/sendcast/?glitch=off');
    const frame = page.locator('[data-video-frame]');
    await expect(frame).toBeVisible();
    await expect(frame.locator('iframe')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/xkcyboxXYU0');
    const link = (await page.locator('[data-video-open]').boundingBox())!;
    const box = (await frame.boundingBox())!;
    expect(link.height).toBeGreaterThanOrEqual(48);
    expect(box.y).toBeGreaterThanOrEqual(link.y + link.height);
    expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02);
  });

  // Chrome's device emulation (DevTools, 2x or 3x) draws any cross-site iframe at a half or a third of its size, in the
  // top left corner of its box. That is Chrome's bug, not the page's: these tests hold what the page decides.
  for (const slug of ['sendcast', '044']) {
    for (const width of [320, 390, 520, 768, 1280]) {
      test(`the player is centred and fills its frame: ${slug} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${slug}/?glitch=off`);
        const player = page.locator('[data-video-frame] iframe');
        await player.scrollIntoViewIfNeeded();
        const screen = await page.evaluate(() => document.documentElement.clientWidth);
        const frame = (await page.locator('[data-video-frame]').boundingBox())!;
        const box = (await player.boundingBox())!;
        expect(Math.abs(box.x + box.width / 2 - screen / 2)).toBeLessThanOrEqual(1);
        // The whole column: 460px at most, less its 12px padding on each side.
        expect(Math.abs(box.width - (Math.min(screen, 460) - 24))).toBeLessThanOrEqual(1);
        for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(box[side] - frame[side])).toBeLessThanOrEqual(1);
        // The player's own page gets all of that space too.
        const inside = await (await player.elementHandle())!.contentFrame();
        await expect.poll(async () => Math.abs((await inside!.evaluate(() => innerWidth)) - box.width)).toBeLessThanOrEqual(1);
      });
    }
  }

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
    await expect(page.locator('[data-video-open]')).toHaveAttribute('href', 'https://www.youtube.com/watch?v=xkcyboxXYU0');
    expect(await page.evaluate(() => (window as any).cvVideo)).toBe(1);
  });
});
