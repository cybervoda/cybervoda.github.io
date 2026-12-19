import type { GlitchRecord } from '../lib/tracks';

/** What the loader decided for this visit: play the Glitch, show only its still trace, or nothing. */
export type GlitchMode = 'play' | 'trace' | 'off';

/** What a Glitch may draw on and how long it may take. */
export type GlitchContext = {
  /** The cover box, [data-cover]. Anything `play` adds here is removed when the play ends. */
  cover: HTMLElement;
  /** The full-page layer behind the content that ignores touches, [data-glitch-layer]. Emptied when the play ends. */
  layer: HTMLElement;
  bpm: number;
  /** Length of one beat in milliseconds. */
  beatMs: number;
  /** Aborts when the play must stop: at the 2.5 s cap, or once the play has ended. */
  signal: AbortSignal;
};

/**
 * A Glitch is one folder, src/glitches/<slug>/, named by its Track's slug. Its index.ts exports this shape; beside it,
 * Pre.astro renders the opening state shown inside [data-cover] before the Glitch starts. No words, no sound.
 */
export type GlitchModule = {
  record: GlitchRecord;
  /** One bar of the Track. Resolves when done; may reject. Cut off at 2.5 s whatever it does. */
  play(ctx: GlitchContext): Promise<void>;
  /** Draws the small still trace into ctx.cover. Called again after every replay, so it must not draw twice. */
  trace(ctx: GlitchContext): void;
};
