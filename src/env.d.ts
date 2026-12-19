/** True in dev and in builds made with PLAYWRIGHT=1: the test-only _demo Glitch and its Track page exist. */
declare const __CV_GLITCH_DEMO__: boolean;

interface Window {
  /** Set by prepaint.inline.js on a first visit: its fallback timer, and whether it fired before the loader started. */
  cvGlitchFallback?: { fired: boolean; timer: number };
}
