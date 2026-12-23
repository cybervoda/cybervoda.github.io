# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro, static pages published to GitHub Pages at `cybervoda.github.io` (repo `cybervoda/cybervoda.github.io`, public). One data file and one cover image per Track; a real HTML page is generated for each Track so a shared link shows that Track's own cover and title. GoatCounter for counting, no cookies and no consent banner.

## Users

1. **Primary:** a stranger on a phone who tapped a link in a TikTok, Instagram or YouTube bio or post, inside that app's browser. They want to hear the Track on the platform they already use.
2. **Secondary:** someone who wants to know who cybervoda is and find the other Tracks and the socials.

## Product Purpose

The site is cybervoda's own share link for music. A Track page gets a visitor to press play on their platform; the home shows the artist, the socials and the catalog. Success is a click through to a platform, counted per platform and per source.

## Positioning

Each Track page carries a Glitch: one visual event unique to that Track, drawn from its story, that plays by itself when the page opens. A generic link page cannot have one.

## Operating Context

1. Links are posted in bios and posts with a source tag (`/044/?s=tiktok`).
2. Most visits are first visits, on phones, in in-app browsers.
3. A new release adds one data file and one cover.

## Capabilities and Constraints

1. Only released Tracks get a Track page. URLs are short root-level slugs: `/044/`, `/sendcast/`.
2. Listening links: the first three platforms the Track has, in the order Spotify, YouTube Music, Apple Music, Deezer, Tidal, Amazon Music, Pandora, shown as large plain names, with no button shapes. The rest sit behind a visible "more" that opens in place.
3. The music video sits in its own frame and the YouTube player is open from the start, without autoplay (decided by the artist on 2026-12-23). It is shown only when the video is public.
4. The Glitch plays on the first visit to a Track page, lasts one bar of the Track (never more than 2.5 s), has no sound, and never moves, covers or delays the listening links. Afterwards one small still trace remains; a tap on the cover replays it. It is skipped when reduced motion is set. A Track page may launch without a Glitch.
5. Chosen Glitches: 044 "the kick next door", sendcast "draw distance". Both were derived from the covers that existed on 2026-12-18 and are reviewed again if a cover changes.
6. No self-hosted audio in the first version.
   1. A tap on a platform opens that platform's app when it is installed, and its web page when it is not, including from inside the TikTok, Instagram and YouTube in-app browsers.
7. Every word and the theme must be swappable, for Ukrainian mode: a hidden site-wide state, built after launch, that turns the words Ukrainian and the look Carpathian and plays the demo "forgotten land".
8. Terms: Track (not song), Track page, Glitch, Mix, Mix page, Ukrainian mode.
9. The repo is public: no personal data in any file or image.
10. The covers stay as released. They are objects shown on the site, not the base of its look.
11. Layout: "Ripples". The design is in `docs/superpowers/specs/`.
12. Mixes: long DJ mixes that live only on YouTube. The home shows two words on the horizon, "tracks · mixes", which link between `/` (the Tracks) and `/mixes/` (the Mixes); they appear once there is a Mix. A Mix page (`/<slug>/`, beside the Track pages) shows the mix's 16:9 picture edge to edge, one large "YouTube" link, and the tracklist small in two columns; each chapter opens the mix on YouTube at its minute. No player on the site. Chosen by the artist on 2026-12-21 ("i like option c - it feels clean").

## Brand Commitments

1. The artist name is always lowercase: cybervoda. The site is in English.
2. The mask (a silver disc of water with glowing rings instead of a face) is the brand in videos and photos, but it is not shown on the site. On the site the rings on the water stand for it; that is the quiet reference. Decided by the artist on 2026-12-19. Exception: a Mix's picture is its release art, shown as released, like a Track cover, even when the masked figure is in the scene (decided 2026-12-21).
3. PS2 look, stylish and not clumsy: low-res render, hard pixels, dither, silver chrome.
4. cybervoda's music is made by hand, never by AI.
5. The whole site is the night sea of the cybervoda banner: night sky, low-poly sea, silver light. Decided by the artist on 2026-12-19: "i like night sea everywhere... lets use it for website". He does not want button shapes for the listening links: "i dont like buttons".

## Evidence on Hand

1. Two released Tracks with live platform links: 044 and sendcast.
2. Two music videos on YouTube: sendcast is public, 044 is not yet.
3. Mask renders, PS2 sea banners and the current covers, in the music project's brand and track folders.
4. No press, no numbers, no testimonials: none may be invented.

## Product Principles

1. The listening links come first; nothing may stand between a visitor and play.
2. The feeling of a Track page belongs to its Track, not to the site.
3. Never the same trick twice: each Glitch differs from the ones before it.
4. The page never explains its surprises.

## Accessibility & Inclusion

Reduced motion is respected: no Glitch plays, the trace is shown directly.
