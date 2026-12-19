// Beat rings: on every beat of a Track a thin glowing ring leaves the point where its cover meets the water,
// spreads and fades. Four rings, one beat apart, each living four beats, so one is born on every beat.
// Only transform and opacity animate (see rings.css); the tempo is set here, so a new Track needs no CSS change.

const RINGS = 4;

/** Length of one beat in milliseconds. */
export function beatMs(bpm: number): number {
  return 60000 / bpm;
}

/** Seconds as CSS time, rounded so the browser reports the same value back. */
const seconds = (ms: number) => `${Number((ms / 1000).toFixed(5))}s`;

/**
 * Adds the rings to `origin` (the empty [data-waterline] point) and returns a function that removes them.
 * With reduced motion the water stays still: nothing is added and the returned function does nothing.
 */
export function startRings(origin: HTMLElement, bpm: number): () => void {
  if (!(bpm > 0) || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const beat = beatMs(bpm);
  const pond = document.createElement('span');
  pond.className = 'rings';
  pond.dataset.rings = '';
  pond.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < RINGS; i++) {
    const ring = document.createElement('span');
    ring.className = 'ring';
    ring.style.animationDuration = seconds(beat * RINGS);
    ring.style.animationDelay = seconds(beat * i);
    pond.append(ring);
  }
  origin.append(pond);
  return () => pond.remove();
}

/**
 * On a Track page: writes the widest platform name's text width (the names behind "more" included) onto <html> as
 * --names-w, so the rings' mask dims only the names' column (rings.css).
 */
export function markNamesWidth(doc: Document = document): void {
  let widest = 0;
  for (const name of doc.querySelectorAll('a[data-platform]')) {
    const range = doc.createRange();
    range.selectNodeContents(name);
    widest = Math.max(widest, range.getBoundingClientRect().width);
  }
  if (widest > 0) doc.documentElement.style.setProperty('--names-w', `${Math.ceil(widest)}px`);
}
