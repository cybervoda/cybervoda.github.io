// Inlined in <head> on Track pages that have a Glitch; runs before first paint. It marks <html> with data-glitch so
// CSS shows the Glitch's opening state (pre) or the released cover (trace, off) from the first frame.
// The rules copy decide() in decide.ts: a unit test runs both against the same table. Plain ES5, no imports.
// If the page's module script never runs (flaky network, blocked file, no module support), a fallback timer releases
// the cover: still "pre" after FALLBACK_MS, it becomes "trace". The loader cancels the timer as soon as it starts.
(function () {
  var root = document.documentElement;
  var mode = 'off';
  try {
    var param = new URLSearchParams(location.search).get('glitch');
    var hasGlitch = root.getAttribute('data-glitch-live') === 'true' || param === 'play';
    var visited = false;
    try {
      visited = localStorage.getItem('cv:glitch:' + root.getAttribute('data-track')) === '1';
    } catch (e) {}
    var reducedMotion = false;
    try {
      reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {}
    if (!hasGlitch || param === 'off') mode = 'off';
    else if (reducedMotion) mode = 'trace';
    else if (param === 'play' || !visited) mode = 'pre';
    else mode = 'trace';
  } catch (e) {}
  root.setAttribute('data-glitch', mode);
  if (mode !== 'pre') return;
  try {
    // Longer than the loader's 1.5 s load race plus its 2.5 s play cap, with a margin.
    var FALLBACK_MS = 4500;
    var fallback = { fired: false, timer: 0 };
    fallback.timer = setTimeout(function () {
      if (root.getAttribute('data-glitch') !== 'pre') return;
      fallback.fired = true;
      root.setAttribute('data-glitch', 'trace');
    }, FALLBACK_MS);
    window.cvGlitchFallback = fallback;
  } catch (e) {}
})();
