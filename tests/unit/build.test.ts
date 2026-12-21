import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { beforeAll, describe, expect, test } from 'vitest';
import { imageSize } from '../../src/lib/image-size';
import { loadTracks } from '../../src/lib/tracks';
import { loadMixes } from '../../src/lib/mixes';

// Every check that needs a real `astro build` lives here, so the suite builds the site only twice: once as it is
// published (no PLAYWRIGHT) and once as the e2e suite builds it (PLAYWRIGHT=1). Each goes to its own folder, so
// neither can clash with dist/ or with Playwright's own build. The folders sit inside the project because Astro
// misplaces its output when outDir is outside the project root.
const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const OUT = join(ROOT, 'node_modules', '.cache', 'cv-build');
const SITE = 'https://cybervoda.github.io';
const COUNTER_TAG = '<script data-goatcounter="https://cybervoda.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>';

let prod = '';
let e2e = '';

function build(name: string, env: NodeJS.ProcessEnv): string {
  const out = join(OUT, name);
  rmSync(out, { recursive: true, force: true });
  execFileSync('npx', ['astro', 'build', '--outDir', out], { cwd: ROOT, env, stdio: 'pipe' });
  return out;
}

/** Every file in a build, as paths relative to it with forward slashes. */
function filesIn(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

function htmlIn(dir: string): string[] {
  return filesIn(dir).filter((file) => file.endsWith('.html'));
}

/** The URL each HTML file is served at. */
function pagesIn(dir: string): string[] {
  return htmlIn(dir)
    .map((file) => (file === 'index.html' ? '/' : file.endsWith('/index.html') ? `/${file.slice(0, -'index.html'.length)}` : `/${file}`))
    .sort();
}

function read(dir: string, file: string): string {
  return readFileSync(join(dir, file), 'utf8');
}

/** Files whose path or bytes contain the needle. */
function grep(dir: string, needle: string): string[] {
  return filesIn(dir).filter((file) => file.includes(needle) || readFileSync(join(dir, file)).includes(needle));
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

beforeAll(() => {
  const { PLAYWRIGHT: _, ...publishEnv } = process.env;
  prod = build('production', publishEnv);
  e2e = build('playwright', { ...process.env, PLAYWRIGHT: '1' });
}, 120_000);

describe('production build', () => {
  test('has exactly the public pages', () => {
    expect(pagesIn(prod)).toEqual(['/', '/044/', '/404.html', '/after-the-trembita/', '/mixes/', '/sendcast/']);
  });

  test('ships no test Glitch and no sketches', () => {
    expect(existsSync(join(prod, '_demo'))).toBe(false);
    expect(grep(prod, '_demo')).toEqual([]);
    expect(grep(prod, '__CV_GLITCH_DEMO__')).toEqual([]);
    expect(existsSync(join(prod, 'docs'))).toBe(false);
  });

  test('every Glitch chunk is under 15 KB gzip', () => {
    const chunks = filesIn(prod).filter((file) => file.startsWith('_astro/glitches/'));
    expect(chunks.length).toBeGreaterThan(0);
    for (const chunk of chunks) expect(gzipSync(readFileSync(join(prod, chunk))).length, chunk).toBeLessThan(15 * 1024);
  });

  test('every page loads GoatCounter exactly once, after the source tag is set', () => {
    for (const page of htmlIn(prod)) {
      const html = read(prod, page);
      expect(count(html, COUNTER_TAG), page).toBe(1);
      expect(html.indexOf('window.goatcounter.referrer'), page).toBeGreaterThan(-1);
      expect(html.indexOf('window.goatcounter.referrer'), page).toBeLessThan(html.indexOf(COUNTER_TAG));
    }
  });

  test('the home and the 404 page share the avatar, not a Track cover', () => {
    for (const page of ['index.html', '404.html']) {
      const html = readFileSync(join(prod, page), 'utf8');
      expect(html, page).toContain('<meta property="og:image" content="https://cybervoda.github.io/img/avatar.jpg">');
    }
  });

  test('every Track page shares its cover as an absolute og:image that is in the build', () => {
    for (const track of loadTracks()) {
      const html = read(prod, `${track.slug}/index.html`);
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      expect(image, track.slug).toBe(`${SITE}${track.cover}`);
      expect(existsSync(join(prod, new URL(image!).pathname)), image).toBe(true);
    }
  });

  test('every Mix page shares its picture as an absolute og:image that is in the build', () => {
    for (const mix of loadMixes()) {
      const html = read(prod, `${mix.slug}/index.html`);
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      expect(image, mix.slug).toBe(`${SITE}${mix.cover}`);
      expect(existsSync(join(prod, new URL(image!).pathname)), image).toBe(true);
    }
  });

  test('og:type is music.song on Track pages only; the share image has its real size and an alt text', () => {
    const meta = (html: string, prop: string) => html.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`))?.[1];
    for (const page of htmlIn(prod)) {
      const html = read(prod, page);
      const track = loadTracks().find((t) => page === `${t.slug}/index.html`);
      expect(meta(html, 'og:type'), page).toBe(track ? 'music.song' : 'website');
      const image = new URL(meta(html, 'og:image')!).pathname;
      const size = imageSize(join(ROOT, 'public', image));
      expect(meta(html, 'og:image:width'), page).toBe(String(size.width));
      expect(meta(html, 'og:image:height'), page).toBe(String(size.height));
      expect(meta(html, 'og:image:alt')?.trim(), page).toBeTruthy();
    }
  });

  test('the 404 page is not indexed and claims no URL; every other page has its canonical', () => {
    const notFound = read(prod, '404.html');
    expect(notFound).toContain('<meta name="robots" content="noindex">');
    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('property="og:url"');
    for (const page of htmlIn(prod).filter((p) => p !== '404.html')) {
      const html = read(prod, page);
      expect(html, page).toContain('rel="canonical"');
      expect(html, page).toContain('property="og:url"');
      expect(html, page).not.toContain('name="robots"');
    }
  });

  test('every page links the ring favicon and the touch icon, and both are in the build', () => {
    for (const page of htmlIn(prod)) {
      const html = read(prod, page);
      expect(html, page).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
      expect(html, page).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
    }
    expect(existsSync(join(prod, 'favicon.svg'))).toBe(true);
    expect(imageSize(join(prod, 'apple-touch-icon.png'))).toEqual({ width: 180, height: 180 });
  });

  test('every page ends with </html>: no script after it', () => {
    for (const page of htmlIn(prod)) expect(read(prod, page).trimEnd().endsWith('</html>'), page).toBe(true);
  });

  test('only the Track page cover and the first home cover are fetched with high priority', () => {
    expect(count(read(prod, 'index.html'), 'fetchpriority="high"')).toBe(1);
    const home = read(prod, 'index.html');
    expect(home.indexOf('fetchpriority="high"')).toBeLessThan(home.indexOf('data-home-track="sendcast"'));
    for (const track of loadTracks()) expect(count(read(prod, `${track.slug}/index.html`), 'fetchpriority="high"'), track.slug).toBe(1);
    expect(count(read(prod, '404.html'), 'fetchpriority')).toBe(0);
  });

  test('the content layer has a sideways-scroll fallback for browsers without overflow: clip', () => {
    // Small stylesheets are inlined into the pages, so the pages are searched as well.
    for (const page of htmlIn(prod)) {
      const css = [page, ...filesIn(prod).filter((file) => file.endsWith('.css'))].map((file) => read(prod, file)).join('');
      expect(css, page).toMatch(/@supports not \(overflow:\s*clip\)\s*\{\s*\.world-content\s*\{\s*overflow-x:\s*hidden/);
    }
  });

  test('no page references localhost or a path on this machine', () => {
    for (const needle of ['localhost', '127.0.0.1', 'file://', ROOT, homedir()]) {
      expect(htmlIn(prod).filter((page) => read(prod, page).includes(needle)), needle).toEqual([]);
    }
  });
});

describe('PLAYWRIGHT=1 build', () => {
  test('has the test Glitch page, so the production checks above can see one', () => {
    expect(pagesIn(e2e)).toContain('/_demo/');
  });

  test('never loads the real counter', () => {
    for (const page of htmlIn(e2e)) {
      const html = read(e2e, page);
      expect(html, page).not.toContain('gc.zgo.at');
      expect(html, page).not.toContain('goatcounter.com');
    }
  });
});
