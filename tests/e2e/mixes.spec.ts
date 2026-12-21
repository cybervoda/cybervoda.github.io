import { test, expect } from '@playwright/test';

const ID = '2fq-TFuaVUI';

test('the home shows "tracks · mixes"; each word is a real link and the shown one is marked', async ({ page }) => {
  await page.goto('/');
  const shelf = page.getByRole('navigation', { name: 'catalog' });
  await expect(shelf.getByRole('link')).toHaveText(['tracks', 'mixes']);
  await expect(shelf.locator('[data-shelf="tracks"]')).toHaveAttribute('aria-current', 'page');
  for (const a of await shelf.getByRole('link').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shelf.locator('[data-shelf="mixes"]').click();
  await expect(page).toHaveURL(/\/mixes\/$/);
  await expect(page.locator('[data-shelf="mixes"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('a[data-home-track]')).toHaveCount(0);
});

test('/mixes/ lists the mix with its length, its rings at half tempo, and opens its page', async ({ page }) => {
  await page.goto('/mixes/');
  const mix = page.locator('a[data-home-mix="after-the-trembita"]');
  await expect(mix.locator('.mix-title')).toHaveText('after the trembita');
  await expect(mix.locator('.mix-meta')).toHaveText('30 min · 8 tracks');
  await expect(mix.locator('[data-waterline]')).toHaveAttribute('data-bpm', '87');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await mix.click();
  await expect(page).toHaveURL(/\/after-the-trembita\/$/);
});

test('the Mix page: title clear of the brand, YouTube first, every chapter opens YouTube at its minute', async ({ page }) => {
  await page.goto('/after-the-trembita/');
  await expect(page.locator('h1')).toHaveText('after the trembita');
  const brand = (await page.locator('.brand').boundingBox())!;
  const title = (await page.locator('h1').boundingBox())!;
  const cover = (await page.locator('[data-cover]').boundingBox())!;
  expect(title.y).toBeGreaterThanOrEqual(brand.y + brand.height);
  expect(title.y + title.height).toBeLessThanOrEqual(cover.y);
  await expect(page.locator('a.youtube')).toHaveAttribute('href', `https://www.youtube.com/watch?v=${ID}`);
  const chapters = page.locator('.notes a');
  await expect(chapters).toHaveCount(8);
  await expect(chapters.nth(1)).toHaveAttribute('href', `https://www.youtube.com/watch?v=${ID}&t=220s`);
  await expect(chapters.nth(7)).toContainText('Where the Water Ends');
  for (const a of await chapters.all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  // The YouTube word sits on the first screen.
  expect((await page.locator('a.youtube').boundingBox())!.y + 48).toBeLessThanOrEqual(page.viewportSize()!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
