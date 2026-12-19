// The 044 cover, redrawn: the cup, the saucer, the paper and the three coffee rings, in the cover's own 3000 x 3000
// units. Every shape and number is copied from the cover's SVG source and the script that generates it
// (music project: tracks/044/cover/cybervoda-044-cover-ripple.svg and ripple-main.py), so the Glitch's last frame
// is the released cover.

/** The cover's side in its own units; every SVG here uses viewBox="0 0 SIZE SIZE". */
export const SIZE = 3000;

// Colours sampled from the cover artwork. They are the cover's own colours, not theme colours: the cover is the only
// warm thing on a page, and these must match the released image exactly.
export const PAPER = '#f3f0e8';
export const SHADOW = '#e8e2d5';
export const SAUCER = '#f8f6f1';
export const CUP = '#fffefb';
export const COFFEE = '#2a1a10';
export const COFFEE_DEEP = '#150c07';
export const CREST = '#5e3f2b';
export const GLINT_HALO = '#bfe6ff';
export const GLINT_CORE = '#f6fbff';
export const INK = '#14181d';
export const INK_MUTED = '#585d63';

/** Centre of the cup, saucer and coffee. */
export const CX = 1500;
export const CY = 1330;
export const SAUCER_R = 1040;
export const CUP_R = 700;
export const COFFEE_R = 600;
/** The flat offset shadow under saucer, cup and handle (light from the upper left). */
export const SHADOW_DX = 16;
export const SHADOW_DY = 24;
/** The handle: a rounded bar from the cup's rim, turned toward the upper right ("the next room"). */
export const HANDLE = { angle: -38, x: CUP_R - 60, y: -62, width: 360, height: 124, rx: 62 } as const;
/** The cup wall shades a crescent of the coffee on the upper left: the coffee outside a disc shifted down-right. */
export const CRESCENT_D =
  `M${CX - COFFEE_R},${CY} a${COFFEE_R},${COFFEE_R} 0 1,0 ${2 * COFFEE_R},0 a${COFFEE_R},${COFFEE_R} 0 1,0 ${-2 * COFFEE_R},0 Z ` +
  `M${CX + 46 * 0.6 - COFFEE_R},${CY + 46 * 0.8} a${COFFEE_R},${COFFEE_R} 0 1,1 ${2 * COFFEE_R},0 a${COFFEE_R},${COFFEE_R} 0 1,1 ${-2 * COFFEE_R},0 Z`;
export const CRESCENT_OPACITY = 0.6;

/** The cover's lettering, "cybervoda" and "044" in JetBrains Mono 92, as outlines so no font is needed. */
export const LETTERING = [
  { d: 'M228.3 2760.9Q219.1 2760.9 213.6 2755.8Q208.1 2750.6 208.1 2741.6V2727.8Q208.1 2718.8 213.6 2713.6Q219.1 2708.5 228.3 2708.5Q237.1 2708.5 242.5 2713.2Q247.8 2717.9 248.1 2726H239.8Q239.6 2721.1 236.5 2718.5Q233.5 2715.8 228.3 2715.8Q222.9 2715.8 219.6 2718.9Q216.4 2722 216.4 2727.7V2741.6Q216.4 2747.3 219.6 2750.4Q222.9 2753.6 228.3 2753.6Q233.5 2753.6 236.5 2750.9Q239.6 2748.2 239.8 2743.4H248.1Q247.8 2751.5 242.5 2756.2Q237.1 2760.9 228.3 2760.9ZM271.6 2776.6 279 2756.9 260.2 2709.4H269.1L281.1 2740.7Q281.8 2742.5 282.4 2744.5Q283.1 2746.6 283.4 2748Q283.6 2746.6 284.3 2744.5Q284.9 2742.5 285.6 2740.7L296.7 2709.4H305.4L280.2 2776.6ZM340.9 2760.9Q335.2 2760.9 331.6 2758.1Q327.9 2755.3 327.2 2750.3H327.1V2760H318.9V2692.8H327.1V2707.6L327 2719.1H327.1Q327.8 2714.2 331.5 2711.3Q335.2 2708.5 340.9 2708.5Q348.6 2708.5 353.1 2713.5Q357.6 2718.6 357.6 2727.3V2742.2Q357.6 2750.8 353.1 2755.9Q348.6 2760.9 340.9 2760.9ZM338.2 2753.7Q343.4 2753.7 346.4 2751Q349.3 2748.2 349.3 2742.1V2727.3Q349.3 2721.1 346.4 2718.4Q343.4 2715.7 338.2 2715.7Q333.1 2715.7 330.1 2718.9Q327.1 2722.1 327.1 2727.8V2741.6Q327.1 2747.3 330.1 2750.5Q333.1 2753.7 338.2 2753.7ZM393.2 2760.9Q384.3 2760.9 378.8 2755.5Q373.3 2750.2 373.3 2740.7V2728.7Q373.3 2719.2 378.8 2713.9Q384.3 2708.5 393.2 2708.5Q399.2 2708.5 403.6 2710.9Q408.1 2713.3 410.6 2717.6Q413.1 2721.9 413.1 2727.8V2736.8H381.4V2741.6Q381.4 2747.2 384.6 2750.5Q387.9 2753.7 393.2 2753.7Q397.8 2753.7 400.8 2751.9Q403.8 2750.2 404.4 2747.1H412.7Q411.9 2753.5 406.5 2757.2Q401.2 2760.9 393.2 2760.9ZM381.4 2730.4H405V2727.8Q405 2721.8 401.9 2718.6Q398.8 2715.3 393.2 2715.3Q387.6 2715.3 384.5 2718.6Q381.4 2721.8 381.4 2727.8ZM431.1 2760V2709.4H439.4V2719.1H439.6Q440.2 2714.2 443.7 2711.3Q447.2 2708.5 453.1 2708.5Q461 2708.5 465.3 2713.2Q469.6 2718 469.6 2726.7V2731H461.3V2726.7Q461.3 2715.7 450.5 2715.7Q445.1 2715.7 442.2 2718.8Q439.4 2721.9 439.4 2727.8V2760ZM498.2 2760 481 2709.4H489.9L500.9 2743.4Q501.9 2746.5 502.7 2749.3Q503.4 2752.1 503.8 2753.7Q504.2 2752.1 504.9 2749.3Q505.5 2746.5 506.5 2743.4L517.5 2709.4H526.2L509 2760ZM558.8 2760.7Q549.7 2760.7 544.3 2755.4Q538.9 2750.1 538.9 2740.5V2728.9Q538.9 2719.2 544.3 2714Q549.6 2708.7 558.8 2708.7Q568 2708.7 573.3 2714Q578.7 2719.2 578.7 2728.9V2740.5Q578.7 2750.1 573.3 2755.4Q567.9 2760.7 558.8 2760.7ZM558.8 2753.4Q564.2 2753.4 567.3 2750.3Q570.4 2747.3 570.4 2741.4V2728Q570.4 2722.1 567.3 2719.1Q564.2 2716 558.8 2716Q553.5 2716 550.3 2719.1Q547.2 2722.1 547.2 2728V2741.4Q547.2 2747.3 550.3 2750.3Q553.5 2753.4 558.8 2753.4ZM611.1 2760.9Q603.5 2760.9 599 2755.9Q594.4 2750.8 594.4 2742.2V2727.3Q594.4 2718.6 598.9 2713.5Q603.4 2708.5 611.1 2708.5Q616.8 2708.5 620.5 2711.3Q624.2 2714.2 624.9 2719.1H625L624.9 2707.6V2692.8H633.1V2760H624.9V2750.3H624.8Q624.1 2755.3 620.4 2758.1Q616.8 2760.9 611.1 2760.9ZM613.8 2753.7Q619 2753.7 621.9 2750.5Q624.9 2747.3 624.9 2741.6V2727.8Q624.9 2722.1 621.9 2718.9Q619 2715.7 613.8 2715.7Q608.6 2715.7 605.6 2718.4Q602.7 2721.1 602.7 2727.3V2742.1Q602.7 2748.2 605.6 2751Q608.6 2753.7 613.8 2753.7ZM664.8 2760.9Q657 2760.9 652.4 2756.6Q647.8 2752.2 647.8 2745.1Q647.8 2740.4 649.9 2736.9Q652 2733.4 655.8 2731.4Q659.5 2729.5 664.4 2729.5H680.1V2725.5Q680.1 2715.7 669.3 2715.7Q664.5 2715.7 661.6 2717.4Q658.6 2719.2 658.4 2722.3H650.2Q650.6 2716.3 655.7 2712.4Q660.8 2708.5 669.3 2708.5Q678.5 2708.5 683.4 2712.9Q688.3 2717.3 688.3 2725.2V2760H680.1V2750.8H680Q679.2 2755.5 675.3 2758.2Q671.3 2760.9 664.8 2760.9ZM666.8 2753.9Q672.9 2753.9 676.5 2751Q680.1 2748 680.1 2743V2735.9H665.3Q661.3 2735.9 658.8 2738.3Q656.2 2740.8 656.2 2744.8Q656.2 2749.1 659 2751.5Q661.8 2753.9 666.8 2753.9Z', fill: INK },
  { d: 'M227.6 2860.9Q218.3 2860.9 212.8 2855.5Q207.4 2850.2 207.4 2841.1V2811.7Q207.4 2802.7 212.8 2797.3Q218.3 2791.9 227.6 2791.9Q236.9 2791.9 242.4 2797.3Q247.8 2802.7 247.8 2811.7V2841.1Q247.8 2847.1 245.4 2851.6Q242.9 2856 238.3 2858.5Q233.8 2860.9 227.6 2860.9ZM227.6 2853.8Q233.1 2853.8 236.5 2850.3Q239.8 2846.8 239.8 2841.1V2811.7Q239.8 2806.1 236.5 2802.5Q233.1 2799 227.6 2799Q222.1 2799 218.7 2802.5Q215.4 2806.1 215.4 2811.7V2841.1Q215.4 2846.8 218.7 2850.3Q222.1 2853.8 227.6 2853.8ZM227.6 2831.5Q225.1 2831.5 223.6 2830.1Q222.1 2828.7 222.1 2826.1Q222.1 2823.7 223.6 2822.3Q225.1 2821 227.6 2821Q230.1 2821 231.6 2822.3Q233.1 2823.7 233.1 2826.1Q233.1 2828.7 231.6 2830.1Q230.1 2831.5 227.6 2831.5ZM292 2860V2845.3H261.6V2832.3L286.1 2792.8H295.5L269.9 2834.1V2837.7H292V2821.4H300.3V2860ZM347.2 2860V2845.3H316.8V2832.3L341.3 2792.8H350.7L325.1 2834.1V2837.7H347.2V2821.4H355.5V2860Z', fill: INK_MUTED },
] as const;

/** Where the rings start: a little above the cup's centre, toward the handle (the mask's bridge of the nose). */
export const RING_X = CX + 20;
export const RING_Y = CY - 45;
/** The rings' radii on the released cover, in birth order: the first ring born has travelled furthest. */
export const RING_RADII = [490, 320, 145];

/** A ring's strength by how far it has travelled: 1 up to 145, then falling to 0.74 at 320 and 0.50 at 490. */
export function ringAmplitude(r: number): number {
  if (r <= 145) return 1;
  if (r <= 320) return 1 - (0.26 * (r - 145)) / 175;
  return 0.74 - (0.24 * (Math.min(r, 490) - 320)) / 170;
}

/** A number as the cover's SVG writes it: one decimal. */
export const fmt = (v: number) => v.toFixed(1);
const f = fmt;

export type Sliver = { d: string; fill: string; opacity: number };

/** A tapered glint along a ring at radius r: thickest in the middle of its arc, sharp at both ends. */
function sliver(r: number, mid: number, span: number, hw: number, fill: string, opacity: number): Sliver {
  const n = 48;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = ((mid - span / 2 + span * t) * Math.PI) / 180;
    const h = hw * Math.sin(Math.PI * t) ** 0.9;
    const ro = r + h;
    const ri = Math.max(0, r - h);
    outer.push(`${f(RING_X + ro * Math.cos(a))},${f(RING_Y + ro * Math.sin(a))}`);
    inner.push(`${f(RING_X + ri * Math.cos(a))},${f(RING_Y + ri * Math.sin(a))}`);
  }
  return { d: `M${outer.concat(inner.reverse()).join(' L')} Z`, fill, opacity };
}

/** A glint in cold blue-white, like the strip lights on the mask: a soft halo, a body and a near-white core. */
export function glint(r: number, mid: number, span: number, w: number, peak: number): Sliver[] {
  return [
    sliver(r, mid, span * 1.2, w * 1.6, GLINT_HALO, 0.22 * peak),
    sliver(r, mid, span, w * 0.95, GLINT_HALO, 0.7 * peak),
    sliver(r, mid, span * 0.8, w * 0.5, GLINT_CORE, Math.min(1, peak)),
  ];
}

export type RingShape = {
  /** The darker water just inside the crest. */
  trough: { r: number; width: number; opacity: number };
  /** The crest line, lit along the light's direction by a gradient from (x1, y1) to (x2, y2). */
  crest: { r: number; width: number; x1: number; y1: number; x2: number; y2: number; stops: [number, number, number] };
  /** Six slivers: the long glint up-left, then the short one down-right. */
  glints: Sliver[];
};

/** One ring at radius r, drawn as the cover draws it; at the cover's radii the result is the cover's ring. */
export function ringShape(r: number): RingShape {
  const A = ringAmplitude(r);
  const w = 8 + 14 * A;
  const g = w * (0.7 + (0.5 * r) / 540);
  const ux = -0.6 * r;
  const uy = -0.8 * r;
  const k = 0.75 + 0.25 * A;
  return {
    trough: { r: Math.max(0, r - w * 0.9), width: w, opacity: 0.15 + 0.25 * A },
    crest: {
      r,
      width: w * 0.6,
      x1: RING_X + ux,
      y1: RING_Y + uy,
      x2: RING_X - ux,
      y2: RING_Y - uy,
      stops: [0.55 + 0.4 * A, 0.12 + 0.1 * A, 0.45 + 0.35 * A],
    },
    glints: [...glint(r, -128, 72 * k, g * 0.95, k), ...glint(r, 52, 32 * k, g * 0.7, 0.5 + 0.35 * A)],
  };
}
