// 044, "the next room". The cover says a party is playing next door; the coffee is the door. It swings open by the
// cup's handle, a tiny rave is on inside, they notice you, the lights go out, eyes in the dark, and the lid is pulled shut.
import { glitch } from '../../data/tracks/044.json';
import type { GlitchRecord } from '../../lib/tracks';
import type { GlitchContext } from '../types';
import { image, mix, outExpo, ramp, rest, rng, run, settled, smooth, traceSvg } from '../lib';

/** The record lives in the Track file, src/data/tracks/044.json; this is that same record. */
export const record = glitch as GlitchRecord;
type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
// The cover's own numbers, as parts of its side.
const CX = 0.5, CY = 1330 / 3000, COFFEE = 0.2, CUP = 700 / 3000, SAUCER = 1040 / 3000, AXIS = (-38 * Math.PI) / 180;
const PARTY = ['#ff2a86', '#19e0ff', '#ffd21f', '#7a4dff', '#2dff9b'];
const OPEN = 0.95, NOTICE = 2.5, CLOSE = 3.45, SLAM = 3.92;

let cover: HTMLImageElement | undefined, blank: HTMLCanvasElement | undefined;
const disc = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
const ready = image('/covers/044.jpg').then((c) => {
  cover = c;
  // the cover with the cup lifted off its saucer
  blank = document.createElement('canvas'); blank.width = blank.height = 1200;
  const g = blank.getContext('2d')!; g.drawImage(c, 0, 0, 1200, 1200);
  disc(g, CX * 1200, CY * 1200, SAUCER * 1200 - 3, '#f8f6f1');
});

/** The people under the coffee, packed in rings around the floor; positions are parts of the hole's radius. */
const r0 = rng(12);
const SKIN = ['#f0c39b', '#c98d63', '#8a5637', '#f6d5b5'], HAIR = ['#1a1420', '#3b2418', '#d9b25c', '#ff5a3c', '#1a1420'], SHIRT = ['#e8e8f4', '#ff2a86', '#ffd21f', '#19c7e8', '#7a4dff', '#22242f'];
const crowd = [[1, 0.0], [7, 0.36], [12, 0.68]].flatMap(([n, rad], ring) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * TAU + ring * 0.35 + (r0() - 0.5) * 0.16, r = rad + (r0() - 0.5) * 0.06;
  return { x: r * Math.cos(a), y: r * Math.sin(a) + 0.07, skin: SKIN[Math.floor(r0() * 4)], hair: HAIR[Math.floor(r0() * 5)], shirt: SHIRT[Math.floor(r0() * 6)], turn: (r0() - 0.5) * 1.4, off: r0(), size: 0.9 + r0() * 0.25 };
})).filter((p) => !(p.y < -0.42 && Math.abs(p.x) < 0.45)).sort((a, b) => a.y - b.y);

/** The room, drawn small and shown with hard pixels. R is the hole's radius in room pixels. */
function room(g: G, R: number, t: number) {
  const lit = t < NOTICE, beat = t % 1, hit = Math.exp(-beat * 5), n = Math.floor(t * 2);
  g.save(); g.translate(R, R);
  disc(g, 0, 0, R + 1, lit ? '#1b1036' : '#07060d');
  if (lit) {
    // a light-up floor, changing twice a beat
    const q = R / 4;
    for (let i = -4; i < 4; i++) for (let j = -4; j < 4; j++) { g.globalAlpha = 0.35 + 0.5 * hit * ((i + j + n) % 2 ? 1 : 0.3); g.fillStyle = PARTY[Math.abs(i * 3 + j * 5 + n) % 5]; g.fillRect(i * q + 0.5, j * q + 0.5, q - 1, q - 1); }
    g.globalAlpha = 1;
    // the decks
    g.fillStyle = '#15131f'; g.fillRect(-0.42 * R, -0.9 * R, 0.84 * R, 0.3 * R);
    for (const d of [-1, 1]) { disc(g, d * 0.25 * R, -0.75 * R, 0.115 * R, '#c7d6ff'); disc(g, d * 0.25 * R, -0.75 * R, 0.095 * R, '#0b0a12'); g.strokeStyle = '#ff2a86'; g.lineWidth = 1.5; g.beginPath(); g.arc(d * 0.25 * R, -0.75 * R, 0.06 * R, t * 5, t * 5 + 1.6); g.stroke(); }
  }
  for (const p of crowd) {
    // from above, a jump is somebody coming closer
    const jump = lit ? Math.abs(Math.sin((t + (p.off > 0.75 ? 0.5 : 0)) * Math.PI)) : 0;
    const k = (1 + 0.24 * jump) * p.size * R, x = p.x * R * (1 + 0.07 * jump), y = p.y * R * (1 + 0.07 * jump), h = 0.135 * k;
    if (lit) {
      g.save(); g.translate(x, y); g.globalAlpha = 0.45; disc(g, 2 + 3 * jump, 3 + 4 * jump, h * 1.25, '#05030c'); g.globalAlpha = 1;
      g.rotate(p.turn + Math.sin(t * Math.PI + p.off * 6) * 0.3);
      g.fillStyle = p.shirt; g.beginPath(); g.ellipse(0, 0, h * 1.55, h * 0.8, 0, 0, TAU); g.fill();
      // hands in the air
      g.strokeStyle = p.skin; g.lineWidth = Math.max(2, h * 0.42); g.lineCap = 'round';
      for (const s of [-1, 1]) { const w = Math.sin(t * TAU + p.off * 9 + s) * 0.3; g.beginPath(); g.moveTo(s * h * 1.2, 0); g.lineTo(s * h * (1.5 + w), -h * (1.2 + 0.7 * jump)); g.stroke(); disc(g, s * h * (1.5 + w), -h * (1.2 + 0.7 * jump), h * 0.32, p.skin); }
      disc(g, 0, 0, h, p.hair); g.restore();
    } else {
      // everybody is looking up at you
      disc(g, x, y, h * 1.25, '#141120');
      const seen = NOTICE + 0.12 + p.off * 0.26, blink = Math.abs(t - (3.02 + p.off * 0.16)) < 0.045;
      if (t > seen) for (const s of [-1, 1]) {
        const ex = x + s * h * 0.52, ey = y - h * 0.05, pop = Math.min(1, (t - seen) * 12);
        if (blink) { g.fillStyle = '#fff'; g.fillRect(ex - h * 0.4, ey, h * 0.8, 1); continue; }
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, h * 0.46, h * 0.62 * pop, 0, 0, TAU); g.fill();
        disc(g, ex - p.x * h * 0.14, ey - p.y * h * 0.14, h * 0.22 * pop, '#07060d');
      }
    }
  }
  if (lit) { // two spotlights crossing the floor
    g.globalCompositeOperation = 'lighter';
    for (const s of [0, 1]) { const a = t * 2.2 + s * 3, x = Math.cos(a) * 0.55 * R, y = Math.sin(a * 1.3) * 0.5 * R; const l = g.createRadialGradient(x, y, 0, x, y, 0.5 * R); l.addColorStop(0, PARTY[(n + s * 2) % 5]); l.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.5; g.fillStyle = l; g.fillRect(-R, -R, 2 * R, 2 * R); }
  }
  g.restore();
}

/** The coffee as the cover draws it, cut out of the cover, r = its radius on the canvas. */
function coffee(g: G, r: number) {
  const q = 1200 * COFFEE;
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.drawImage(cover!, 1200 * CX - q, 1200 * CY - q, 2 * q, 2 * q, -r, -r, 2 * r, 2 * r); g.restore();
}

// Draw everything once out of sight, so nothing is prepared for the first time while it plays.
await settled(ready.then(() => {
  const c = document.createElement('canvas'); c.width = c.height = 184; const g = c.getContext('2d')!;
  room(g, 92, 1.2); room(g, 92, 3); g.drawImage(blank!, 0, 0, 184, 184); g.drawImage(cover!, 0, 0, 184, 184); coffee(g, 92);
}));

export async function play(ctx: GlitchContext) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')!;
  const small = document.createElement('canvas'), RS = 92; small.width = small.height = RS * 2;
  const sg = small.getContext('2d')!;
  await run(ctx, canvas, 5.05, (t, b) => {
    g.setTransform(b.dpr, 0, 0, b.dpr, 0, 0); g.clearRect(0, 0, b.W, b.H);
    const s = b.s, x0 = b.x + CX * s, y0 = b.y + CY * s;
    if (t < 0.02 || t > 4.95) { rest(ctx.cover, 1); g.drawImage(cover!, b.x, b.y, s, s); return; }
    g.drawImage(blank!, b.x, b.y, s, s);
    // the cup leans in to be looked into, then sets itself back down
    const near = outExpo(ramp(t, 0.35, 1.35)) * (1 - smooth(t, 4.2, 4.85));
    const big = Math.min(2.25, (b.W * 0.3) / (COFFEE * s));
    const thump = Math.exp(-(t % 1) * 7) * (t < OPEN ? 0.035 : t < NOTICE ? 0.022 : 0), slam = t > SLAM ? Math.exp(-(t - SLAM) * 7) * Math.cos((t - SLAM) * 26) * 0.07 : 0;
    const k = mix(1, big, near) * (1 + thump - slam), S = s * k;
    const rattle = t < OPEN ? Math.sin(t * 70) * 1.3 * ramp(t, 0.5, OPEN) : 0;
    const x = x0 + rattle, y = y0 + 6 * near;
    const lid = t < CLOSE ? outExpo(ramp(t, OPEN, OPEN + 0.5)) : 1 - ramp(t, CLOSE, SLAM) ** 2.4; // 0 shut, 1 open
    const party = t < NOTICE ? lid : 0;
    // the light of the room, thrown up out of the cup across the night
    if (party > 0) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + Math.sin(t * 2 + i) * 0.25 + t * 0.35, w = 0.09 + 0.03 * Math.sin(t * 5 + i), L = Math.max(b.W, 520) * 0.85;
        const down = Math.max(0, Math.sin(a)); // dimmer towards the names
        const beam = g.createRadialGradient(0, 0, CUP * S, 0, 0, L); beam.addColorStop(0, PARTY[(i + Math.floor(t * 2)) % 5]); beam.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = party * (0.5 - 0.34 * down) * (0.65 + 0.35 * Math.exp(-(t % 1) * 4)); g.fillStyle = beam;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(L * Math.cos(a - w), L * Math.sin(a - w)); g.lineTo(L * Math.cos(a + w), L * Math.sin(a + w)); g.fill();
      }
      g.restore();
    }
    // the cup: flat shadow, handle, wall. Lifted, its shadow falls further away.
    const sh = S * (0.0066 + 0.035 * near), handle = (dx: number, dy: number, c: string) => { g.save(); g.translate(x + dx, y + dy); g.rotate(AXIS); g.fillStyle = c; g.beginPath(); g.roundRect(S * (640 / 3000), S * (-62 / 3000), S * 0.12, S * (124 / 3000), S * (62 / 3000)); g.fill(); g.restore(); };
    const dark = near > 0.02 ? 'rgba(40,34,30,.28)' : '#e8e2d5';
    handle(sh * 0.7, sh, dark); disc(g, x + sh * 0.7, y + sh, CUP * S, dark);
    handle(0, 0, '#fffefb'); disc(g, x, y, CUP * S, '#fffefb');
    const R = COFFEE * S;
    if (lid > 0.001) {
      sg.clearRect(0, 0, RS * 2, RS * 2); room(sg, RS, t);
      g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); g.imageSmoothingEnabled = false;
      g.drawImage(small, x - R, y - R, 2 * R, 2 * R); g.imageSmoothingEnabled = true;
      // the wall of the cup going down
      const wall = g.createRadialGradient(x, y, R * 0.86, x, y, R); wall.addColorStop(0, 'rgba(8,4,18,0)'); wall.addColorStop(1, 'rgba(8,4,18,.85)'); g.fillStyle = wall; g.fillRect(x - R, y - R, 2 * R, 2 * R);
      g.restore();
    }
    // the lid: the coffee itself, hinged opposite the handle
    const turn = lid * 1.98, c = Math.cos(turn), rise = Math.sin(turn);
    g.save(); g.translate(x, y); g.rotate(AXIS); g.translate(-R, 0);
    const deep = R * 0.13 * rise, grow = 1 + 0.16 * rise;
    if (lid > 0.001) {
      for (let i = 6; i >= 0; i--) { g.save(); g.translate(-deep * (i / 6), 0); g.scale(c, grow); disc(g, R, 0, R, i ? '#120a06' : '#24150d'); g.restore(); }
      if (c < 0) { g.save(); g.scale(c, grow); disc(g, R, 0, R * 0.99, '#3a2416'); disc(g, R, 0, R * 0.86, '#2a1a10'); g.restore(); }
    }
    if (c > 0) { g.save(); g.scale(c, grow); g.translate(R, 0); g.rotate(-AXIS); coffee(g, R); g.restore(); }
    g.restore();
    // muffled kicks before, and the thud of the lid after: rings on the coffee and out over the sea
    const kicks = [[0.02, 0.8], [SLAM, 1.5]];
    for (const [at, far] of kicks) { const a = (t - at) / far; if (a <= 0 || a >= 1) continue;
      const wide = at === SLAM; g.save(); if (!wide) { g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); }
      for (const d of [0, 0.16]) { const u = a - d; if (u <= 0) continue; g.globalAlpha = (1 - a) * (d ? 0.4 : 0.9); g.strokeStyle = '#cfeaff'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y, wide ? CUP * S + outExpo(u) * s * 0.9 : u * R * 1.2, 0, TAU); g.stroke(); }
      g.restore(); }
    rest(ctx.cover, t < 0.95 ? 1 - ramp(t, 0.35, 0.95) : ramp(t, 4.2, 4.9)); // gone while the lid is open
  });
}

export function trace(ctx: GlitchContext) {
  // somebody is still looking
  traceSvg(ctx, '044', '<g transform="translate(560 512)"><ellipse cx="-13" rx="10" ry="13" fill="#fff"/><ellipse cx="13" rx="10" ry="13" fill="#fff"/><circle cx="-11" cy="-2" r="5" fill="#07060d"/><circle cx="15" cy="-2" r="5" fill="#07060d"/></g>');
}
