// @ts-check
import { defineConfig } from 'astro/config';

/**
 * The test-only _demo Glitch and its fixture Track page /_demo/ exist only in dev and in builds made with
 * PLAYWRIGHT=1. Elsewhere the page is never routed and __CV_GLITCH_DEMO__ is false, so the loader's import of the
 * _demo module is dead code and no _demo file reaches the production build.
 * @returns {import('astro').AstroIntegration}
 */
function glitchDemo() {
  return {
    name: 'cv-glitch-demo',
    hooks: {
      'astro:config:setup': ({ command, injectRoute, updateConfig }) => {
        const on = command === 'dev' || process.env.PLAYWRIGHT === '1';
        updateConfig({ vite: { define: { __CV_GLITCH_DEMO__: JSON.stringify(on) } } });
        if (on) injectRoute({ pattern: '/_demo', entrypoint: './src/glitches/_demo/Page.astro' });
      },
    },
  };
}

/**
 * Each Glitch's code is its own chunk, served from /_astro/glitches/<slug>.<hash>.js, so it can be found (and, in
 * tests, held back) by URL. Only the browser build is renamed; every other chunk keeps Astro's own name.
 * @returns {import('vite').Plugin}
 */
function glitchChunks() {
  let ssr = false;
  return {
    name: 'cv-glitch-chunks',
    apply: 'build',
    configResolved(config) {
      ssr = Boolean(config.build.ssr);
    },
    outputOptions(output) {
      if (ssr) return null;
      const fallback = output.chunkFileNames ?? '_astro/[name].[hash].js';
      return {
        ...output,
        chunkFileNames(chunk) {
          const glitch = chunk.facadeModuleId?.match(/\/src\/glitches\/([^/]+)\/index\.ts$/);
          if (glitch) return `_astro/glitches/${glitch[1]}.[hash].js`;
          return typeof fallback === 'function' ? fallback(chunk) : fallback;
        },
      };
    },
  };
}

export default defineConfig({
  site: 'https://cybervoda.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [glitchDemo()],
  vite: { plugins: [glitchChunks()] },
});
