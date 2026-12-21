# cybervoda.github.io

The music site of the artist cybervoda: one page per released Track with links to every platform it is on, and a home with the catalog and the socials. Static pages built with [Astro](https://astro.build), published to GitHub Pages at https://cybervoda.github.io.

Product rules are in `PRODUCT.md`, rules for changing this repo in `AGENTS.md`, the design in `docs/superpowers/specs/`.

## Run it

Needs the Node version in `.nvmrc`.

```sh
npm install
npm run dev          # http://localhost:4321
npm test             # unit tests, including two real builds
npm run test:e2e     # Playwright (first time: npx playwright install chromium webkit)
npm run check        # unit tests, then Playwright, then the public-safety check
```

## Add a Track

One data file and one cover image:

1. `src/data/tracks/<slug>.json`:
   1. `slug`: same as the file name; the page is served at `/<slug>/`.
   2. `title`.
   3. `released`: `YYYY-MM-DD`.
   4. `bpm`: a positive number.
   5. `cover`: `/covers/<slug>.jpg`.
   6. `platforms`: `https` links, keyed by `spotify`, `youtubeMusic`, `appleMusic`, `deezer`, `tidal`, `amazonMusic`, `pandora`; at least one.
   7. `video` (optional): `{ "youtubeId": "...", "public": false }`; shown only once `public` is `true`.
   8. `glitch` and `glitchLive` (optional): see below.
2. `public/covers/<slug>.jpg`, 1200 x 1200 px, with no personal metadata.

Run `npm test`: a bad Track file fails with its file name.

## Add a Mix

A Mix is a long DJ mix that lives on YouTube. It is listed at `/mixes/` (the home's "tracks · mixes" words switch between `/` and `/mixes/`) and gets its own page at `/<slug>/`. One data file and one picture:

1. `src/data/mixes/<slug>.json`:
   1. `slug`: same as the file name; it must not be a Track's slug or `mixes`.
   2. `title`, `released` (`YYYY-MM-DD`), `bpm` (the rings pulse at half of it), `minutes`.
   3. `youtubeId`: the 11-character id of the public video.
   4. `cover`: `/mixes/<slug>.jpg`.
   5. `chapters`: `[{ "at": "mm:ss", "title": "..." }]`, from `00:00`, in order. Each chapter links to YouTube at its minute.
2. `public/mixes/<slug>.jpg`, 1280 x 720 px, with no personal metadata and no text burned in (not the YouTube thumbnail).

Run `npm test`: a bad Mix file fails with its file name.

## Add a Glitch

A Glitch is the one visual event unique to a Track that plays on its Track page.

1. Add a `glitch` record to the Track file: `name`, `fact`, `mechanism`, `material`, `trace`, `date`. It is never shown on a page.
2. Build it as one folder, `src/glitches/<slug>/`, with `index.ts` (exports `record`, `play`, `trace`; see `src/glitches/types.ts`) and `Pre.astro` (its opening state). At most 15 KB of code compressed; the unit tests check this.
3. Preview it on the Track page with `?glitch=play` (for example `/044/?glitch=play`). Until it is approved it plays only there.
4. The artist approves it on his phone. Then set `"glitchLive": true` in the Track file to release it.

## Publish

Every push to `main` runs `.github/workflows/deploy.yml`: install, unit tests, Playwright, the public-safety check, a clean production build, then deploy to GitHub Pages.

This repo is public. Before a push, `npm run check:public` compares every tracked file, file name and commit on the branch with `.personal-words`, a local word list that is never committed. Without that file it fails, except in CI (where `CI` is set), where it passes with a notice.

Run `npm run install-hooks` once after cloning: it adds a git `pre-push` hook that runs the check before every push.
