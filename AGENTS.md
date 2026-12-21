# AGENTS.md

Rules for anyone, human or agent, changing this repo.

## Read first

Read `PRODUCT.md` and the spec (`docs/superpowers/specs/2026-12-19-cybervoda-site-design.md`) before any change.

## Public repo: no personal data

This repo is public. No file, image or commit message may hold personal data:

1. No real name. The artist is only ever `cybervoda`.
2. No city or other location.
3. No private story: nothing about the artist's life beyond what a Track's public data says.
4. Look at every image before committing it, and check that it carries no personal metadata.
5. Commits use the identity `cybervoda <cybervoda@users.noreply.github.com>`.

## Terms

1. **Track**: one released song. Its data lives in `src/data/tracks/<slug>.json`.
2. **Track page**: the page for one Track, at `/<slug>/`.
3. **Glitch**: the one visual event unique to a Track that plays on its Track page.
4. **Mix**: one long DJ mix on YouTube. Its data lives in `src/data/mixes/<slug>.json`; its page is at `/<slug>/`, and all Mixes are listed at `/mixes/`.
5. The artist name is always lowercase: `cybervoda`. The site language is English.

## Adding a Track

Adding a Track is one JSON file plus one cover:

1. `src/data/tracks/<slug>.json` with `slug` (same as the file name), `title`, `released` (`YYYY-MM-DD`), `bpm`, `cover`, `platforms` (https links) and, if there is one, `video`.
2. `public/covers/<slug>.jpg`, 1200 x 1200 px.

Run `npm test` afterwards: a bad Track file fails with its file name.

## Glitches

1. A Track's Glitch is described by its `glitch` record in the Track file (`name`, `fact`, `mechanism`, `material`, `trace`, `date`) and built in `src/glitches/<slug>/`.
2. `glitchLive` in the Track file decides whether it plays for visitors. Never set `glitchLive: true` without the artist's approval on their phone.
3. Until then, preview it on the Track page with `?glitch=play` (for example `/044/?glitch=play`).
