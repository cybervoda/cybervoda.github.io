import { test, expect } from '@playwright/test';

test('name, covers newest first, each opens its Track page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('cybervoda');
  await expect(page.locator('a[data-home-track]')).toHaveCount(2);
  await expect(page.locator('a[data-home-track]').first()).toHaveAttribute('href', '/044/');
  await page.locator('a[data-home-track="sendcast"]').click();
  await expect(page).toHaveURL(/\/sendcast\/$/);
});

test('the three socials are shown with their links', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-social]')).toHaveText(['youtube', 'instagram', 'tiktok']);
  await expect(page.locator('[data-social="tiktok"]')).toHaveAttribute('href', 'https://www.tiktok.com/@cybervoda');
});

test('unknown path shows the 404 page with a way home', async ({ page }) => {
  const r = await page.goto('/nope/');
  expect(r!.status()).toBe(404);
  await expect(page.locator('a[href="/"]')).toBeVisible();
});

test('each cover carries its ring origin at its Track tempo, and nothing else is pictured', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[data-home-track="044"] [data-waterline]')).toHaveAttribute('data-bpm', '130');
  await expect(page.locator('a[data-home-track="sendcast"] [data-waterline]')).toHaveAttribute('data-bpm', '124');
  expect(await page.locator('img').count()).toBe(4); // two covers and their reflections
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test.describe('at 360 x 600', () => {
  test.use({ viewport: { width: 360, height: 600 } });

  test('both covers and their titles fit one screen, covers no smaller than 110 px', async ({ page }) => {
    await page.goto('/');
    for (const slug of ['044', 'sendcast']) {
      const cover = (await page.locator(`a[data-home-track="${slug}"] [data-cover]`).boundingBox())!;
      const title = (await page.locator(`a[data-home-track="${slug}"] .track-title`).boundingBox())!;
      expect(cover.width).toBeGreaterThanOrEqual(110);
      expect(title.y + title.height).toBeLessThanOrEqual(600);
    }
  });
});

for (const path of ['/', '/044/']) {
  test(`${path}: the socials are separated by dots that are decoration only`, async ({ page }) => {
    await page.goto(path);
    const socials = page.locator('.socials').first();
    const seps = socials.locator('[data-social-sep]');
    await expect(seps).toHaveCount(2);
    for (const sep of await seps.all()) {
      await expect(sep).toHaveText('·');
      await expect(sep).toHaveAttribute('aria-hidden', 'true');
      // Outside every tap area.
      expect(await sep.evaluate(e => e.closest('a'))).toBeNull();
    }
    for (const a of await socials.locator('[data-social]').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    // The links' accessible names are just the three words.
    await expect(socials.getByRole('link')).toHaveText(['youtube', 'instagram', 'tiktok']);
  });
}
