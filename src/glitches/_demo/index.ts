// Test-only Glitch for the loader's tests. It exists only in dev and in builds made with PLAYWRIGHT=1.
// One bar: a square lights in a corner of the cover on each beat. ?demo=throw makes play() throw; ?demo=hang makes it
// never finish, so the tests can check the loader's error path and its 2.5 s cap.
import type { GlitchRecord } from '../../lib/tracks';
import type { GlitchContext } from '../types';

export const record: GlitchRecord = {
  name: 'demo',
  fact: 'a test-only Glitch for the loader',
  mechanism: 'a square lights in a corner of the cover on each beat',
  material: 'DOM squares coloured from theme.css',
  trace: 'one square stays lit in the top left corner',
  date: '2026-12-19',
};

const CORNERS = ['top: 8%; left: 8%', 'top: 8%; right: 8%', 'bottom: 8%; right: 8%', 'bottom: 8%; left: 8%'];

function square(corner: string): HTMLElement {
  const el = document.createElement('span');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position: absolute; ${corner}; width: 14%; height: 14%; background: var(--accent); pointer-events: none;`;
  return el;
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(timer); resolve(); }, { once: true });
  });

export async function play(ctx: GlitchContext): Promise<void> {
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo === 'throw') throw new Error('demo Glitch: failing on purpose');
  if (demo === 'hang') return new Promise<void>(() => {});
  for (const corner of CORNERS) {
    if (ctx.signal.aborted) return;
    ctx.cover.append(square(corner));
    await wait(ctx.beatMs, ctx.signal);
  }
}

export function trace(ctx: GlitchContext): void {
  if (ctx.cover.querySelector('[data-demo-trace]')) return;
  const el = square(CORNERS[0]);
  el.dataset.demoTrace = '';
  ctx.cover.append(el);
}
