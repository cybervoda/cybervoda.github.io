import { test, expect, type Page } from '@playwright/test';

// Limits for the last beat vs the released cover, inside the box around the S (see sDiff). Measured on the three
// projects: S right, mean 1.5-3.3 and 0.00-0.75% of pixels over 64 (square edges a pixel apart from the scaled JPEG);
// empty ground, mean 14.7-14.9 and 8.6-9.1%.
const LIMIT_MEAN = 5;
const LIMIT_OVER64 = 0.02;

const BEAT = 60000 / 124;
const SHOTS = process.env.CV_SHOTS;

test('opens as empty ground, ends on the released cover with the trace', async ({ page }) => {
  // The page clock is held so the opening state is still there when it is checked, however fast the chunk loads.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'pre');
  await expect(page.locator('[data-glitch-pre]')).toBeVisible();
  await expect(page.locator('[data-cover] [data-square]:visible')).toHaveCount(0);
  await page.clock.resume();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('[data-trace="sendcast"]')).toBeVisible();
});

test('a plain first visit does not play it (not live yet) and shows the released cover', async ({ page }) => {
  await page.addInitScript(() => document.addEventListener('cv:glitch-play', () => ((window as any).cvPlayed = true)));
  await page.goto('/sendcast/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'off');
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('[data-glitch-pre]')).toBeHidden();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as any).cvPlayed)).toBeUndefined();
  await expect(page.locator('[data-square]')).toHaveCount(0);
  await expect(page.locator('[data-trace="sendcast"]')).toHaveCount(0);
});

test('the S pops in from the bottom, darkest first, and the orange square lands last', async ({ page }) => {
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing', { timeout: 2000 });
  // Record the order layers and the orange square arrive in, and that every square arrives whole (no easing).
  const order = await page.evaluate(
    () =>
      new Promise<{ seen: string[]; partial: number }>((resolve) => {
        const cover = document.querySelector('[data-cover]')!;
        const seen: string[] = [];
        let partial = 0;
        const look = () => {
          for (const g of cover.querySelectorAll('[data-layer]')) {
            const id = `layer ${g.getAttribute('data-layer')}`;
            if (!seen.includes(id)) seen.push(id);
          }
          for (const sq of cover.querySelectorAll('[data-square]')) {
            const s = getComputedStyle(sq);
            if (s.opacity !== '1' || sq.getAttribute('opacity') !== null || s.transform !== 'none') partial++;
            if (!sq.closest('[data-layer]') && !seen.includes('orange')) seen.push('orange');
          }
          if (document.documentElement.dataset.glitch === 'playing') requestAnimationFrame(look);
          else resolve({ seen, partial });
        };
        look();
      }),
  );
  expect(order.seen).toEqual(['layer 0', 'layer 1', 'layer 2', 'layer 3', 'orange']);
  expect(order.partial).toBe(0);
});

test('the trace takes no taps, has no words, and hides while a replay runs', async ({ page }) => {
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  const trace = page.locator('[data-trace="sendcast"]');
  await expect(trace).toHaveCount(1);
  await expect(trace).toHaveCSS('pointer-events', 'none');
  expect((await trace.textContent())?.trim()).toBe('');
  await page.locator('[data-cover]').click();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
  await expect(trace).toBeHidden();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(trace).toBeVisible();
  await expect(page.locator('[data-trace="sendcast"]')).toHaveCount(1);
});

test('nothing outside the cover moves during the play', async ({ page }) => {
  await page.goto('/sendcast/?glitch=play');
  const boxes = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('a, h1, .reflection, [data-cover]')).map(e => JSON.stringify(e.getBoundingClientRect())),
    );
  const before = await boxes();
  await expect(page.locator('[data-cover] [data-layer]')).toHaveCount(4, { timeout: 2500 });
  expect(await boxes()).toEqual(before);
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await boxes()).toEqual(before);
});

test('the reflection hides the S during the opening state and the play, then mirrors the released cover', async ({ page }) => {
  const block = () => page.locator('.reflection').evaluate(e => getComputedStyle(e, '::after').content);
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing', { timeout: 2000 });
  expect(await block()).not.toBe('none');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await block()).toBe('none');
});

/**
 * How two PNG screenshots of the cover differ inside the box around the S, where the play changes the picture
 * (decoded in the page): the mean absolute channel difference (0-255) and the share of pixels whose largest channel
 * difference is over 64.
 */
async function sDiff(page: Page, a: Buffer, b: Buffer): Promise<{ mean: number; over64: number }> {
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
    // The S on the cover: x 1000-1800, y 400-2700 of 3000 (grid.ts S_BOX).
    const x0 = Math.floor(pa.w * (1000 / 3000)), x1 = Math.ceil(pa.w * (1800 / 3000));
    const y0 = Math.floor(pa.h * (400 / 3000)), y1 = Math.ceil(pa.h * (2700 / 3000));
    let sum = 0, n = 0, over = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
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

test('beat 4, orange landed, looks like the released cover that replaces it', async ({ page }) => {
  // The page clock is paused, so the play holds still while it is photographed, however slow the machine.
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.addInitScript(() =>
    document.addEventListener('cv:glitch-play', () => ((window as any).cvPlayAt = performance.now())),
  );
  await page.goto('/sendcast/?glitch=play');
  const cover = page.locator('[data-cover]');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-glitch', 'pre');
  const empty = await cover.screenshot({ animations: 'allow' });

  await stepUntil(page, async () => (await page.evaluate(() => (window as any).cvPlayAt)) !== undefined);
  const since = () => page.evaluate(() => performance.now() - (window as any).cvPlayAt);
  // Halfway through beat 2: two layers in.
  await page.clock.runFor(Math.round(1.5 * BEAT - (await since())));
  await expect(page.locator('[data-cover] [data-layer]')).toHaveCount(2);
  const mid = await cover.screenshot({ animations: 'allow' });

  // Halfway through beat 4, the orange square landed: 3.5 beats after the play started.
  await page.clock.runFor(Math.round(3.5 * BEAT - (await since())));
  await expect(html).toHaveAttribute('data-glitch', 'playing');
  await expect(page.locator('[data-cover] [data-layer]')).toHaveCount(4);
  await expect(page.locator('[data-cover] [data-square]')).toHaveCount(49);
  const frozen = await cover.screenshot({ animations: 'allow' });
  await expect(html).toHaveAttribute('data-glitch', 'playing');

  await page.clock.runFor(Math.round(BEAT));
  await expect(html).toHaveAttribute('data-glitch', 'trace');
  await expect(page.locator('[data-trace="sendcast"]')).toBeVisible();
  const traced = await cover.screenshot({ animations: 'allow' });
  // The trace is meant to differ; compare against the released cover alone.
  await page.locator('[data-trace="sendcast"]').evaluate(e => ((e as HTMLElement).style.visibility = 'hidden'));
  const released = await cover.screenshot({ animations: 'allow' });

  if (SHOTS) {
    const fs = await import('node:fs');
    const name = test.info().project.name;
    for (const [k, v] of Object.entries({ pre: empty, mid, frozen, trace: traced, released }))
      fs.writeFileSync(`${SHOTS}/${name}-${k}.png`, v);
  }

  const last = await sDiff(page, frozen, released);
  const none = await sDiff(page, empty, released);
  console.log(`[${test.info().project.name}] S diff, beat 4 vs released: mean ${last.mean.toFixed(3)}, >64 ${(last.over64 * 100).toFixed(3)}%; empty vs released: mean ${none.mean.toFixed(3)}, >64 ${(none.over64 * 100).toFixed(3)}%`);
  // The measure must tell the empty ground apart from the finished S on this device, or the limits below mean nothing.
  expect(none.mean).toBeGreaterThan(LIMIT_MEAN);
  expect(none.over64).toBeGreaterThan(LIMIT_OVER64);
  expect(last.mean).toBeLessThan(LIMIT_MEAN);
  expect(last.over64).toBeLessThan(LIMIT_OVER64);
});

test('an abort mid-play stops it at once and leaves nothing behind', async ({ page }) => {
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  const result = await page.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/glitches/sendcast.'))!;
    const glitch = await import(url);
    const cover = document.body.appendChild(document.createElement('div'));
    const layer = document.body.appendChild(document.createElement('div'));
    const run = (controller: AbortController) =>
      glitch.play({ cover, layer, bpm: 124, beatMs: 60000 / 124, signal: controller.signal }) as Promise<void>;
    const settled = (p: Promise<void>, ms: number) =>
      Promise.race([p.then(() => 'resolved'), new Promise(r => setTimeout(() => r('pending'), ms))]);

    const mid = new AbortController();
    const playing = run(mid);
    await new Promise(r => setTimeout(r, 700));
    const layersBefore = cover.querySelectorAll('[data-layer]').length;
    mid.abort();
    const state = await settled(playing, 50);
    const after = { squares: cover.querySelectorAll('[data-square]').length, children: cover.childElementCount };

    const early = new AbortController();
    early.abort();
    const earlyState = await settled(run(early), 50);
    return { layersBefore, state, after, earlyState, earlyChildren: cover.childElementCount, layerChildren: layer.childElementCount };
  });
  expect(result.layersBefore).toBe(2);
  expect(result.state).toBe('resolved');
  expect(result.after).toEqual({ squares: 0, children: 0 });
  expect(result.earlyState).toBe('resolved');
  expect(result.earlyChildren).toBe(0);
  expect(result.layerChildren).toBe(0);
});
