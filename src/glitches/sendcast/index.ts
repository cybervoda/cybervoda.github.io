// The sendcast Glitch, "draw distance". The page opens on the cover box as flat empty ground with a thin outline
// (Pre.astro). Over one bar the S pops in from the bottom, one band of rows at a time, darkest first: on beats 1, 2
// and 3 and on the half-beat before 4. On beat 4 the orange square lands last and the outline goes, so the picture is
// the released cover; the play ends with the bar. No easing: a square is absent or present. SVG only, no sound.
// The trace: the orange square one grid step higher than on the cover.
import { glitch } from '../../data/tracks/sendcast.json';
import type { GlitchRecord } from '../../lib/tracks';
import type { GlitchContext } from '../types';
import { GROUND, LAYERS, ORANGE, ORANGE_FILL, SIZE, SQUARE, SQUARE_RX, TRACE, squareAt, type Cell } from './grid';

/** The record lives in the Track file, src/data/tracks/sendcast.json; this is that same record. */
export const record = glitch as GlitchRecord;

const BEATS_IN_BAR = 4;

/** When each layer (darkest first) and the orange square appear, in ms from the start of the bar. */
export function layerTimes(beatMs: number): { layers: number[]; orange: number } {
  return { layers: [0, beatMs, 2 * beatMs, 2.5 * beatMs], orange: 3 * beatMs };
}

const NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number> = {}) {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

/** A full-cover SVG in the cover's own units that ignores touches and is hidden from screen readers. */
function overlay(): SVGSVGElement {
  const svg = svgEl('svg', { viewBox: `0 0 ${SIZE} ${SIZE}`, preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' });
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  return svg;
}

const square = (cell: Cell, fill: string) =>
  svgEl('rect', { ...squareAt(cell), width: SQUARE, height: SQUARE, rx: SQUARE_RX, fill, 'data-square': '' });

/** One layer of the S as a group, ready to append. */
function layer(i: number): SVGGElement {
  const g = svgEl('g', { 'data-layer': i });
  for (const cell of LAYERS[i].cells) g.append(square(cell, LAYERS[i].fill));
  return g;
}

/** How far in from the edge, in cover units, the ground is painted back on beat 4: well past a 1 px outline. */
const EDGE_COVER = 40;
/** The outline of the opening state sits on the cover's edge; on beat 4 this paints the ground back over it. */
const edge = () =>
  svgEl('rect', { width: SIZE, height: SIZE, fill: 'none', stroke: GROUND, 'stroke-width': 2 * EDGE_COVER });

export function play(ctx: GlitchContext): Promise<void> {
  return new Promise((resolve) => {
    if (ctx.signal.aborted) return resolve();
    const svg = overlay();
    ctx.cover.append(svg);

    const times = layerTimes(ctx.beatMs);
    const end = BEATS_IN_BAR * ctx.beatMs;
    const shown: boolean[] = [];
    let landed = false;
    const start = performance.now();
    let frame = 0;

    const finish = () => {
      cancelAnimationFrame(frame);
      ctx.signal.removeEventListener('abort', finish);
      svg.remove();
      resolve();
    };
    ctx.signal.addEventListener('abort', finish);

    const tick = (now: number) => {
      const t = now - start;
      if (t >= end) return finish();
      times.layers.forEach((at, i) => {
        if (t < at || shown[i]) return;
        svg.append(layer(i));
        shown[i] = true;
      });
      if (t >= times.orange && !landed) {
        svg.prepend(edge());
        for (const cell of ORANGE) svg.append(square(cell, ORANGE_FILL));
        landed = true;
      }
      frame = requestAnimationFrame(tick);
    };
    tick(start);
  });
}

/** How far past the cover's orange square, in cover units, the trace's patch of ground reaches (down and sideways;
 * up it stops 5 units short of the cell, under the moved square). */
const PATCH_REACH = 55;

export function trace(ctx: GlitchContext): void {
  if (ctx.cover.querySelector('[data-trace="sendcast"]')) return;
  const svg = overlay();
  svg.dataset.trace = 'sendcast';
  // The cover's own orange square goes under a patch of ground, so one orange square is seen: the one a step higher.
  // The patch reaches past the square's cell (only empty ground is there), because on a small screen the scaled
  // cover image smears the orange a pixel or two beyond its edge; a patch the size of the cell leaves a faint ring.
  const { x, y } = squareAt(ORANGE[0]);
  svg.append(svgEl('rect', { x: x - PATCH_REACH, y: y - 15, width: SQUARE + 2 * PATCH_REACH, height: SQUARE + 15 + PATCH_REACH, fill: GROUND }));
  svg.append(svgEl('rect', { ...squareAt(TRACE), width: SQUARE, height: SQUARE, rx: SQUARE_RX, fill: ORANGE_FILL }));
  ctx.cover.append(svg);
}
