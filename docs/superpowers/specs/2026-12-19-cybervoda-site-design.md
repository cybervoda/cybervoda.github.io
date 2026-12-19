# cybervoda site: design

Date: 2026-12-19. Status: approved by the artist on 2026-12-19.

Product facts (users, purpose, constraints, brand commitments) are in `PRODUCT.md` at the repo root and are not repeated here. Terms: Track, Track page, Glitch, Ukrainian mode.

## Intent

cybervoda's own share link for music. A stranger taps a link in a TikTok, Instagram or YouTube bio, a Track page opens on their phone, a short visual surprise plays, and they tap the platform they use. The home shows the artist name, the socials and the catalog.

## Goals

1. A Track page per released Track at `/<slug>/`, with its own share preview (cover and title).
2. The listening links are readable and tappable from the first moment the page is shown.
3. Each Track page can carry a Glitch, added as a self-contained unit.
4. Clicks are counted per platform and per source.
5. Adding a Track is one data file and one cover image.

## Non-goals (first version)

1. Ukrainian mode. Only the groundwork: every word and the theme are swappable.
2. Self-hosted audio.
3. Sketches, demos or unreleased Tracks.
4. A designed long-form home. The first home is one screen.
5. A custom domain.

## Anti-goals

1. A page that looks like a generic link-in-bio page.
2. Button shapes for the listening links (pills, boxes, cards).
3. The mask, or any avatar of the artist, anywhere on the site.
4. A Glitch that moves, covers, fades or delays the listening links, or makes a visitor think the site is broken.
5. A cookie banner, or anything else between the visitor and the links.
6. Personal data in the repo: no real name, no city, no private story. The repo is public.

## Approaches considered

### Where the look comes from

| Approach | Trade-off | Outcome |
|---|---|---|
| Paper everywhere (the covers' off-white, flat world) | Quiet stage for the Glitch, but the whole identity would be built on the covers | Rejected: "i dont want to make design system all around paper because of the covers" |
| A different world per idea (record shop, level select, lineup poster) | Distinct, but more to build and maintain | Rejected: "lets make it simple" |
| **Night sea everywhere** | Matches the banner, Spotify header and videos; the warm covers sit on a cold ground | **Chosen** by the artist |

### How the Track page is laid out (inside the night sea)

| Layout | Trade-off | Outcome |
|---|---|---|
| Deep water: platforms as bands going down into darker water | Strong ranking, but the lower names are dim | Not chosen |
| Lights on the water: platforms as lights receding to the horizon | Biggest target under the thumb, but reads bottom-up | Not chosen |
| **Ripples**: a centred cover on the water, rings spreading from it, platform names beneath | Calm and centred; the rings are the quiet reference to the mask | **Chosen** by the artist, then changed by him from fixed rings to rings that pulse on the beat |

### The smaller platforms

All visible as one line on the outer ring, or a visible "more" on the outer ring that opens. **Chosen: "more" on the outer ring.**

## The design

Reference sketches, drawn in code at 390 x 844, are in `mocks/`: `track-044.html`, `track-044-more-open.html`, `home.html`. They fix composition and mood. They do not fix exact sizes, colours or the typeface. The three static sketches still show the fixed rings that were later removed; `boom.html`, with `boom-home.html` and `boom-track.html`, shows the current state.

### The world

1. Night sky at the top, with the low-poly sea and its horizon from the cybervoda banner. Below the horizon the page is deep blue water that darkens to near-black at the bottom.
2. Light is cool silver-blue. The only warm things on a page are the covers.
3. There are no fixed rings on the water. The only rings are moving ones: on every beat of a Track, a thin glowing ring leaves the point where that Track's cover meets the water, spreads outward and fades. No sound plays; the tempo is only seen. With reduced motion set, the water is still. Chosen by the artist on 2026-12-19: "ripples near the tracks must be booming like mask in track", then "remove static ripples". The sketch of the motion is `mocks/boom.html`.
4. PS2 feel: hard pixels where images are scaled, no soft glassy effects.
5. Text is lowercase for the artist name, platform names in their own capitalisation.

### Track page

From top to bottom, centred in one column:

1. The artist name, small, top left. It links to the home.
2. The Track title, widely spaced, above the cover.
3. The cover, square, lit with a cool glow. Its bottom edge meets the waterline.
4. The cover's reflection in the water directly below it: mirrored, faded, about two thirds of the cover's height.
5. The first three platform names in one centred column below the cover, largest first. They are plain text links: no shape around them. The tap area of each is at least 48 px high and as wide as the column. The moving rings pass behind the names, faint enough there that the names stay easy to read, and never move them.
6. As the fourth line, the word "more" with a plus. A tap replaces it, in place, with the remaining platform names. Space for them is reserved, so nothing else on the page moves. It does not close again.
7. "watch the video", a text link with a play mark, below the rings. A tap opens the YouTube player in place, in a 16:9 frame that pushes nothing above it. It appears only when the Track has a public video.
8. Nothing below it except a small line with the three socials.

Platform order and choice: the first three the Track has, in the order Spotify, YouTube Music, Apple Music, Deezer, Tidal, Amazon Music, Pandora. For 044 that is Spotify, YouTube Music, Deezer. For sendcast: Spotify, YouTube Music, Apple Music. If a Track has three or fewer platforms, there is no "more".

### Home

One screen:

1. The name "cybervoda", widely spaced, glowing slightly, in the sky.
2. The three socials as a line of text links beneath it: youtube, instagram, tiktok.
3. Below the horizon, each released Track's cover rests on the water with its reflection, with the Track title under it. Each cover sends out its rings at its own Track's tempo (044 at 130 BPM, sendcast at 124), so they drift in and out of step. Covers are staggered, not in a strict grid. A tap opens the Track page.
4. Newest Track first. With more Tracks the sea gets longer and the page scrolls.

### Glitch

The rules are in `PRODUCT.md`. What this layout adds:

1. A Glitch draws inside the cover box and on one full-page layer behind the content that ignores touches. The platform names are not part of any Glitch and never move.
   1. On a Track page the beat rings start only when the Glitch has finished (or at once on a return visit, when no Glitch plays). On the home they run from the start. Chosen by the artist on 2026-12-19: "after glitch".
2. Each Glitch is one folder, `src/glitches/<slug>/`, exporting `play`, `trace` and a record (name, public-safe fact, mechanism, material, trace, date). One shared loader decides between first visit, return visit and reduced motion, enforces the time cap, and catches errors. A Glitch that fails to load leaves a normal page.
3. Limits: code at most 15 KB compressed, assets at most 100 KB, loaded after first paint; canvas 2D, CSS, SVG or a small shader, no 3D library. `?glitch=play` forces a play and `?glitch=off` disables it.
4. 044, "the kick next door": the page opens with the coffee on the cover flat, with no rings. On beats 1, 2 and 3 of one bar at 130 BPM a ring is born at the centre of the cup and runs outward. On beat 4 they freeze exactly where the released cover has them. Trace: one ring's glint is slightly brighter than on the cover.
5. sendcast, "draw distance": the page opens with the cover box as flat empty ground with a thin outline. Over one bar at 124 BPM the S pops in from the bottom in chunky steps, darkest rows first, two layers per beat. On beat 4 the single orange square lands last. Trace: the orange square sits one grid step higher than on the cover.
6. Both covers exist as SVG source in the music project, so both Glitches can be drawn from the real shapes. The builder copies what is needed into the repo.
7. Each built Glitch is approved by the artist on his own phone before it goes live. A Track page may go live without its Glitch.

### Opening the platform's app

Required at launch, the artist's words: "I want an app to be oppened isntead of web, if app exists".

1. A tap on a platform name opens that platform's app on the Track when the app is installed, and the platform's web page for the Track when it is not.
2. This must hold inside the in-app browsers of TikTok, Instagram and YouTube, on iPhone and on Android, where an ordinary web link often stays in the browser.
3. Each of the seven platforms is tested on real phones in those browsers before launch. A platform where the app cannot be opened from a given browser is reported to the artist with what happens instead; it is never left silently on the web page.
4. A visitor is never left on a dead end: if the app does not open, the web page does.
5. The click is counted before the visitor leaves, whichever way the link opens.

### Counting

GoatCounter, no cookies. Counted: page views with the `s` source tag from the URL, a click on each platform name (with platform and Track), a tap on "more", a tap on "watch the video", a Glitch play and a Glitch replay.

### Data

One file per Track in the repo, holding: slug, title, release date, cover image, platform URLs, music video URL and whether it is public, BPM, and the Glitch record. The site repo is the one home for these public facts. Socials are in one site-wide file.

### Words and theme

Every visible string comes from data or one strings file, never from a component or a Glitch. Colours and the sea image are theme values in one place. This is all Ukrainian mode needs from the first version.

## Decisions made by the builder's side (not the artist's)

These are calls made while writing this up. Each can be overruled.

1. Typeface: the sketches use Futura, which exists only on Apple devices. The site ships Jost, a free typeface of the same character, self-hosted.
2. Astro with no client framework; plain scripts for "more", the video and the Glitch loader.
3. The sea image is cut from the banner artwork and served in two sizes; the water below the horizon is drawn with CSS.
4. Desktop: the same single column, centred, on the same sea. No separate desktop layout.
5. "more" does not close again once opened.
6. The home has no Glitch and no hint of one in the first version.
7. A `404` page in the same world, with a link home.
8. Short screens: "from the first moment" in goal 2 means the three main platform names are visible without scrolling in an in-app browser 600 px tall and 360 px wide. Below 844 px of height the cover and its reflection shrink first; the names keep their size. "more" and the video link may sit below the fold.
9. Before a Glitch plays: a small inline check runs before first paint. On a first visit the cover box shows that Glitch's opening state, shipped in the page itself, so the released cover is never shown and then taken away. If the Glitch code is not ready 1.5 s after load, the plain cover and the trace are shown and the Glitch is skipped for that visit. On return visits and with reduced motion the plain cover with its trace is painted directly.
10. sendcast timing: the released cover has four layers of the S, not six. One layer lands on each of beats 1, 2 and 3, the fourth on the half-beat before 4, and the orange square on beat 4.
11. The Glitch record is repo data only and is never shown on a page. Proposed public-safe facts, for the artist to reword: 044, "the cover is drawn as if a kick drum is playing in the next room"; sendcast, "in the video the castle loads in piece by piece".

## Left to the builder

Exact sizes, spacing and colours within the sketches' character; the ring geometry; image formats; the GoatCounter event names; the build and deploy workflow; tests.

## Launch steps outside the code

1. The artist creates the GoatCounter site and gives its code.
2. The artist makes both music videos public on launch day.
3. The platform URLs move from the private Track notes into the data files, and each note keeps one link to its Track page.
4. The artist supplies the exact Instagram and TikTok links. YouTube is `youtube.com/@cybervoda`.
