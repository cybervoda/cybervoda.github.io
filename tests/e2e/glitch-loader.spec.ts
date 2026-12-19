import { test, expect, type Page } from '@playwright/test';

// These run against the fixture Track page /_demo/, which uses the test-only _demo Glitch (one bar at 120 BPM, 2 s).
// It exists only in dev and in builds made with PLAYWRIGHT=1.

test('first visit: pre state before paint, then play, then trace and rings', async ({ page }) => {
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', /pre|playing/);
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('.ring')).toHaveCount(4);
});

test('second visit goes straight to the trace', async ({ page }) => {
  await page.goto('/_demo/'); await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace');
});

test('a tap on the cover replays', async ({ page }) => {
  await page.goto('/_demo/'); await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await page.locator('[data-cover]').click();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
});

test('platform names do not move during a play', async ({ page }) => {
  await page.goto('/_demo/?glitch=play');
  const a = page.locator('a[data-platform]').first();
  const b0 = await a.boundingBox();
  await page.waitForTimeout(900);
  expect(await a.boundingBox()).toEqual(b0);
});

test('a Glitch that throws leaves a normal page', async ({ page }) => {
  await page.goto('/_demo/?glitch=play&demo=throw');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-cover-img]')).toBeVisible();
});

test('a Glitch that never loads is skipped after 1.5 s', async ({ page }) => {
  let blocked = 0;
  await page.route('**/glitches/**', r => { blocked++; return new Promise(() => {}); });
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 2500 });
  expect(blocked).toBeGreaterThan(0); // the Glitch chunk really was the request held back
});

test('a Glitch that runs too long is cut at 2.5 s', async ({ page }) => {
  await page.goto('/_demo/?glitch=play&demo=hang');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 3500 });
});

test('blocked storage: page works and the Glitch plays', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(errors).toEqual([]);
});

// ---- Beyond the brief: the loader's other promises. ----

/** Counts the Glitch events the page dispatches on document. */
async function countEvents(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.cvEvents = { 'cv:glitch-done': 0, 'cv:glitch-play': 0, 'cv:glitch-replay': 0 };
    for (const type of Object.keys(w.cvEvents)) document.addEventListener(type, () => w.cvEvents[type]++);
  });
}
const events = (page: Page) => page.evaluate(() => (window as any).cvEvents as Record<string, number>);

for (const path of ['/044/', '/044/?glitch=off', '/044/?glitch=play', '/_demo/?glitch=off', '/_demo/']) {
  test(`${path}: cv:glitch-done fires exactly once`, async ({ page }) => {
    await countEvents(page);
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-glitch', /^(trace|off)$/, { timeout: 4000 });
    await page.waitForTimeout(300);
    expect((await events(page))['cv:glitch-done']).toBe(1);
  });
}

test('a Track whose Glitch is not live: no Glitch, done at once; ?glitch=play still plays it', async ({ page }) => {
  // Serve /_demo/ as if its Glitch were not yet approved.
  await page.route(/\/_demo\/(\?.*)?$/, async r => {
    const res = await r.fetch();
    const body = (await res.text()).replace('data-glitch-live="true"', 'data-glitch-live="false"');
    expect(body).toContain('data-glitch-live="false"');
    await r.fulfill({ response: res, body });
  });
  await countEvents(page);
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'off');
  await expect(page.locator('.ring')).toHaveCount(4);
  expect(await events(page)).toEqual({ 'cv:glitch-done': 1, 'cv:glitch-play': 0, 'cv:glitch-replay': 0 });
  await expect(page.locator('[data-glitch-replay]')).toBeHidden();

  await page.goto('/_demo/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
});

test('a play dispatches cv:glitch-play; a replay dispatches cv:glitch-replay and is ignored while one runs', async ({ page }) => {
  await countEvents(page);
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await events(page)).toEqual({ 'cv:glitch-done': 1, 'cv:glitch-play': 1, 'cv:glitch-replay': 0 });

  await page.locator('[data-cover]').click();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
  await page.locator('[data-cover]').click(); // during the replay: ignored
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 3500 });
  expect(await events(page)).toEqual({ 'cv:glitch-done': 1, 'cv:glitch-play': 1, 'cv:glitch-replay': 1 });
});

test('a replay never writes the visited key', async ({ page }) => {
  await page.goto('/_demo/?glitch=off');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/_demo/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  expect(await page.evaluate(() => localStorage.getItem('cv:glitch:_demo'))).toBe('1'); // the automatic play wrote it
  await page.evaluate(() => localStorage.clear());
  await page.locator('[data-cover]').click();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 3500 });
  expect(await page.evaluate(() => localStorage.getItem('cv:glitch:_demo'))).toBeNull();
});

test('the cover replays from the keyboard, with a spoken name', async ({ page }) => {
  await page.goto('/_demo/'); await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  const replay = page.getByRole('button', { name: 'replay the cover' });
  await replay.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the trace at once, and a tap does nothing', async ({ page }) => {
    await page.goto('/_demo/?glitch=play');
    await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace');
    await expect(page.locator('[data-glitch-replay]')).toBeHidden();
    await page.locator('[data-cover]').click();
    await page.waitForTimeout(300);
    await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace');
  });
});

test('during a play the platform names take the tap and nothing covers them', async ({ page }) => {
  await page.goto('/_demo/?glitch=play');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
  const names = page.locator('a[data-platform]:visible');
  for (const a of await names.all()) {
    const hit = await a.evaluate(el => {
      const b = el.getBoundingClientRect();
      return document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('a') === el;
    });
    expect(hit).toBe(true);
  }
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing'); // still mid-play when checked
});

test('the pre state covers the released cover; the trace shows it again', async ({ page }) => {
  await page.goto('/_demo/?glitch=play');
  await expect(page.locator('[data-glitch-pre]')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-glitch-pre]')).toBeHidden();
  await expect(page.locator('[data-cover-img]')).toBeVisible();
});

test('the fixture Track is not on the home', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a[href="/_demo/"]')).toHaveCount(0);
});

// ---- When the page's own script fails or is slow. ----

const MAIN_SCRIPT = /\/_astro\/TrackPage\.astro[^/]*\.js$/;

/** Records every value data-glitch takes, in order. */
async function recordStates(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.cvStates = [];
    new MutationObserver(() => {
      const s = document.documentElement.getAttribute('data-glitch');
      if (s !== null && w.cvStates[w.cvStates.length - 1] !== s) w.cvStates.push(s);
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-glitch'] });
  });
}
const states = (page: Page) => page.evaluate(() => (window as any).cvStates as string[]);

test('the page script never runs: the pre-paint fallback releases the cover', async ({ page }) => {
  let blocked = 0;
  await page.route(MAIN_SCRIPT, r => { blocked++; return r.abort(); });
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'pre');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 6000 });
  await expect(page.locator('[data-glitch-pre]')).toBeHidden();
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  expect(blocked).toBeGreaterThan(0);
  expect(await page.evaluate(() => localStorage.getItem('cv:glitch:_demo'))).toBeNull();
});

test('a slow but healthy start is not cut short by the fallback', async ({ page }) => {
  await recordStates(page);
  // The page script arrives 3.5 s late and the Glitch chunk 1 s after that: the play starts past the 4.5 s fallback.
  await page.route(MAIN_SCRIPT, async r => { await new Promise(res => setTimeout(res, 3500)); await r.continue(); });
  await page.route('**/glitches/**', async r => { await new Promise(res => setTimeout(res, 1000)); await r.continue(); });
  await page.goto('/_demo/', { waitUntil: 'commit' });
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 10000 });
  expect(await states(page)).toEqual(['pre', 'playing', 'trace']);
});

test('the page script arrives after the fallback fired: no play, and the next visit plays', async ({ page }) => {
  await recordStates(page);
  await countEvents(page);
  await page.route(MAIN_SCRIPT, async r => { await new Promise(res => setTimeout(res, 5500)); await r.continue(); });
  await page.goto('/_demo/', { waitUntil: 'commit' });
  await expect.poll(() => page.evaluate(() => (window as any).cvEvents['cv:glitch-done']), { timeout: 10000 }).toBe(1);
  await page.waitForTimeout(300);
  expect(await states(page)).toEqual(['pre', 'trace']);
  expect((await events(page))['cv:glitch-play']).toBe(0);
  await expect(page.locator('.ring')).toHaveCount(4);
  expect(await page.evaluate(() => localStorage.getItem('cv:glitch:_demo'))).toBeNull();
});

test('a Glitch skipped because it never loaded plays on the next visit', async ({ page }) => {
  await page.route('**/glitches/**', () => new Promise(() => {}));
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 2500 });
  expect(await page.evaluate(() => localStorage.getItem('cv:glitch:_demo'))).toBeNull();
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'playing');
});
