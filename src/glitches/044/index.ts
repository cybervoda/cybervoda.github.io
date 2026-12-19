// The 044 Glitch, "the kick next door". The page opens on the cover with the coffee flat (Pre.astro). On beats 1, 2
// and 3 of one bar a ring is born where the cover's rings start and runs outward; at the start of beat 4 all three
// stop at the radii the released cover has them, so the picture is the released cover; the play ends with the bar.
// SVG only, no sound. The trace: one ring's glint a little brighter than on the cover.
import { glitch } from '../../data/tracks/044.json';
import type { GlitchRecord } from '../../lib/tracks';
import type { GlitchContext } from '../types';
import {
  COFFEE_DEEP, COFFEE_R, CREST, CX, CY, RING_RADII, RING_X, RING_Y, SIZE, fmt, ringShape, type Sliver,
} from './cup';

/** The record lives in the Track file, src/data/tracks/044.json; this is that same record. */
export const record = glitch as GlitchRecord;

/** The rings stop at the start of this beat (0-based: beat 4 of the bar). */
export const FREEZE_AT_BEAT = 3;
const BEATS_IN_BAR = 4;

/** When each ring is born, in ms from the start of the bar: on beats 1, 2 and 3. */
export function ringBirthTimes(beatMs: number): number[] {
  return RING_RADII.map((_, i) => i * beatMs);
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

const slivers = (parent: Element, list: Sliver[]) =>
  list.map((s) => parent.appendChild(svgEl('path', { d: s.d, fill: s.fill, opacity: s.opacity.toFixed(3) })));

type Ring = {
  trough: SVGCircleElement;
  gradient: SVGLinearGradientElement;
  stops: SVGStopElement[];
  crest: SVGCircleElement;
  glints: SVGPathElement[];
};

function addRing(parent: Element, i: number): Ring {
  const g = svgEl('g', { 'data-cup-ring': i });
  const id = `cv044-crest-${i}`;
  const trough = g.appendChild(svgEl('circle', { cx: RING_X, cy: RING_Y, fill: 'none', stroke: COFFEE_DEEP }));
  const gradient = g.appendChild(svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse' }));
  const stops = [0, 0.5, 1].map((offset) =>
    gradient.appendChild(svgEl('stop', { offset, 'stop-color': CREST })),
  );
  const crest = g.appendChild(
    svgEl('circle', { cx: RING_X, cy: RING_Y, fill: 'none', stroke: `url(#${id})`, 'data-crest': '' }),
  );
  const shape = ringShape(0);
  const glints = slivers(g, shape.glints);
  // Born later means further in: inner rings are painted first, as on the cover.
  parent.prepend(g);
  return { trough, gradient, stops, crest, glints };
}

function drawRing(ring: Ring, r: number): void {
  const { trough, crest, glints } = ringShape(r);
  ring.trough.setAttribute('r', fmt(trough.r));
  ring.trough.setAttribute('stroke-width', fmt(trough.width));
  ring.trough.setAttribute('opacity', trough.opacity.toFixed(3));
  ring.gradient.setAttribute('x1', fmt(crest.x1));
  ring.gradient.setAttribute('y1', fmt(crest.y1));
  ring.gradient.setAttribute('x2', fmt(crest.x2));
  ring.gradient.setAttribute('y2', fmt(crest.y2));
  ring.stops.forEach((stop, k) => stop.setAttribute('stop-opacity', crest.stops[k].toFixed(2)));
  ring.crest.setAttribute('r', fmt(crest.r));
  ring.crest.setAttribute('stroke-width', fmt(crest.width));
  ring.glints.forEach((path, k) => {
    path.setAttribute('d', glints[k].d);
    path.setAttribute('opacity', glints[k].opacity.toFixed(3));
  });
}

export function play(ctx: GlitchContext): Promise<void> {
  return new Promise((resolve) => {
    if (ctx.signal.aborted) return resolve();
    const svg = overlay();
    const clip = svg.appendChild(svgEl('clipPath', { id: 'cv044-coffee' }));
    clip.appendChild(svgEl('circle', { cx: CX, cy: CY, r: COFFEE_R }));
    const coffee = svg.appendChild(svgEl('g', { 'clip-path': 'url(#cv044-coffee)' }));
    ctx.cover.append(svg);

    const births = ringBirthTimes(ctx.beatMs);
    const freeze = FREEZE_AT_BEAT * ctx.beatMs;
    const end = BEATS_IN_BAR * ctx.beatMs;
    const rings: Ring[] = [];
    const drawn: number[] = [];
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
      births.forEach((birth, i) => {
        if (t < birth) return;
        rings[i] ??= addRing(coffee, i);
        // Each ring runs at an even pace from the centre and stops on beat 4 at its radius on the cover.
        const r = RING_RADII[i] * Math.min(1, (t - birth) / (freeze - birth));
        if (drawn[i] !== r) drawRing(rings[i], (drawn[i] = r));
      });
      frame = requestAnimationFrame(tick);
    };
    tick(start);
  });
}

/** The released cover's long glint on the outer ring, drawn once more on top so it catches a little more light. */
const TRACE_RADIUS = RING_RADII[0];
const TRACE_BOOST = 0.35;

export function trace(ctx: GlitchContext): void {
  if (ctx.cover.querySelector('[data-trace="044"]')) return;
  const svg = overlay();
  svg.dataset.trace = '044';
  const { glints } = ringShape(TRACE_RADIUS);
  slivers(svg, glints.slice(0, 3).map((s) => ({ ...s, opacity: s.opacity * TRACE_BOOST })));
  ctx.cover.append(svg);
}
