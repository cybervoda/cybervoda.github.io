# cybervoda Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the cybervoda site: a home and one Track page per released Track, on the night sea, with beat rings, a per-Track Glitch, app-opening platform links and click counting, published to GitHub Pages.

**Architecture:** A static Astro site. Each Track is one JSON file; pages are generated from data, and every visible word comes from one strings file. Behaviour (more, video, rings, counting, app-opening, Glitch loader) is small plain TypeScript modules with pure logic separated from DOM code so the logic is unit-tested. Each Glitch is a self-contained folder loaded after first paint.

**Tech Stack:** Astro 5 (no client framework), TypeScript, Vitest (unit), Playwright (page tests, WebKit and Chromium at phone sizes), GoatCounter, GitHub Actions to GitHub Pages. Typeface Jost, self-hosted.

**Spec:** `docs/superpowers/specs/2026-12-19-cybervoda-site-design.md`, with product facts in `PRODUCT.md`. Sketches in `docs/superpowers/specs/mocks/` (`boom-track.html` and `boom-home.html` show the current state).

## Global Constraints

1. The repo is public: no real name, no city, no private story in any file, image or commit. Commits use the identity `cybervoda <cybervoda@users.noreply.github.com>`.
2. Terms in code and copy: Track, Track page, Glitch. Artist name always lowercase `cybervoda`. Site language English.
3. No button shapes around listening links. No mask or avatar anywhere.
4. The three main platform names are visible without scrolling at 360 x 600. Each tap area is at least 48 px high and as wide as the column.
5. Platform order: Spotify, YouTube Music, Apple Music, Deezer, Tidal, Amazon Music, Pandora. First three the Track has are main; the rest are behind "more". Three or fewer: no "more".
6. Nothing a Glitch, the rings, "more" or the video does may move, cover, fade or delay the platform names. Zero layout shift.
7. Glitch: one bar of the Track, hard cap 2.5 s, no sound; code at most 15 KB compressed, assets at most 100 KB, loaded after first paint; no 3D library. Skipped if not ready 1.5 s after load.
8. Reduced motion: no Glitch plays and the water is still.
9. Every visible string comes from `src/data/strings.en.json` or Track data. Colours and the sea image come from `src/styles/theme.css`.
10. No cookies, no consent banner, no self-hosted audio.
11. Pages must work with JavaScript off or failed: platform names are real `https` links.
12. Creating the GitHub repo and the first push are outward-facing: ask the artist before doing either.

## Review Focus

1. Storage blocked (common in in-app browsers): the page works, the Glitch plays on each visit, nothing throws. Test in Task 7.
2. JavaScript fails to load: every platform name still navigates to its `https` URL, and the plain cover is shown. Test in Task 2.
3. GoatCounter is blocked or slow: a tap on a platform still leaves the page within 300 ms. Test in Task 6.
4. A Track with three or fewer platforms, and one with no public video: no "more", no video link, no empty gap. Tests in Tasks 1 and 4.
5. A 320 px wide screen with a long Track title or the name "YouTube Music": no horizontal scroll, no clipped text. Test in Task 2.

---

### Task 1: Project, Track data and platform rules

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `AGENTS.md`
- Create: `src/data/tracks/044.json`, `src/data/tracks/sendcast.json`, `src/data/site.json`, `src/data/strings.en.json`
- Create: `src/lib/platforms.ts`, `src/lib/tracks.ts`, `src/lib/strings.ts`
- Create: `public/covers/044.jpg`, `public/covers/sendcast.jpg` (1200 px, from the released 3000 px covers in the music project)
- Test: `tests/unit/platforms.test.ts`, `tests/unit/tracks.test.ts`

**Interfaces:**
- Produces:
  - `type PlatformId = 'spotify' | 'youtubeMusic' | 'appleMusic' | 'deezer' | 'tidal' | 'amazonMusic' | 'pandora'`
  - `PLATFORM_ORDER: PlatformId[]`, `PLATFORM_NAMES: Record<PlatformId, string>`
  - `type PlatformLink = { id: PlatformId; name: string; url: string }`
  - `splitPlatforms(platforms: Partial<Record<PlatformId, string>>): { main: PlatformLink[]; more: PlatformLink[] }`
  - `type GlitchRecord = { name: string; fact: string; mechanism: string; material: string; trace: string; date: string }`
  - `type Track = { slug: string; title: string; released: string; bpm: number; cover: string; platforms: Partial<Record<PlatformId, string>>; video?: { youtubeId: string; public: boolean }; glitch?: GlitchRecord; glitchLive?: boolean }` (`glitchLive` is false until the artist has approved that Glitch on his phone)
  - `loadTracks(): Track[]` (newest first, validated; throws with the file name on a bad file), `getTrack(slug: string): Track | undefined`
  - `t(key: string): string` (throws on a missing key)

- [ ] **Step 1: Scaffold.** Astro 5 minimal template in the existing folder (keep `PRODUCT.md`, `docs/`, `.gitignore`). `astro.config.mjs`: `site: 'https://cybervoda.github.io'`, `trailingSlash: 'always'`, `build.format: 'directory'`. Add Vitest. `git init`, set the local commit identity from Global Constraint 1.

- [ ] **Step 2: Write `AGENTS.md`.** Rules: the repo is public and holds no personal data (no real name, no city, no private story, look at every image before committing); the terms; "read `PRODUCT.md` and the spec before any change"; adding a Track is one JSON file plus one cover.

- [ ] **Step 3: Write the failing tests**

```ts
// tests/unit/platforms.test.ts
test('first three in fixed order are main, the rest are more', () => {
  const r = splitPlatforms({ pandora: 'p', deezer: 'd', spotify: 's', tidal: 't', youtubeMusic: 'y', amazonMusic: 'a' });
  expect(r.main.map(l => l.id)).toEqual(['spotify', 'youtubeMusic', 'deezer']);
  expect(r.more.map(l => l.id)).toEqual(['tidal', 'amazonMusic', 'pandora']);
  expect(r.main[1].name).toBe('YouTube Music');
});
test('apple music takes the third place when present', () => {
  const r = splitPlatforms({ spotify: 's', appleMusic: 'a', youtubeMusic: 'y', tidal: 't' });
  expect(r.main.map(l => l.id)).toEqual(['spotify', 'youtubeMusic', 'appleMusic']);
  expect(r.more.map(l => l.id)).toEqual(['tidal']);
});
test('three or fewer platforms: no more', () => {
  expect(splitPlatforms({ spotify: 's', tidal: 't' }).more).toEqual([]);
});

// tests/unit/tracks.test.ts
test('both released Tracks load, newest first', () => {
  expect(loadTracks().map(t => t.slug)).toEqual(['044', 'sendcast']);
});
test('044 has six platforms and 130 bpm', () => {
  const t = getTrack('044')!;
  expect(Object.keys(t.platforms)).toHaveLength(6);
  expect(t.bpm).toBe(130);
});
test('every platform url is https', () => {
  for (const t of loadTracks()) for (const u of Object.values(t.platforms)) expect(u).toMatch(/^https:\/\//);
});
test('missing string key throws', () => { expect(() => t('nope')).toThrow(); });
```

- [ ] **Step 4: Run** `npx vitest run`. Expected: FAIL, modules not found.

- [ ] **Step 5: Write the data files.**

`044.json`: slug `044`, title `044`, released `2026-12-07`, bpm `130`, cover `/covers/044.jpg`, video `{ "youtubeId": "<youtube id, added at launch>", "public": false }`, platforms:

| id | url |
|---|---|
| spotify | `https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ` |
| youtubeMusic | `https://music.youtube.com/watch?v=_VsZoF67ppc` |
| deezer | `https://www.deezer.com/track/4488174872` |
| tidal | `https://listen.tidal.com/track/589100979` |
| amazonMusic | `https://music.amazon.com/albums/B0HWTXL6Z4?trackAsin=B0HWTB4JPK` |
| pandora | `https://www.pandora.com/TR:220433827` |

`sendcast.json`: slug `sendcast`, title `sendcast`, released `2026-11-23`, bpm `124`, cover `/covers/sendcast.jpg`, video `{ "youtubeId": "<youtube id, added at launch>", "public": false }`, platforms:

| id | url |
|---|---|
| spotify | `https://open.spotify.com/track/5xlbhkHt9Vo9Hj8WExZizl` |
| appleMusic | `https://music.apple.com/us/album/sendcast/6849012231?i=6849012234` |
| youtubeMusic | `https://music.youtube.com/watch?v=XRk3n8gnMXs` |
| tidal | `https://listen.tidal.com/track/588799653` |
| amazonMusic | `https://music.amazon.com/albums/B0HWN83KP2?trackAsin=B0HWMV2PFJ` |
| pandora | `https://www.pandora.com/TR:220311622` |

`site.json`: `{ "name": "cybervoda", "socials": { "youtube": "https://www.youtube.com/channel/UC_HTfGbaevrCtwOhVpjHm_Q", "instagram": "https://www.instagram.com/cybervoda/", "tiktok": "https://www.tiktok.com/@cybervoda" }, "goatcounter": "cybervoda" }` (values supplied by the artist on 2026-12-19). An empty social is not rendered; an empty `goatcounter` loads no counter.

`strings.en.json` keys: `more` ("more"), `watchVideo` ("watch the video"), `home` ("cybervoda"), `social.youtube`, `social.instagram`, `social.tiktok` (lowercase names), `notFound` ("nothing on the water here"), `backHome` ("back to cybervoda").

- [ ] **Step 6: Implement** `platforms.ts`, `tracks.ts` (read with `import.meta.glob('../data/tracks/*.json', { eager: true })`), `strings.ts`.

- [ ] **Step 7: Run** `npx vitest run`. Expected: PASS.

- [ ] **Step 8: Commit** `feat: project, Track data and platform rules`.

---

### Task 2: The world and the Track page

**Files:**
- Create: `src/styles/theme.css`, `src/styles/sea.css`, `src/layouts/Sea.astro`
- Create: `src/components/TrackCover.astro`, `src/components/PlatformList.astro`, `src/components/Socials.astro`
- Create: `src/pages/[slug].astro`
- Create: `public/img/sea-780.webp`, `public/img/sea-1560.webp` (cut from the no-text night-sea banner in the music project), `public/fonts/jost-*.woff2`
- Create: `playwright.config.ts` (projects: `iphone` WebKit 390 x 844, `inapp` Chromium 360 x 600, `narrow` Chromium 320 x 568; `webServer` runs `astro preview`)
- Test: `tests/e2e/track-page.spec.ts`

**Interfaces:**
- Consumes: `Track`, `getTrack`, `loadTracks`, `splitPlatforms`, `t`.
- Produces (DOM contract used by later tasks):
  - `<html data-track="<slug>" data-bpm="<bpm>">`
  - `[data-cover]` the cover box; `[data-cover-img]` the released cover image inside it; `[data-waterline]` an empty element at the cover's bottom centre (ring origin)
  - `[data-glitch-layer]` a fixed full-page layer behind content, `pointer-events: none`
  - `a[data-platform="<id>"]` each platform link; `[data-platforms-more]` the hidden container of the remaining links
  - `Sea.astro` props: `{ title: string; description: string; image: string; path: string }`, slots: default, `head`

- [ ] **Step 1: Write the failing tests**

```ts
// tests/e2e/track-page.spec.ts  (runs in all three projects)
test('title, cover and three main platforms in order', async ({ page }) => {
  await page.goto('/044/');
  await expect(page.locator('h1')).toHaveText('044');
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer']);
  await expect(page.locator('a[data-platform="spotify"]')).toHaveAttribute('href', 'https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ');
});
test('main platforms are inside the first screen and at least 48px tall', async ({ page }) => {
  await page.goto('/044/');
  const vh = page.viewportSize()!.height;
  for (const a of await page.locator('a[data-platform]:visible').all()) {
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
});
test('no mask or avatar image', async ({ page }) => {
  await page.goto('/044/');
  expect(await page.locator('img').count()).toBe(2); // cover and its reflection
});
```

- [ ] **Step 2: Run** `npx playwright test tests/e2e/track-page.spec.ts`. Expected: FAIL, page not found.

- [ ] **Step 3: Read the design reference's craft floor** before writing any UI, then build.
  - `theme.css`: tokens for sky, horizon, water top, water deep, silver light, glow, text, dim text; the sea image paths; font face Jost.
  - `Sea.astro`: sky and sea at the top (the sea image, `image-rendering: pixelated` where scaled up), water below drawn with CSS, `[data-glitch-layer]`, head with title, description, canonical, `og:title` (`<title> · cybervoda`), `og:image` (absolute cover URL), `og:type` `music.song`, `twitter:card` `summary`.
  - `[slug].astro`: `getStaticPaths` from `loadTracks()`. Order top to bottom per the spec's "Track page" list. The cover height is `min(56vw, 220px, calc(100svh - 430px))` so the three names stay on a 600 px screen; the reflection is about two thirds of the cover height and shrinks with it.
  - `PlatformList.astro`: main links as plain large text, sizes stepping down; the remaining links rendered inside `[data-platforms-more] hidden`.

- [ ] **Step 4: Run** the same Playwright command. Expected: PASS in all three projects.

- [ ] **Step 5: Compare** `npx playwright screenshot` output of `/044/` at 390 x 844 with `docs/superpowers/specs/mocks/boom-track.html`: same composition and mood.

- [ ] **Step 6: Commit** `feat: night sea world and Track page`.

---

### Task 3: Home and 404

**Files:**
- Create: `src/pages/index.astro`, `src/pages/404.astro`
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `Sea.astro`, `TrackCover.astro`, `Socials.astro`, `loadTracks`, `site.json`, `t`.
- Produces: on the home, each cover is `a[data-home-track="<slug>"]` containing a `[data-waterline]` with `data-bpm="<bpm>"`.

- [ ] **Step 1: Write the failing tests**

```ts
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
```

- [ ] **Step 2: Run** `npx playwright test tests/e2e/home.spec.ts`. Expected: FAIL.
- [ ] **Step 3: Build** per the spec's "Home" list: name in the sky, socials line, covers staggered left and right on the water with reflections and titles. Compare with `mocks/boom-home.html`.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: home and 404`.

---

### Task 4: "more" and the music video

**Files:**
- Create: `src/scripts/more.ts`, `src/scripts/video.ts`, `src/components/VideoLink.astro`
- Modify: `src/components/PlatformList.astro`, `src/pages/[slug].astro`
- Test: `tests/e2e/more-video.spec.ts`

**Interfaces:**
- Produces: `button[data-more]`; `[data-video-open]` (a link to the YouTube watch URL, so it works without JavaScript); `[data-video-frame]`. Both scripts dispatch `CustomEvent('cv:more')` and `CustomEvent('cv:video')` on `document` when used (Task 6 counts them).

- [ ] **Step 1: Write the failing tests**

```ts
test('more reveals the rest in place and moves nothing above it', async ({ page }) => {
  await page.goto('/044/');
  const before = await page.locator('a[data-platform="deezer"]').boundingBox();
  await page.locator('[data-more]').click();
  await expect(page.locator('a[data-platform]:visible')).toHaveText(['Spotify', 'YouTube Music', 'Deezer', 'Tidal', 'Amazon Music', 'Pandora']);
  await expect(page.locator('[data-more]')).toBeHidden();
  expect(await page.locator('a[data-platform="deezer"]').boundingBox()).toEqual(before);
});
test('no video link while the video is not public', async ({ page }) => {
  await page.goto('/044/');
  await expect(page.locator('[data-video-open]')).toHaveCount(0);
});
```

Add a unit test with a fixture Track: `splitPlatforms` result with empty `more` renders no `[data-more]` (render `PlatformList` through Astro's container API and assert the HTML has no `data-more`); and a fixture with `video.public: true` renders `[data-video-open]` with `href="https://www.youtube.com/watch?v=<id>"`.

- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** "more" swaps itself for the hidden links; the list reserves their height from the start so nothing below jumps; it does not close. The video link, on tap, replaces itself with a 16:9 `iframe` to `https://www.youtube-nocookie.com/embed/<id>?autoplay=1` inside `[data-video-frame]`, whose space is reserved.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: more and music video`.

---

### Task 5: Beat rings

**Files:**
- Create: `src/scripts/rings.ts`, `src/styles/rings.css`
- Modify: `src/pages/[slug].astro`, `src/pages/index.astro`
- Test: `tests/unit/rings.test.ts`, `tests/e2e/rings.spec.ts`

**Interfaces:**
- Produces:
  - `beatMs(bpm: number): number` (`60000 / bpm`)
  - `startRings(origin: HTMLElement, bpm: number): () => void` (adds four `.ring` elements to the origin, staggered by one beat, each living four beats; returns a stop function; does nothing and returns a no-op when `prefers-reduced-motion: reduce`)
  - On a Track page the rings start on `document` event `cv:glitch-done`. On the home they start on load for every `[data-waterline][data-bpm]`.

- [ ] **Step 1: Write the failing tests**

```ts
// unit
test('beat length', () => { expect(beatMs(130)).toBeCloseTo(461.54, 2); expect(beatMs(124)).toBeCloseTo(483.87, 2); });

// e2e
test('home: each cover pulses at its own tempo', async ({ page }) => {
  await page.goto('/');
  const d = (slug: string) => page.locator(`a[data-home-track="${slug}"] .ring`).first().evaluate(e => getComputedStyle(e).animationDuration);
  expect(await d('044')).toBe('1.84615s');     // four beats at 130
  expect(await d('sendcast')).toBe('1.93548s'); // four beats at 124
});
test('rings never take a tap', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('.ring').first().evaluate(e => getComputedStyle(e).pointerEvents)).toBe('none');
});
test('reduced motion: still water', async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await page.goto('/');
  await expect(page.locator('.ring')).toHaveCount(0);
});
test('Track page: rings start only after the Glitch is done', async ({ page }) => {
  await page.goto('/044/?glitch=off');
  await expect(page.locator('.ring')).toHaveCount(4); // off counts as done at once
});
```

- [ ] **Step 2: Run** unit and e2e tests. Expected: FAIL.
- [ ] **Step 3: Implement.** A ring is an elliptical outline with a cool glow that scales from about 0.25 to 3.3 and fades, `cubic-bezier(.1,.6,.3,1)`, as in `mocks/boom-track.html`. Where rings pass behind the platform names their opacity is capped at 0.35. Until Task 7 exists, the Track page dispatches `cv:glitch-done` itself on load.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: beat rings`.

---

### Task 6: Counting

**Files:**
- Create: `src/scripts/count.ts`
- Modify: `src/layouts/Sea.astro`
- Test: `tests/unit/count.test.ts`, `tests/e2e/count.spec.ts`

**Interfaces:**
- Produces:
  - `sourceTag(search: string): string | undefined` (the `s` parameter, lowercase letters, digits and `-` only, at most 24 characters, else undefined)
  - `count(event: string): void` (calls `window.goatcounter.count({ path: event, title: event, event: true, referrer: sourceTag(location.search) })`; a missing `window.goatcounter` is a silent no-op)
  - Event names: `play/<slug>/<platformId>`, `more/<slug>`, `video/<slug>`, `glitch-play/<slug>`, `glitch-replay/<slug>`
- Consumes: `cv:more`, `cv:video` (Task 4); later `cv:glitch-play`, `cv:glitch-replay` (Task 7).

- [ ] **Step 1: Write the failing tests**

```ts
// unit
test('source tag is read and cleaned', () => {
  expect(sourceTag('?s=tiktok')).toBe('tiktok');
  expect(sourceTag('?s=<script>')).toBeUndefined();
  expect(sourceTag('')).toBeUndefined();
});
test('count is silent without goatcounter', () => { expect(() => count('play/044/spotify')).not.toThrow(); });

// e2e: stub the counter and check what is sent
test('a platform tap is counted with Track, platform and source', async ({ page }) => {
  await page.addInitScript(() => { (window as any).__c = []; (window as any).goatcounter = { count: (o: any) => (window as any).__c.push(o) }; });
  await page.route('https://open.spotify.com/**', r => r.fulfill({ body: 'ok' }));
  await page.goto('/044/?s=tiktok');
  await page.locator('a[data-platform="spotify"]').click();
  // the page has navigated; read the record kept in sessionStorage by the test stub instead if needed
});
test('a blocked counter does not delay leaving', async ({ page }) => {
  await page.route('**/count*', r => r.abort());
  await page.route('https://open.spotify.com/**', r => r.fulfill({ body: 'ok' }));
  await page.goto('/044/');
  const t0 = Date.now();
  await Promise.all([page.waitForURL(/open\.spotify\.com/), page.locator('a[data-platform="spotify"]').click()]);
  expect(Date.now() - t0).toBeLessThan(300);
});
```

For the first e2e test, have the stub write each call to `sessionStorage` under `__c` and assert, after navigating back with `page.goBack()`, that it holds `{ path: 'play/044/spotify', event: true, referrer: 'tiktok' }`.

- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** Load GoatCounter with `<script data-goatcounter="https://<code>.goatcounter.com/count" async src="//gc.zgo.at/count.js">` only when `site.json` has a `goatcounter` code. In Playwright runs (`PLAYWRIGHT=1`) the real counter is never contacted: tests stub or block it. Count on `pointerdown`/`click` without `preventDefault`, so navigation is never held.
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: counting`.

---

### Task 7: Glitch loader

**Files:**
- Create: `src/glitches/types.ts`, `src/glitches/decide.ts`, `src/glitches/loader.ts`, `src/glitches/prepaint.inline.js`
- Create: `src/glitches/_demo/index.ts`, `src/glitches/_demo/Pre.astro` (a test-only Glitch, used when a Track's data names `_demo`)
- Modify: `src/pages/[slug].astro`, `src/layouts/Sea.astro`
- Test: `tests/unit/decide.test.ts`, `tests/e2e/glitch-loader.spec.ts`

**Interfaces:**
- Produces:
  - `type GlitchMode = 'play' | 'trace' | 'off'`
  - `decide(input: { hasGlitch: boolean; visited: boolean; reducedMotion: boolean; param: string | null }): GlitchMode`
  - `type GlitchContext = { cover: HTMLElement; layer: HTMLElement; bpm: number; beatMs: number; signal: AbortSignal }`
  - A Glitch module `src/glitches/<slug>/index.ts` exports `record: GlitchRecord`, `play(ctx: GlitchContext): Promise<void>`, `trace(ctx: GlitchContext): void`. Beside it, `Pre.astro` renders the opening state shown inside `[data-cover]` before the Glitch starts.
  - `<html data-glitch="pre" | "playing" | "trace" | "off">`. CSS shows `Pre.astro` only for `pre` and `playing`, and the released cover otherwise.
  - Events on `document`: `cv:glitch-play`, `cv:glitch-replay`, `cv:glitch-done`.
  - Visited key: `localStorage['cv:glitch:<slug>'] = '1'`.
  - `hasGlitch` passed to `decide` is: the Track has a `glitch` record and (`glitchLive` is true or the `glitch` parameter is `play`). So an unapproved Glitch is live only for someone who opens `?glitch=play`.

- [ ] **Step 1: Write the failing tests**

```ts
// unit
const base = { hasGlitch: true, visited: false, reducedMotion: false, param: null };
test('first visit plays', () => expect(decide(base)).toBe('play'));
test('return visit shows the trace', () => expect(decide({ ...base, visited: true })).toBe('trace'));
test('reduced motion shows the trace', () => expect(decide({ ...base, reducedMotion: true })).toBe('trace'));
test('?glitch=play forces a play', () => expect(decide({ ...base, visited: true, param: 'play' })).toBe('play'));
test('?glitch=off disables', () => expect(decide({ ...base, param: 'off' })).toBe('off'));
test('reduced motion beats ?glitch=play', () => expect(decide({ ...base, reducedMotion: true, param: 'play' })).toBe('trace'));
test('no Glitch for this Track', () => expect(decide({ ...base, hasGlitch: false })).toBe('off'));

// e2e, against a fixture Track page that uses the _demo Glitch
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
  await page.route('**/glitches/**', r => new Promise(() => {}));
  await page.goto('/_demo/');
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 2500 });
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
```

- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `prepaint.inline.js` is inlined in `<head>` on Track pages that have a Glitch. It reads the visited key (in `try/catch`), the reduced-motion query and the `glitch` parameter, and sets `data-glitch` to `pre`, `trace` or `off` before first paint. It duplicates `decide`'s rules; a unit test runs both against the same table.
  - `loader.ts` runs after first paint: for `pre`, dynamically imports the Glitch module with a 1.5 s race, sets `playing`, calls `play` with an `AbortSignal` that fires at 2.5 s, then calls `trace`, sets `trace`, stores the visited key and dispatches `cv:glitch-done`. Any error or timeout goes to the same ending. For `trace` it calls `trace` and dispatches `cv:glitch-done` at once. For `off` it dispatches `cv:glitch-done` at once.
  - The `_demo` Track page exists only when `import.meta.env.DEV` or `PLAYWRIGHT=1` is set; it is not in the production build (assert this in Task 11).
- [ ] **Step 4: Run** the tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: Glitch loader`.

---

### Task 8: Glitch for 044, "the kick next door"

**Files:**
- Create: `src/glitches/044/index.ts`, `src/glitches/044/Pre.astro`, `src/glitches/044/cup.ts` (the cup and ring geometry, taken from the cover's SVG source in the music project)
- Modify: `src/data/tracks/044.json` (add the `glitch` record)
- Test: `tests/unit/glitch-044.test.ts`, `tests/e2e/glitch-044.spec.ts`

**Interfaces:**
- Consumes: `GlitchContext`, `GlitchRecord`.
- Produces: `ringBirthTimes(beatMs: number): number[]` and `FREEZE_AT_BEAT = 3`.

- [ ] **Step 1: Write the failing tests**

```ts
test('a ring is born on beats 1, 2 and 3; all freeze on beat 4', () => {
  expect(ringBirthTimes(461.54)).toEqual([0, 461.54, 923.08]);
  expect(FREEZE_AT_BEAT).toBe(3);
});
test('record is complete and public-safe', () => {
  expect(record.name).toBe('the kick next door');
  expect(record.fact).toBe('the cover is drawn as if a kick drum is playing in the next room');
  expect(record.mechanism).toBe('rings born on the beat');
  expect(record.material).toBe('cover interior');
});
// e2e
test('opens with flat coffee, ends on the released cover', async ({ page }) => {
  await page.goto('/044/?glitch=play');
  await expect(page.locator('[data-cover] [data-cup-ring]')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-cover-img]')).toBeVisible();
  await expect(page.locator('[data-trace="044"]')).toBeVisible();
});
```

- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** `Pre.astro`: the cover's paper, saucer and cup as inline SVG with the coffee flat. `play`: on each birth time a ring starts at the cup's centre and runs outward; at the start of beat 4 every ring stops at the radius the released cover has, and the picture is then identical to the released cover; resolves at the end of the bar. `trace`: an overlay that makes one ring's glint slightly brighter than on the cover (`[data-trace="044"]`). SVG and CSS only.
- [ ] **Step 4: Check the size:** `npx astro build` and confirm the Glitch chunk is under 15 KB gzip.
- [ ] **Step 5: Run** the tests. Expected: PASS.
- [ ] **Step 6: Commit** `feat: Glitch for 044`. `glitchLive` stays false; the artist approves it on his phone in Task 12.

---

### Task 9: Glitch for sendcast, "draw distance"

**Files:**
- Create: `src/glitches/sendcast/index.ts`, `src/glitches/sendcast/Pre.astro`, `src/glitches/sendcast/grid.ts` (the cover's squares by layer, from the cover's SVG source: four layers of the S and one orange square)
- Modify: `src/data/tracks/sendcast.json` (add the `glitch` record)
- Test: `tests/unit/glitch-sendcast.test.ts`, `tests/e2e/glitch-sendcast.spec.ts`

**Interfaces:**
- Produces: `layerTimes(beatMs: number): { layers: number[]; orange: number }`, layers ordered darkest (bottom) first.

- [ ] **Step 1: Write the failing tests**

```ts
test('four layers on beats 1, 2, 3 and the half-beat before 4; orange on beat 4', () => {
  const b = 483.87;
  expect(layerTimes(b)).toEqual({ layers: [0, b, 2 * b, 2.5 * b], orange: 3 * b });
});
test('grid has four layers and one orange square', () => {
  expect(LAYERS).toHaveLength(4);
  expect(ORANGE).toHaveLength(1);
});
test('record', () => {
  expect(record.name).toBe('draw distance');
  expect(record.fact).toBe('in the video the castle loads in piece by piece');
  expect(record.mechanism).toBe('pop-in');
  expect(record.material).toBe('cover');
});
// e2e
test('opens as empty ground, ends on the released cover with the trace', async ({ page }) => {
  await page.goto('/sendcast/?glitch=play');
  await expect(page.locator('[data-cover] [data-square]:visible')).toHaveCount(0);
  // and, without the parameter, an unapproved Glitch does not play:
  // goto('/sendcast/') -> html[data-glitch="off"]
  await expect(page.locator('html')).toHaveAttribute('data-glitch', 'trace', { timeout: 4000 });
  await expect(page.locator('[data-trace="sendcast"]')).toBeVisible();
});
```

- [ ] **Step 2: Run** the tests. Expected: FAIL.
- [ ] **Step 3: Implement.** `Pre.astro`: the cover's ground colour with a thin outline and the artist and title text, no squares. `play`: each layer appears at its time with no easing, in whole steps (a square is either absent or present); the orange square lands last. `trace`: the orange square is drawn one grid step higher than on the cover (`[data-trace="sendcast"]`).
- [ ] **Step 4: Check the size** as in Task 8.
- [ ] **Step 5: Run** the tests. Expected: PASS.
- [ ] **Step 6: Commit** `feat: Glitch for sendcast`.

---

### Task 10: Opening the platform's app

**Files:**
- Create: `src/lib/app-links.ts`, `src/scripts/open-app.ts`, `docs/app-links.md`
- Modify: `src/components/PlatformList.astro`
- Test: `tests/unit/app-links.test.ts`, `tests/e2e/open-app.spec.ts`

**Interfaces:**
- Produces:
  - `type Os = 'ios' | 'android' | 'other'`; `detectOs(ua: string): Os`; `isInAppBrowser(ua: string): boolean` (TikTok, Instagram, Facebook and YouTube in-app markers)
  - `appUrl(id: PlatformId, webUrl: string, os: Os): string | null` (the link that opens the app on that Track, or null when no verified one exists)
  - `open-app.ts`: on a tap, when `appUrl` is not null, tries the app link and falls back to `webUrl` if the page is still visible after 1200 ms; otherwise lets the normal link act.

- [ ] **Step 1: Research and record.** For each of the seven platforms, find from the platform's own developer documentation how a Track is opened in its app on iOS and on Android (universal link, custom scheme, or Android `intent://` with the app's package and `S.browser_fallback_url`). Write the findings, with the source link for each, in `docs/app-links.md` as a table: platform, iOS link form, Android link form, source, verified on a phone (blank until Task 12). A platform with no documented form gets `null` and is listed as "web only, to report". Do not guess a scheme.

- [ ] **Step 2: Write the failing tests** from that table: one `appUrl` test per platform and OS with the exact expected string for the 044 or sendcast URL, plus:

```ts
test('os detection', () => {
  expect(detectOs('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe('ios');
  expect(detectOs('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe('android');
  expect(detectOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('other');
});
test('in-app browsers are recognised', () => {
  expect(isInAppBrowser('... Instagram 350.0.0.0 ...')).toBe(true);
  expect(isInAppBrowser('... musical_ly_38.0.0 ... BytedanceWebview ...')).toBe(true);
  expect(isInAppBrowser('Mozilla/5.0 (iPhone) Version/18.0 Mobile Safari/604.1')).toBe(false);
});
test('desktop never gets an app link', () => {
  expect(appUrl('spotify', 'https://open.spotify.com/track/6OQCGqaGoQcsjTIwMwKIjQ', 'other')).toBeNull();
});
// e2e
test('when the app does not open, the web page does', async ({ browser }) => {
  const page = await (await browser.newContext({ userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Instagram 350.0.0.0' })).newPage();
  await page.route('https://open.spotify.com/**', r => r.fulfill({ body: 'ok' }));
  await page.goto('/044/');
  await page.locator('a[data-platform="spotify"]').click();
  await page.waitForURL(/open\.spotify\.com/, { timeout: 3000 });
});
test('the click is counted before leaving', async ({ page }) => { /* as in Task 6, with an Android in-app user agent */ });
```

- [ ] **Step 3: Run** the tests. Expected: FAIL.
- [ ] **Step 4: Implement** `app-links.ts` and `open-app.ts` exactly from the table.
- [ ] **Step 5: Run** the tests. Expected: PASS.
- [ ] **Step 6: Commit** `feat: open the platform's app`.

---

### Task 11: Publish

**Files:**
- Create: `.github/workflows/deploy.yml`, `scripts/check-public.sh`, `README.md`
- Test: `tests/unit/build.test.ts`

- [ ] **Step 1: Write the failing test** (runs against `dist/` after `astro build`):

```ts
test('production build has exactly the public pages', () => {
  expect(pagesIn('dist')).toEqual(['/', '/044/', '/404.html', '/sendcast/']);
});
test('no test Glitch and no sketches are shipped', () => {
  expect(grepDist('_demo')).toEqual([]);
  expect(existsSync('dist/docs')).toBe(false);
});
test('every Glitch chunk is under 15 KB gzip', () => { for (const f of glitchChunks('dist')) expect(gzipSize(f)).toBeLessThan(15 * 1024); });
```

- [ ] **Step 2: `scripts/check-public.sh`:** fails when any tracked file matches a line of `.personal-words` (a local, git-ignored list the artist keeps; the script passes with a notice when the file is absent, as in CI). Add `.personal-words` to `.gitignore`.
- [ ] **Step 3: `deploy.yml`:** on push to `main`: install, `vitest run`, `astro build`, Playwright against the preview, then `actions/upload-pages-artifact` and `actions/deploy-pages`.
- [ ] **Step 4: Run** `npx astro build && npx vitest run && npx playwright test && sh scripts/check-public.sh`. Expected: all PASS.
- [ ] **Step 5: Look at every image** in `public/` and in `docs/` by eye for personal data.
- [ ] **Step 6: Commit** `feat: publish workflow`.
- [ ] **Step 7: Ask the artist** before creating `cybervoda/cybervoda.github.io` and pushing. After his yes: create the repo, push, set Pages to "GitHub Actions", and confirm `https://cybervoda.github.io/044/` returns 200 and shows the cover in a link preview.

---

### Task 12: Design review and the artist's checks

**Files:**
- Create: `DESIGN.md` (written by the impeccable documenter from the built site)
- Modify: `docs/app-links.md` (the phone results), `src/data/site.json`, the two Track files (`video.public`)

- [ ] **Step 1: Design review.** Capture `/`, `/044/` and `/sendcast/` at 390 x 844 and 360 x 600 and run the impeccable finish review against the spec and the sketches; fix what it reports as material; record `DESIGN.md`.
- [ ] **Step 2: The artist, on his own phone,** inside TikTok, Instagram and YouTube: opens `/044/?glitch=play` and `/sendcast/?glitch=play` and approves each Glitch (two separate yes/no; a yes sets that Track's `glitchLive` to true), and taps every platform on both Track pages. Each result goes into `docs/app-links.md`. A platform that does not open its app from a browser is reported to him with what happens instead.
- [ ] **Step 3: Launch values from the artist:** both music videos made public, then `video.public: true` in both Track files. (The GoatCounter code and the social links are already in `site.json`.)
- [ ] **Step 4: Move the links' home.** In the private Track notes, replace the platform URL lists of the two Tracks with one link each to the Track page (the site repo is now their home).
- [ ] **Step 5: Final run** of the Task 11 Step 4 commands, commit `chore: launch values`, push.
