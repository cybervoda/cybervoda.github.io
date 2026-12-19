import { test, expect, type Page } from '@playwright/test';

// Limits for the frozen frame vs the released cover, inside the coffee disc (see coffeeDiff). Measured on the three
// projects: rings right, mean 1.1-2.6 and 0.00-0.05% of pixels over 64; no rings, mean 7.1-7.3 and 3.6-4.3%.
const LIMIT_MEAN = 4;
const LIMIT_OVER64 = 0.01;

test('opens with flat coffee, ends on the released cover', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  await expect(page.locator('[data-cover] [data-cup-ring]')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('[data-trace="044"]')).toBeVisible();
});

test('a plain first visit does not play it (not live yet) and shows the released cover', async ({ page }) => {
  await page.addInitScript(() => document.addEventListener('cv:glitch-play', () => ((window as any).cvPlayed = true)));
  await page.goto('/044/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'off');
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('[data-glitch-pre]')).toBeHidden();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).cvPlayed)).toBeUndefined();
  await expect(page.locator('[data-cup-ring]')).toHaveCount(0);
});

test('rings are born on beats 1, 2 and 3, then all three hold still', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing', { timeout: 2000 });
  await expect(page.locator('[data-cover] [data-cup-ring]')).toHaveCount(3, { timeout: 1500 });
  // Frozen: the crests sit at the cover's radii.
  await expect
    .poll(() => page.locator('[data-cup-ring] [data-crest]').evaluateAll(els => els.map(e => e.getAttribute('r'))), {
      intervals: [20],
    })
    .toEqual(['145.0', '320.0', '490.0']);
});

test('the trace takes no taps, has no words, and hides while a replay runs', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  const trace = page.locator('[data-trace="044"]');
  await expect(trace).toHaveCount(1);
  await expect(trace).toHaveCSS('pointer-events', 'none');
  expect((await trace.textContent())?.trim()).toBe('');
  await page.locator('[data-cover]').click();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
  await expect(trace).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(trace).toBeVisible();
  await expect(page.locator('[data-trace="044"]')).toHaveCount(1);
});

test('nothing outside the cover moves during the play', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  const boxes = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('a, h1, .reflection, [data-cover]')).map(e => JSON.stringify(e.getBoundingClientRect())),
    );
  const before = await boxes();
  await expect(page.locator('[data-cover] [data-cup-ring]')).toHaveCount(3, { timeout: 2500 });
  expect(await boxes()).toEqual(before);
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await boxes()).toEqual(before);
});

/**
 * How two PNG screenshots of the cover differ inside the coffee disc, where the rings are (decoded in the page): the
 * mean absolute channel difference (0-255) and the share of pixels whose largest channel difference is over 64.
 */
async function coffeeDiff(page: Page, a: Buffer, b: Buffer): Promise<{ mean: number; over64: number }> {
  return page.evaluate(async ([a64, b64]) => {
    const pixels = async (src: string) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      return { w: bitmap.width, h: bitmap.height, data: ctx.getImageData(0, 0, bitmap.width, bitmap.height).data };
    };
    const [pa, pb] = await Promise.all([pixels(a64), pixels(b64)]);
    if (pa.w !== pb.w || pa.h !== pb.h) return { mean: 255, over64: 1 };
    // The coffee on the cover: centre (1500, 1330), radius 600 of 3000. Kept 3% inside its rim.
    const cx = pa.w * 0.5, cy = pa.h * (1330 / 3000), r = pa.w * 0.2 * 0.97;
    let sum = 0, n = 0, over = 0;
    for (let y = 0; y < pa.h; y++)
      for (let x = 0; x < pa.w; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
        const i = (y * pa.w + x) * 4;
        let max = 0;
        for (let c = 0; c < 3; c++) {
          const d = Math.abs(pa.data[i + c] - pb.data[i + c]);
          sum += d;
          max = Math.max(max, d);
        }
        n++;
        if (max > 64) over++;
      }
    return { mean: sum / (n * 3), over64: over / n };
  }, [a.toString('base64'), b.toString('base64')]);
}

/** Moves the paused page clock forward in small steps, letting real time pass so the Glitch chunk can arrive. */
async function stepUntil(page: Page, done: () => Promise<boolean>) {
  for (let i = 0; i < 400 && !(await done()); i++) {
    await page.clock.runFor(16);
    await page.waitForTimeout(5);
  }
  expect(await done()).toBe(true);
}

test('the frozen last beat looks like the released cover that replaces it', async ({ page }) => {
  // The page clock is paused, so the play holds still while it is photographed, however slow the machine.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.addInitScript(() =>
    document.addEventListener('cv:glitch-play', () => ((window as any).cvPlayAt = performance.now())),
  );
  await page.goto('/044/?glitch=play');
  const cover = page.locator('[data-cover]');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-glitch', 'pre');
  const flat = await cover.screenshot({ animations: 'allow' });

  await stepUntil(page, async () => (await page.evaluate(() => (window as any).cvPlayAt)) !== undefined);
  // Halfway through beat 4, when the rings have stopped: 3.5 beats after the play started.
  const beat = 60000 / 130;
  const since = await page.evaluate(() => performance.now() - (window as any).cvPlayAt);
  await page.clock.runFor(Math.round(3.5 * beat - since));
  await expect(html).toHaveAttribute('data-glitch', 'playing');
  await expect(page.locator('[data-cover] [data-cup-ring]')).toHaveCount(3);
  const frozen = await cover.screenshot({ animations: 'allow' });
  await expect(html).toHaveAttribute('data-glitch', 'playing');

  await page.clock.runFor(Math.round(beat));
  await expect(html).toHaveAttribute('data-glitch', 'trace');
  // The trace is meant to differ slightly; compare against the released cover alone.
  await page.locator('[data-trace="044"]').evaluate(e => ((e as HTMLElement).style.visibility = 'hidden'));
  const released = await cover.screenshot({ animations: 'allow' });

  const rings = await coffeeDiff(page, frozen, released);
  const none = await coffeeDiff(page, flat, released);
  console.log(`[${test.info().project.name}] coffee diff, frozen vs released: mean ${rings.mean.toFixed(3)}, >64 ${(rings.over64 * 100).toFixed(3)}%; flat vs released: mean ${none.mean.toFixed(3)}, >64 ${(none.over64 * 100).toFixed(3)}%`);
  // The measure must tell "no rings" apart from "rings right" on this device, or the limits below mean nothing.
  expect(none.mean).toBeGreaterThan(LIMIT_MEAN);
  expect(none.over64).toBeGreaterThan(LIMIT_OVER64);
  expect(rings.mean).toBeLessThan(LIMIT_MEAN);
  expect(rings.over64).toBeLessThan(LIMIT_OVER64);
});

test('the reflection mirrors the flat coffee during the play, then the released cover', async ({ page }) => {
  const disc = () => page.locator('.reflection').evaluate(e => getComputedStyle(e, '::after').content);
  await page.goto('/044/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing', { timeout: 2000 });
  expect(await disc()).not.toBe('none');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await disc()).toBe('none');
});

test('an abort mid-play stops it at once and leaves nothing behind', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  const result = await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/glitches/044.'))!;
    const glitch = await import(url);
    const cover = document.body.appendChild(document.createElement('div'));
    const layer = document.body.appendChild(document.createElement('div'));
    const run = (controller: AbortController) =>
      glitch.play({ cover, layer, bpm: 130, beatMs: 60000 / 130, signal: controller.signal }) as Promise<void>;
    const settled = (p: Promise<void>, ms: number) =>
      Promise.race([p.then(() => 'resolved'), new Promise(r => setTimeout(() => r('pending'), ms))]);

    const mid = new AbortController();
    const playing = run(mid);
    await new Promise(r => setTimeout(r, 600));
    const ringsBefore = cover.querySelectorAll('[data-cup-ring]').length;
    mid.abort();
    const state = await settled(playing, 50);
    const after = { rings: cover.querySelectorAll('[data-cup-ring]').length, children: cover.childElementCount };

    const early = new AbortController();
    early.abort();
    const earlyState = await settled(run(early), 50);
    return { ringsBefore, state, after, earlyState, earlyChildren: cover.childElementCount, layerChildren: layer.childElementCount };
  });
  expect(result.ringsBefore).toBe(2);
  expect(result.state).toBe('resolved');
  expect(result.after).toEqual({ rings: 0, children: 0 });
  expect(result.earlyState).toBe('resolved');
  expect(result.earlyChildren).toBe(0);
  expect(result.layerChildren).toBe(0);
});
