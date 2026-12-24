---
name: Night Sea
description: The artist's share link for music, drawn as one night sea; warm covers on cold water, plain names to tap.
colors:
  sky: "#050a1e"
  horizon: "#0a1c58"
  sky-dim: "rgba(3, 6, 22, 0.35)"
  sky-clear: "rgba(3, 6, 22, 0)"
  water-top: "#0a1c58"
  water-deep: "#040b26"
  water-night: "#030616"
  silver: "#c7d6ff"
  glow: "rgba(110, 165, 255, 0.6)"
  text-bright: "#ffffff"
  text: "#eef3ff"
  text-2: "#dbe7ff"
  text-3: "#c2d3fb"
  text-dim: "#9db2e6"
  accent: "#9fd8ff"
  selection: "rgba(110, 165, 255, 0.45)"
  ring: "#cfeaff"
  ring-glow: "rgba(140, 215, 255, 0.9)"
  ring-glow-inner: "rgba(140, 215, 255, 0.5)"
typography:
  artist-name:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(28px, 9.2vw, 36px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.3em"
  track-title:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(28px, 8.7vw, 34px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.3em"
  platform-1:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(30px, 9.8vw, 38px)"
    fontWeight: 700
    lineHeight: 1
  platform-2:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(27px, 8.8vw, 34px)"
    fontWeight: 700
    lineHeight: 1
  platform-3:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(25px, 8vw, 31px)"
    fontWeight: 700
    lineHeight: 1
  platform-more:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(22px, 7vw, 26px)"
    fontWeight: 700
    lineHeight: 1
  cover-caption:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(20px, 6.2vw, 24px)"
    fontWeight: 700
    lineHeight: 1
  mix-title:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "clamp(26px, 7.6vw, 32px)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "0.2em"
  shelf:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
  liner-note:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.04em"
  liner-time:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.3
  video-link:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.06em"
  label:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    letterSpacing: "0.2em"
  brand:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.34em"
spacing:
  tap-min: "48px"
  social-tap-min: "44px"
  cover-top: "104px"
  track-column: "460px"
  home-column: "420px"
components:
  platform-name-1:
    textColor: "{colors.text}"
    typography: "{typography.platform-1}"
    height: "{spacing.tap-min}"
  platform-name-2:
    textColor: "{colors.text-2}"
    typography: "{typography.platform-2}"
    height: "{spacing.tap-min}"
  platform-name-3:
    textColor: "{colors.text-3}"
    typography: "{typography.platform-3}"
    height: "{spacing.tap-min}"
  platform-name-hover:
    textColor: "{colors.text-bright}"
  more:
    textColor: "{colors.text-3}"
    typography: "{typography.platform-more}"
  video-link:
    textColor: "{colors.text-dim}"
    typography: "{typography.video-link}"
    height: "{spacing.tap-min}"
  social-link:
    textColor: "{colors.text-dim}"
    typography: "{typography.label}"
    height: "{spacing.social-tap-min}"
  brand-link:
    textColor: "{colors.silver}"
    typography: "{typography.brand}"
---

# Design System: Night Sea

## Overview

**Creative North Star: "The Night Sea"**

Every page is the same night sea, taken from the artist's banner: a dark sky at the top, the low-poly sea at the horizon, then drawn water that deepens to near black at the foot of the page. The artist chose it in his own words: "i like night sea everywhere... lets use it for website". The light is cool silver-blue. The only warm things on a page are the covers, which are shown as released objects resting on the water, never as the base of the look.

The page exists to get a visitor to press play. The platform names are large plain words in one centred column; nothing is drawn around them and nothing passes over them. Life on the page comes from two things only: beat rings that leave each cover at its Track's tempo, and on a Track page the Glitch, one short visual surprise drawn from that Track's cover. PS2 character means hard pixels and scanlines, never soft glass.

Rejected by the artist: a paper-coloured site built from the covers ("i dont want to make design system all around paper because of the covers"), a different world per page, button shapes ("i dont like buttons"), the mask or any avatar, fixed rings on the water.

**Key Characteristics:**

1. One world on every page; a page changes only where its cover meets the water (`--waterline`).
2. Cold ground, warm covers.
3. Words as targets: platform names are text, ranked by size and light.
4. Motion is tempo made visible: rings on the beat, a Glitch of a few beats. No sound anywhere.
5. Lowercase artist name and UI words; platform names keep their own capitals.

## Colors

All colours live in `src/styles/theme.css`; swapping that file re-themes the site (the groundwork for Ukrainian mode). Components use the custom properties, never literal colours.

### The world

1. **Sky** (`--sky`, #050a1e): the night above the banner art; the banner's own top edge is this colour.
2. **Horizon** (`--horizon`, #0a1c58): where the banner sea melts into the drawn water, at the bottom of the sky gradient.
3. **Sky veil** (`--sky-dim` to `--sky-clear`): darkens the top of the sky so the title reads, clear by 60%.
4. **Water** (`--water-top` #0a1c58, `--water-deep` #040b26, `--water-night` #030616): the drawn sea from the waterline down, deep at 70vh and night at 100vh. `--water-night` is also the `html` background and scrollbar track; `--water-deep` is the dark halo under platform names.

### Light and text

1. **Silver** (`--silver`, #c7d6ff): the brand link, socials in the sky, the 404 link home.
2. **Glow** (`--glow`): the cool light around covers and the glowing artist name; also the hover underline colour.
3. **Text ladder** (`--text-bright` #ffffff, `--text` #eef3ff, `--text-2` #dbe7ff, `--text-3` #c2d3fb, `--text-dim` #9db2e6): bright is hover and focus only; text, 2 and 3 step down with the platform names; dim is socials, the video link and the Glitch outline.
4. **Accent** (`--accent`, #9fd8ff): the 2px focus outline, nothing else.
5. **Selection** (`--selection`): text selection.

### Rings

1. **Ring** (`--ring`, #cfeaff) with **ring glow** (`--ring-glow`) outside and **inner glow** (`--ring-glow-inner`) inside: the beat rings only.

### Named Rules

**The Warm Covers Rule.** Nothing warm is drawn by the site. Warm colour on a page comes only from a cover or a Glitch drawn from that cover.

**The One File Rule.** A colour that is not a custom property in `theme.css` does not exist. Glitch modules may use their cover's own colours inside the cover box, because those are the cover's, not the site's; a Glitch that leaves the box draws with its cover's colours and the light of its own scene.

## Typography

**Typeface:** Jost, self-hosted in two weights (500 and 700, `font-display: swap`, 700 preloaded), with Futura, Avenir Next and system-ui behind it (`--font`). The approved sketches used Futura; Jost is the free face of the same geometric character. Base weight is 500.

### Hierarchy

1. **Artist name** (500, clamp(28px, 9.2vw, 36px), tracking 0.3em, `--text`, glow `0 0 22px var(--glow)`): the home's name in the sky.
2. **Track title** (700, clamp(28px, 8.7vw, 34px), tracking 0.3em): above the cover on a Track page, one line, ellipsis if too long.
3. **Platform names** (700, line-height 1): 1st clamp(30px, 9.8vw, 38px) `--text`; 2nd clamp(27px, 8.8vw, 34px) `--text-2`; 3rd clamp(25px, 8vw, 31px) `--text-3`; names behind "more" and "more" itself clamp(22px, 7vw, 26px) `--text-3`.
4. **Cover caption** (700, clamp(20px, 6.2vw, 24px), `--text`): the Track title under each home cover.
5. **Video link** (500, 18px, tracking 0.06em, `--text-dim`).
6. **Mix title** (700, clamp(26px, 7.6vw, 32px), line-height 1.12, tracking 0.2em): above a Mix's picture; up to two balanced lines, since Mix titles are phrases. **Shelf** words (700, 22px, tracking 0.08em): "tracks · mixes". **Liner notes** (500, 15px, `--text-2`) with their times (13px, tabular, `--text-dim`): a Mix's tracklist.
7. **404 message** (500, clamp(18px, 5.4vw, 22px), line-height 1.3, tracking 0.16em, glow).
8. **Label** (500, 14px, tracking 0.2em, `--text-dim`): the socials line; 15px in `--silver` in the home sky and for the 404 link home.
9. **Brand** (500, 14px, tracking 0.34em, `--silver`): the artist name top left on a Track page.

### Named Rules

**The Balanced Tracking Rule.** Wide-tracked centred words (artist name, Track title) carry `padding-left` equal to their letter-spacing, so the trailing space after the last letter does not push them off centre.

**The Names Keep Their Size Rule.** On short screens the cover shrinks, never the platform names.

## Layout

1. Phones first, one centred column on every screen size: Track page `min(100%, 460px)` with 12px side padding; home list `min(100%, 420px)`. No separate desktop layout.
2. **Waterline.** Each page sets `--waterline`; the sky band ends there and the drawn water begins. Track page: `--cover-top` (104px) plus `--cover`. Home and 404: `clamp(240px, 36svh, 300px)` with a `vh` fallback.
3. **Track page cover:** `--cover: max(96px, min(56vw, 220px, calc(100svh - 430px)))`, so the three main names stay on a 360 x 600 in-app browser screen. The title sits in a head exactly `--cover-top` tall, bottom-aligned with 14px space above the cover.
4. **Platform names:** each line is the full column width and at least 48px tall, with `padding-block: clamp(5px, calc(7.5svh - 40px), 30px)`; names behind "more" drop to a bare 48px step. The list starts `clamp(8px, calc(4svh - 10px), 28px)` below the cover, so the first names sit over the faded reflection. The socials line is pushed to the page foot (`margin-top: auto`) with the safe-area inset added below.
5. **Home covers:** a two-column grid where each Track spans two rows of `--step` (`calc(var(--cover) * 0.8 + 18px)`) and alternates left and right, so any number of Tracks stagger without colliding; newest first. `--cover: max(110px, min(150px, 40vw, calc(100svh - 484px)))`, reflection 0.53 of the cover.
6. **Layers:** sky and sea at z 0, the Glitch layer at z 1 (fixed, no pointer events), content at z 2. Rings sit at z -1 inside the content layer, and the content layer clips sideways overflow so the page never scrolls horizontally.
7. Nothing moves by itself: the video frame has a fixed 16:9 space from the start, and names behind "more" hold theirs. Exception: with a video on the page the closed names take no space, so the video stands close below "more" and moves down when it is opened.

## Elevation & Depth

Depth is light on water, not shadow on paper. There are no drop shadows that lift a surface.

### Shadow Vocabulary

1. **Cover glow** (`box-shadow: 0 6px 46px var(--glow)`): every cover, on both pages. A Mix page's edge-to-edge picture takes a wider one, `0 8px 60px var(--glow)`, in proportion to its size.
2. **Name glow** (`text-shadow: 0 0 22px var(--glow)`): the home artist name and the 404 message.
3. **Water halo** (`text-shadow: 0 1px 18px var(--water-deep)`): platform names and the video link, a dark halo that keeps them legible over rings and reflection.
4. **Ring glow** (`box-shadow: 0 0 12px var(--ring-glow), inset 0 0 10px var(--ring-glow-inner)`): beat rings only.

### Reflection

Every cover is mirrored in the water directly below it, 6px under the cover, at opacity 0.42, about 0.68 of the cover's height on a Track page (the page may set `--reflection`), faded with depth and cut into 3px/2px scanlines by its mask.

## Shapes

1. Square corners everywhere: covers, video frame, columns. The only rounding is the 2px on the focus outline.
2. Rings are ellipses (`border-radius: 50%`), as wide as the cover and 0.3 of it tall, 1.5px outline.
3. The only drawn marks are two inline SVGs at text size in `currentColor`: the plus after "more" (stroke 1.6) and the play triangle before the video link.

## Components

1. **Platform name.** A full-width text link, centred, no box. Underline transparent at rest; on hover and focus the colour goes to `--text-bright` and a 2px underline in `--glow` appears (offset 0.2em), 160ms ease-out. Focus also gets the global 2px `--accent` outline, offset 4px. The first three the Track has appear in the order Spotify, YouTube Music, Apple Music, Deezer, Tidal, Amazon Music, Pandora.
2. **More.** The fourth line: the word "more" with a plus, plain text in the `--text-3` step. Before first paint a head script hides the extra names (keeping their space) and shows "more"; a tap reveals them in place and "more" goes. It never closes. Without JavaScript the names simply show.
3. **Video link.** "watch the video" with a play mark, dim text, same hover as the names. Shown only when the Track's video is public; the YouTube player is open below it from the start in a 16:9 frame, without autoplay; the line itself links to YouTube.
4. **Track cover.** Square cover with glow, an empty waterline point at its bottom centre (the rings' origin) and its reflection. On a Track page with a Glitch it also holds the opening-state slot (`data-glitch-pre`) and an invisible full-cover replay button.
5. **Socials.** A line of three lowercase text links (youtube, instagram, tiktok) split by a dim "·" that sits outside the tap areas and is hidden from assistive technology. Each link at least 44px tall.
6. **Brand link.** The artist name top left on a Track page, silver, linking home; padded to a large tap area within the safe area.
7. **Shelf.** "tracks · mixes" on the home, straddling the waterline (margin-top -38px) so it costs the covers almost no height. Two real links (`/`, `/mixes/`), 48px tall, `--text-dim`; the shelf shown carries `aria-current` and looks like a hovered platform name (`--text-bright`, 2px `--glow` underline). Shown only once there is a Mix.
8. **Mix cover** (`MixCover.astro`). The 16:9 picture with cover glow, waterline point and reflection, sized by `--cover` (width) and `--cover-h`. On `/mixes/` it is the column's width with reflection 0.42, then the title in the cover-caption style (line-height 1.1 there, as a Mix title may wrap) and "30 min · 8 tracks" in the label style; rings at half the Mix's tempo, so drum and bass never flickers.
9. **Mix page** (`MixPage.astro`, at `/<slug>/` beside the Track pages). The picture runs edge to edge up to 760px (`--cover: min(100vw, 760px)`), its bottom edge the waterline, reflection 0.36. The head is 156px so a two-line title stays clear of the brand link. Then one large "YouTube" (platform-1 size, play mark) over the reflection's end, and the tracklist as liner notes in two columns read downwards, every chapter a link to YouTube at its minute. No player on the page. Its geometry is scoped to `html[data-page='mix']`, because Track pages share the route and their `:root` geometry ships with it.
10. **Sea layout** (`src/layouts/Sea.astro`). Every page renders inside it: sky band, sea, Glitch layer, content. It writes `data-track`, `data-bpm` and `data-glitch-live` onto `<html>` on Track pages.

All words come from `src/data/strings.en.json` or a Track's data, never from a component or a Glitch.

### Beat rings

Four rings per cover, one beat apart, each living four beats, so one is born on every beat (`src/scripts/rings.ts`). Each starts at scale 0.25 and opacity 0, reaches full opacity at 4%, and spreads to scale 3.3 (`--ring-max`) as it fades, eased `cubic-bezier(0.1, 0.6, 0.3, 1)`. Only transform and opacity animate. The tempo comes from the Track's `bpm`, so a new Track needs no CSS. On a Track page the rings are whole above the waterline and masked below it: 0.7 beside the names, never brighter than 0.35 behind them (`--names-w` measures the widest name). On the home every cover pulses from the start at its own tempo; on a Track page the rings start only on `cv:glitch-done`. With reduced motion there are no rings.

### The Glitch contract

A Glitch is one folder in `src/glitches/`, named by its Track's slug (for example `src/glitches/044/`):

1. `index.ts` exports `record` (re-exported from the Track file's `glitch` field: name, fact, mechanism, material, trace, date), `play(ctx)` and `trace(ctx)`.
2. `Pre.astro` renders the opening state shown inside the cover box before the play; it is empty when the Glitch opens on the released cover. If the reflection would mirror what the Glitch reveals, `Pre.astro` hides it with a `.reflection::after` patch during `data-glitch='pre'` and `'playing'`, and hides its own trace (`[data-trace='<slug>']`) in those states.
3. `play` lasts about five beats at the Track's BPM (`ctx.beatMs`) and the loader cuts it at 2.5 s (`PLAY_CAP_MS`). It draws only into `ctx.cover` and `ctx.layer`, stops when `ctx.signal` aborts, and everything it adds is removed when it ends. Its first and last frames are the released cover. `lib.ts` holds the shared full-page canvas, clock and shader; while a Glitch draws the cover itself, `html.gl-live` hides the real one and deepens the halo of the names.
4. No sound, no words. It never moves, covers, fades or delays the platform names: the layer is behind the content and takes no touches.
5. `trace` draws one small still difference from the released cover, and must not draw twice: it runs again after each replay. A tap on the cover replays the Glitch.
6. One shared loader (`loader.ts`, `decide.ts`, `prepaint.inline.js`) decides play, trace or off: first visit plays, return visits and reduced motion show the trace, a module not loaded 1.5 s after first paint is skipped, and every Track page dispatches `cv:glitch-done` exactly once.
7. `glitchLive` in the Track file decides whether visitors see it. It stays absent or false until the artist approves the Glitch on his phone; preview with `?glitch=play`, disable with `?glitch=off`. A Track page may launch without a Glitch.
8. Never the same trick twice: a new Glitch uses a mechanism the earlier ones did not. Built so far: 044 "the next room" (the coffee is a hatch over a tiny rave that notices you) and sendcast "out of bounds" (the flat S turns out to be the floor plan of a sandcastle).

## Do's and Don'ts

### Do:

1. **Do** add a Track as one data file in `src/data/tracks/` and one 1200 x 1200 cover; the page, the rings and the home grid follow from it.
2. **Do** take every colour from a `theme.css` custom property and every word from the strings file or Track data.
3. **Do** keep each platform line at least 48px tall and the full column wide, and keep the three main names on a 360 x 600 screen by shrinking the cover first.
4. **Do** keep motion to transform and opacity, and give reduced motion a still page: no rings, no Glitch, the trace shown.
5. **Do** make a new Glitch from its own Track's cover and story, a few beats long, and leave `glitchLive` off until the artist approves it.

### Don't:

1. **Don't** put button shapes around platform names: no pills, boxes, cards, borders or fills ("i dont like buttons").
2. **Don't** show the mask or any avatar of the artist; on the site the rings on the water stand for it.
3. **Don't** add fixed rings to the water. The only rings move on the beat.
4. **Don't** build a paper-coloured site or take the look from the covers; the covers are objects on the water.
5. **Don't** put anything between the visitor and the links: no banner, overlay, interstitial, consent prompt, or Glitch drawn over the names.
6. **Don't** use soft glass effects (blur, frosted panels); PS2 means hard pixels and scanlines.
7. **Don't** let a Glitch make sound, show words, exceed 2.5 s, or explain itself.
