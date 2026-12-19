// Counting with GoatCounter: no cookies, and nothing here ever holds a visitor back from leaving for a platform.
// Counted: the page view (GoatCounter's own automatic count, with the `s` source tag as its referrer, set by the
// head script in Sea.astro), a tap on each platform name, "more", the video, a Glitch play and a Glitch replay.
// A tap on a home cover is just a page view of the Track page; socials are not counted.

/** The allowed shape of the `s` source tag. Sea.astro's head script uses this same pattern. */
export const SOURCE_TAG = /^[a-z0-9-]{1,24}$/;

/** The `s` parameter of a query string, if it is lowercase letters, digits and `-`, at most 24 characters. */
export function sourceTag(search: string): string | undefined {
  const s = new URLSearchParams(search).get('s');
  return s !== null && SOURCE_TAG.test(s) ? s : undefined;
}

/** Where Sea.astro's head script keeps the tag for this tab, so it follows the visitor from the home to a Track page. */
export const SOURCE_KEY = 'cv:s';

/** The tag of this visit: from the address if it has a clean one, otherwise the one remembered for this tab. */
export function visitSource(search: string): string | undefined {
  const fromUrl = sourceTag(search);
  if (fromUrl) return fromUrl;
  try {
    const kept = globalThis.sessionStorage?.getItem(SOURCE_KEY);
    return kept && SOURCE_TAG.test(kept) ? kept : undefined;
  } catch {
    return undefined;
  }
}

/** A repeat of the same event within this time is one action (a double tap in an in-app browser), counted once. */
export const REPEAT_MS = 1500;

let last: { event: string; at: number } | undefined;

/** Sends one event. A missing, blocked or failing counter is a silent no-op. */
export function count(event: string): void {
  const counter = (globalThis as { goatcounter?: { count?: (vars: object) => void } }).goatcounter;
  if (typeof counter?.count !== 'function') return;
  const now = Date.now();
  if (last && last.event === event && now - last.at >= 0 && now - last.at < REPEAT_MS) return;
  last = { event, at: now };
  try {
    counter.count({ path: event, title: event, event: true, referrer: visitSource(globalThis.location?.search ?? '') });
  } catch {
    // Counting must never break the page.
  }
}

/** Listens for the counted taps on a Track page. Nothing is prevented, so every link behaves as a normal link. */
export function startCounting(doc: Document = document): void {
  const slug = doc.documentElement.dataset.track;
  if (!slug) return;

  // `click` covers touch, mouse, keyboard and modifier clicks; `auxclick` covers the middle button.
  const onPlatform = (e: MouseEvent) => {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[data-platform]');
    if (link) count(`play/${slug}/${link.dataset.platform}`);
  };
  doc.addEventListener('click', onPlatform, { capture: true });
  doc.addEventListener('auxclick', onPlatform, { capture: true });

  const events: Record<string, string> = {
    'cv:more': 'more',
    'cv:video': 'video',
    'cv:glitch-play': 'glitch-play',
    'cv:glitch-replay': 'glitch-replay',
  };
  for (const [type, name] of Object.entries(events)) doc.addEventListener(type, () => count(`${name}/${slug}`));
}
