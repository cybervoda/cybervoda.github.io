import { test, expect, type Page } from './fixtures';

const state = (page: Page) => page.locator('html');
const boxes = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('a, h1, .reflection, [data-cover]')).map((e) => JSON.stringify(e.getBoundingClientRect())),
  );

/** Counts plays and notes, during one, whether the canvas was up and the first platform name could be tapped. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const seen = ((window as any).cv = { plays: 0, drawn: false, blocked: false });
    for (const e of ['cv:glitch-play', 'cv:glitch-replay']) document.addEventListener(e, () => seen.plays++);
    const look = () => {
      if (document.documentElement?.classList.contains('gl-live')) {
        if (document.querySelector('[data-glitch-layer] canvas')) seen.drawn = true;
        const name = document.querySelector('a[data-platform]')!;
        const r = name.getBoundingClientRect();
        if (!name.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) seen.blocked = true;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
const seen = (page: Page) => page.evaluate(() => (window as any).cv as { plays: number; drawn: boolean; blocked: boolean });

for (const slug of ['044', 'sendcast']) {
  test.describe(slug, () => {
    test('plays once on a first visit, leaves its trace, and a return visit shows only the trace', async ({ page }) => {
      await watch(page);
      await page.goto(`/${slug}/`);
      const trace = page.locator(`[data-trace="${slug}"]`);
      await expect(state(page)).toHaveAttribute('data-glitch', 'trace', { timeout: 6000 });
      expect(await seen(page)).toEqual({ plays: 1, drawn: true, blocked: false });
      await expect(trace).toBeVisible();
      await expect(trace).toHaveCSS('pointer-events', 'none');
      expect((await trace.textContent())?.trim()).toBe('');
      await expect(page.locator('[data-cover-img]')).toBeVisible();
      await expect(page.locator('[data-glitch-layer] canvas')).toHaveCount(0);

      await page.reload();
      await expect(trace).toBeVisible({ timeout: 5000 });
      expect((await seen(page)).plays).toBe(0);
    });

    test('a tap on the cover replays it; nothing on the page moves; the trace is not drawn twice', async ({ page }) => {
      await watch(page);
      await page.goto(`/${slug}/`);
      await expect(state(page)).toHaveAttribute('data-glitch', 'trace', { timeout: 6000 });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const before = await boxes(page);
      await page.locator('[data-cover]').click();
      await expect(state(page)).toHaveClass(/gl-live/);
      expect(await boxes(page)).toEqual(before);
      await expect(state(page)).toHaveAttribute('data-glitch', 'trace', { timeout: 6000 });
      expect((await seen(page)).plays).toBe(2);
      expect(await boxes(page)).toEqual(before);
      await expect(page.locator(`[data-trace="${slug}"]`)).toHaveCount(1);
      await expect(state(page)).not.toHaveClass(/gl-live/);
    });

    test('reduced motion: no play, only the trace', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await watch(page);
      await page.goto(`/${slug}/`);
      await expect(page.locator(`[data-trace="${slug}"]`)).toBeVisible({ timeout: 5000 });
      expect((await seen(page)).plays).toBe(0);
    });
  });
}
