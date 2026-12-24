// Shared by the Glitches: one full-page canvas behind the names, one clock, one way in and out.
import type { GlitchContext } from './types';

export type Box = { W: number; H: number; dpr: number; x: number; y: number; s: number; sy: number };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (t: number, a = 0, b = 1) => { const u = ramp(t, a, b); return u * u * (3 - 2 * u); };
export const outExpo = (u: number) => (u >= 1 ? 1 : 1 - 2 ** (-9 * u));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
/** 0 to 1 with a springy overshoot. */
export const spring = (u: number, freq = 2.2, damp = 5) => (u <= 0 ? 0 : 1 - Math.exp(-damp * u) * Math.cos(u * freq * Math.PI));
export function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const image = (src: string) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

/**
 * Waits for a Glitch's pictures, then for the page to stop stuttering, so the opening is never lost to page load.
 * Awaited at the top of a Glitch's module: the loader sees the module only when it can play smoothly.
 */
export async function settled(ready: Promise<unknown>) {
  await ready;
  const t0 = performance.now();
  let last = t0, calm = 0;
  while (calm < 6 && last - t0 < 700) {
    const now = await new Promise<number>((r) => requestAnimationFrame(r));
    calm = now - last < 24 ? calm + 1 : 0; last = Math.max(last, now);
  }
}

export function measure(cover: HTMLElement): Box {
  const r = cover.getBoundingClientRect();
  return { W: document.documentElement.clientWidth, H: innerHeight, dpr: Math.min(devicePixelRatio || 1, 2), x: r.left, y: r.top, s: r.width, sy: scrollY };
}

/** The real reflection and glow under the cover, from 0 (gone) to 1 (as released). */
export function rest(cover: HTMLElement, m: number) {
  const refl = cover.parentElement?.querySelector<HTMLElement>('.reflection');
  if (refl) refl.style.opacity = m >= 1 ? '' : String(0.42 * m);
  cover.style.boxShadow = m >= 1 ? '' : `0 6px 46px rgba(110,165,255,${0.6 * m})`;
}

/** Runs draw(beat) for `beats` beats. The first frame is on the canvas before the real cover steps aside. */
export function run(ctx: GlitchContext, canvas: HTMLCanvasElement, beats: number, draw: (beat: number, box: Box) => void): Promise<void> {
  const root = document.documentElement;
  // ?at=<beat> holds one frame, for checking on the dev server.
  const at = import.meta.env.DEV ? new URLSearchParams(location.search).get('at') : null;
  return new Promise((resolve, reject) => {
    if (ctx.signal.aborted) return resolve();
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block';
    let frame = 0;
    const end = () => {
      cancelAnimationFrame(frame);
      ctx.signal.removeEventListener('abort', end);
      root.classList.remove('gl-live');
      rest(ctx.cover, 1);
      canvas.remove();
      resolve();
    };
    const paint = (beat: number) => {
      const box = measure(ctx.cover);
      const w = Math.round(box.W * box.dpr), h = Math.round(box.H * box.dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      draw(beat, box);
    };
    try {
      ctx.signal.addEventListener('abort', end);
      paint(at ? Number(at) : 0);
      ctx.layer.append(canvas);
      root.classList.add('gl-live');
      if (at) return;
      // A hitch pauses the picture; it never skips part of the story.
      let last = 0, ms = 0;
      const tick = (now: number) => {
        ms += last ? Math.min(40, now - last) : 0; last = now;
        const beat = ms / ctx.beatMs;
        if (beat >= beats) return end();
        try { paint(beat); } catch (e) { end(); return reject(e); }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    } catch (e) { end(); reject(e); }
  });
}

/** An SVG trace drawn once over the cover, in 1000 x 1000 units. */
export function traceSvg(ctx: GlitchContext, name: string, inner: string) {
  if (ctx.cover.querySelector(`[data-trace="${name}"]`)) return;
  const holder = document.createElement('div');
  holder.innerHTML = `<svg data-trace="${name}" viewBox="0 0 1000 1000" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none">${inner}</svg>`;
  ctx.cover.append(holder.firstElementChild!);
}

/** A full-screen fragment shader with named uniforms and textures. */
export function shader(frag: string) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('no webgl2');
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}'));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n${frag}`));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
  gl.useProgram(p);
  gl.bindVertexArray(gl.createVertexArray());
  const at = (n: string) => gl.getUniformLocation(p, n);
  let units = 0;
  return {
    canvas,
    tex(name: string, src: TexImageSource | { w: number; h: number; data: Uint8Array }) {
      gl.activeTexture(gl.TEXTURE0 + units);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      const raw = 'data' in src && src.data instanceof Uint8Array;
      if (raw) { const d = src as { w: number; h: number; data: Uint8Array }; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, d.w, d.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d.data); }
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src as TexImageSource); gl.generateMipmap(gl.TEXTURE_2D); }
      const wrap = gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, raw ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, raw ? gl.NEAREST : gl.LINEAR);
      gl.uniform1i(at(name), units++);
    },
    draw(u: Record<string, number | number[]>) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      for (const [n, v] of Object.entries(u)) {
        const l = at(n), a = Array.isArray(v) ? v : [v];
        if (a.length === 1) gl.uniform1f(l, a[0]); else if (a.length === 2) gl.uniform2fv(l, a); else if (a.length === 3) gl.uniform3fv(l, a); else gl.uniform4fv(l, a);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
