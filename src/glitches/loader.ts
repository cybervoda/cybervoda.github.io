// The Glitch loader: decides whether this visit plays the Glitch, loads it after first paint, bounds it in time and
// always ends in a normal page (released cover, the trace, rings running). Every Track page dispatches
// cv:glitch-done exactly once per page load, whatever happens: no Glitch, ?glitch=off, not live, error or timeout.

import { beatMs } from '../scripts/rings';
import { decide } from './decide';
import type { GlitchContext, GlitchModule } from './types';

/** A Glitch not loaded this long after first paint is skipped for this visit. */
export const LOAD_CAP_MS = 1500;
/** A play is cut off after this long, whatever the Glitch does. */
export const PLAY_CAP_MS = 2500;

type Importer = () => Promise<GlitchModule>;

// One lazy chunk per Glitch, loaded only on its own Track page. The test-only _demo Glitch is compiled in only when
// __CV_GLITCH_DEMO__ is true (dev, or a build with PLAYWRIGHT=1; see astro.config.mjs); otherwise it is dead code.
const importers: Record<string, Importer> = {
  ...import.meta.glob<GlitchModule>(['./*/index.ts', '!./_demo/**']),
  ...(__CV_GLITCH_DEMO__ ? import.meta.glob<GlitchModule>('./_demo/index.ts') : {}),
};

const visitedKey = (slug: string) => `cv:glitch:${slug}`;

function readVisited(slug: string): boolean {
  try {
    return localStorage.getItem(visitedKey(slug)) === '1';
  } catch {
    return false;
  }
}

function writeVisited(slug: string): void {
  try {
    localStorage.setItem(visitedKey(slug), '1');
  } catch {
    // Blocked storage: the Glitch simply plays again next time.
  }
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resolves after the page has painted once. */
const afterFirstPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

/** The Glitch module, or undefined if it fails or is not ready within LOAD_CAP_MS. */
function load(importer: Importer): Promise<GlitchModule | undefined> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(undefined), LOAD_CAP_MS);
    importer().then(
      (mod) => {
        clearTimeout(timer);
        resolve(typeof mod?.play === 'function' && typeof mod?.trace === 'function' ? mod : undefined);
      },
      () => {
        clearTimeout(timer);
        resolve(undefined);
      },
    );
  });
}

export function startGlitch(doc: Document = document): void {
  const root = doc.documentElement;
  // Take over from the pre-paint fallback before anything else, so it never cuts a healthy slow start short. If it
  // already fired, the cover has been released: this visit only shows the trace.
  const fallback = doc.defaultView?.cvGlitchFallback;
  if (fallback) clearTimeout(fallback.timer);
  const fallbackFired = fallback?.fired === true;
  let doneSent = false;
  const done = () => {
    if (doneSent) return;
    doneSent = true;
    doc.dispatchEvent(new Event('cv:glitch-done'));
  };
  const setState = (state: 'pre' | 'playing' | 'trace' | 'off') => root.setAttribute('data-glitch', state);

  const slug = root.dataset.track;
  // data-glitch-live is on <html> only when the page has a Glitch (its Track names one and its module exists).
  const importer = slug && root.dataset.glitchLive !== undefined ? importers[`./${slug}/index.ts`] : undefined;
  const cover = doc.querySelector<HTMLElement>('[data-cover]');
  const layer = doc.querySelector<HTMLElement>('[data-glitch-layer]');
  const replayButton = doc.querySelector<HTMLButtonElement>('[data-glitch-replay]');
  if (!slug || !importer || !cover || !layer) {
    setState('off');
    done();
    return;
  }

  const param = new URLSearchParams(location.search).get('glitch');
  const mode = decide({
    hasGlitch: root.dataset.glitchLive === 'true' || param === 'play',
    visited: readVisited(slug),
    reducedMotion: reducedMotion(),
    param,
  });

  if (mode === 'off') {
    setState('off');
    done();
    return;
  }

  const bpm = Number(root.dataset.bpm);
  const context = (signal: AbortSignal): GlitchContext => ({ cover, layer, bpm, beatMs: beatMs(bpm), signal });
  let mod: GlitchModule | undefined;
  let playing = false;

  const drawTrace = () => {
    if (!mod) return;
    try {
      mod.trace(context(new AbortController().signal));
    } catch {
      // A broken trace leaves the plain released cover.
    }
  };

  /** One play, bounded by PLAY_CAP_MS. Never throws; leaves the cover and the layer as they were before it. */
  const play = async (glitch: GlitchModule, event: 'cv:glitch-play' | 'cv:glitch-replay') => {
    playing = true;
    setState('playing');
    doc.dispatchEvent(new Event(event));
    const controller = new AbortController();
    const before = new Set(Array.from(cover.children));
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cap = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, PLAY_CAP_MS);
    });
    try {
      await Promise.race([Promise.resolve().then(() => glitch.play(context(controller.signal))), cap]);
    } catch {
      // A Glitch that throws ends like one that finished.
    } finally {
      clearTimeout(timer);
      controller.abort();
      for (const child of Array.from(cover.children)) if (!before.has(child)) child.remove();
      layer.replaceChildren();
      playing = false;
    }
    drawTrace();
    setState('trace');
  };

  // A tap on the cover (or Enter/Space on its replay button) replays the Glitch: not with reduced motion, not while
  // a play runs, never touching the visited key or cv:glitch-done.
  cover.addEventListener('click', () => {
    if (!mod || playing || reducedMotion()) return;
    void play(mod, 'cv:glitch-replay');
  });
  const offerReplay = () => {
    if (mod && replayButton && !reducedMotion()) replayButton.hidden = false;
  };

  // A play that cannot happen any more (the fallback already released the cover) ends like a return visit, and the
  // visited key stays unwritten so the next visit plays it.
  if (mode === 'trace' || fallbackFired) {
    setState('trace');
    done();
    void afterFirstPaint()
      .then(() => load(importer))
      .then((loaded) => {
        mod = loaded;
        drawTrace();
        offerReplay();
      });
    return;
  }

  // mode === 'play': the pre-paint check has already set data-glitch="pre".
  setState('pre');
  void (async () => {
    try {
      await afterFirstPaint();
      mod = await load(importer);
      if (mod) {
        // Only a play that really started counts as seen. A Glitch that never loaded plays on the next visit.
        writeVisited(slug);
        await play(mod, 'cv:glitch-play');
      }
    } finally {
      setState('trace');
      done();
      offerReplay();
    }
  })();
}
