import { test, expect, type Page } from '@playwright/test';

test('home: each cover pulses at its own tempo', async ({ page }) => {
  await page.goto('/');
  const d = (slug: string) => page.locator(`a[data-home-track="${slug}"] .ring`).first().evaluate(e => getComputedStyle(e).animationDuration);
  expect(await d('044')).toBe('1.84615s');     // four beats at 130
  expect(await d('sendcast')).toBe('1.93548s'); // four beats at 124
});

test('home: four rings per cover, one beat apart', async ({ page }) => {
  await page.goto('/');
  const delays = await page.locator('a[data-home-track="044"] .ring').evaluateAll(rs => rs.map(e => getComputedStyle(e).animationDelay));
  expect(delays).toEqual(['0s', '0.46154s', '0.92308s', '1.38462s']);
});

test('rings never take a tap', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.ring').first().evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none');
});

test('reduced motion: still water', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.ring')).toHaveCount(0);
  await page.goto('/044/?glitch=off');
  await page.waitForLoadState('load');
  await expect(page.locator('.ring')).toHaveCount(0);
  await ctx.close();
});

test('Track page: rings start only after the Glitch is done', async ({ page }) => {
  await page.goto('/044/?glitch=off');
  await expect(page.locator('.ring')).toHaveCount(4); // off counts as done at once
});

test('Track page: no rings before cv:glitch-done', async ({ page }) => {
  // Swallow the event so the page never hears the Glitch is done.
  await page.addInitScript(() => document.addEventListener('cv:glitch-done', e => e.stopImmediatePropagation(), { capture: true }));
  await page.goto('/044/');
  await page.waitForLoadState('load');
  await page.waitForTimeout(300);
  await expect(page.locator('.ring')).toHaveCount(0);
});

/** Size of the document with the rings at their widest: every ring is held at the end of its spread. */
async function sizeAtWidest(page: Page) {
  await page.evaluate(() => {
    for (const r of document.querySelectorAll<HTMLElement>('.ring')) {
      r.style.animationPlayState = 'paused';
      r.style.animationDelay = '0s';
      for (const a of r.getAnimations()) a.currentTime = 0.999 * Number(a.effect!.getTiming().duration);
    }
  });
  return page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
}

async function stillSize(browser: import('@playwright/test').Browser, viewport: { width: number; height: number }, path: string) {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport });
  const page = await ctx.newPage();
  await page.goto(path);
  await page.waitForLoadState('load');
  const s = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  await ctx.close();
  return s;
}

for (const path of ['/', '/044/?glitch=off']) {
  test(`${path}: rings never widen or lengthen the page`, async ({ page, browser }) => {
    await page.goto(path);
    await expect(page.locator('.ring').first()).toBeAttached();
    const vw = page.viewportSize()!;
    const s = await sizeAtWidest(page);
    expect(s.w).toBeLessThanOrEqual(vw.width);
    expect(s.h).toBeLessThanOrEqual((await stillSize(browser, vw, path)).h);
  });
}

test('home: no horizontal scroll with rings running', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.ring').first()).toBeAttached();
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('Track page: rings are drawn behind the names and dimmed to 0.35 below the waterline', async ({ page }) => {
  await page.goto('/044/?glitch=off');
  const rings = page.locator('[data-rings]');
  await expect(rings).toHaveCount(1);
  const mask = await rings.evaluate(e => { const c = getComputedStyle(e); return c.maskImage || (c as any).webkitMaskImage; });
  expect(mask).toContain('0.35');
  expect(await rings.evaluate(e => getComputedStyle(e).zIndex)).toBe('-1');
  // The dimming is complete 8 px below the waterline; the first name starts lower than that.
  const waterline = (await page.locator('[data-waterline]').boundingBox())!.y;
  const firstName = (await page.locator('a[data-platform]').first().boundingBox())!.y;
  expect(firstName).toBeGreaterThanOrEqual(waterline + 8);
  // A tap on the first name still lands on it.
  const hit = await page.locator('a[data-platform]').first().evaluate(a => {
    const b = a.getBoundingClientRect();
    return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('a') === a;
  });
  expect(hit).toBe(true);
});

test('Track page: beside the names a ring stays brighter (0.7); only the names column is dimmed', async ({ page }) => {
  await page.goto('/044/?glitch=off');
  const rings = page.locator('[data-rings]');
  await expect(rings).toHaveCount(1);
  const mask = await rings.evaluate(e => { const c = getComputedStyle(e); return c.maskImage || (c as any).webkitMaskImage; });
  expect(mask).toContain('0.7');
  expect(mask).toContain('0.35');
  // The dimmed column is at least as wide as the widest name, including the ones behind "more".
  const widest = await page.evaluate(() => Math.max(...[...document.querySelectorAll('a[data-platform]')].map(a => {
    const r = document.createRange();
    r.selectNodeContents(a);
    return r.getBoundingClientRect().width;
  })));
  const namesW = await rings.evaluate(e => parseFloat(getComputedStyle(e).getPropertyValue('--names-w')));
  expect(namesW).toBeGreaterThanOrEqual(widest);
});
