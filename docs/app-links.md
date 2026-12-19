# Opening the platform's app

What a tap on a platform name does on a phone, per platform and OS, and the source for each value. `src/lib/app-links.ts` is built from this table and nothing else. Researched 2026-12-19.

## How it works

1. **The link itself never changes.** Every platform name is a plain `https://` link, so with JavaScript off, or if the script fails, it is a normal working link.
2. **Normal browsers (Safari, Chrome) and desktop: nothing is added.** On a phone the unchanged `https://` link already is the platform's universal link (iOS) or app link (Android) where the platform has registered one.
3. **In-app browsers of Instagram, Facebook and TikTok** (recognised by their user agent): the app link is tried **only for a verified pair** (see "Turning a pair on" below). Every other tap is the plain `https://` link, at once. When the app link is tried and the page is still visible after 1200 ms, the web page opens. If the page was hidden, the window lost focus (the app opened) or the page was put away, nothing happens when the visitor comes back. A second tap during an attempt is swallowed on purpose, so the app link and the web page each open at most once.
4. **Android `intent://` links** carry the unchanged `https://` link, the app's package, and the web link as `S.browser_fallback_url`. In Chrome, Android itself opens the web page when the app is not installed. Inside an in-app browser that happens only if the host app handles `intent://`; if it does not, the visitor may see an error page, which is why nothing is tried until a pair is verified.
5. The tap is counted (`count.ts`, capture phase) before any of this runs.

## Turning a pair on

A pair is one in-app browser (`instagram`, `facebook`, `tiktok`), one OS (`ios`, `android`) and one platform. `VERIFIED` in `src/lib/app-links.ts` lists the pairs that try the app link. **It starts empty**, so at launch every tap everywhere is the plain `https://` link.

1. **Test on a phone with `?app=try`.** Open a Track page from a link that ends in `?app=try` (for example `https://cybervoda.github.io/044/?app=try`) inside the in-app browser. On that page load, and only then, every documented pair in the table below tries the app link. Work through the phone checklist at the end of this file.
2. **Turn on a verified row by adding one line** to `VERIFIED`, for example `{ browser: 'instagram', os: 'android', platform: 'spotify' }`. Each pair is turned on, or left off, on its own: a pair that shows an error page or a long wait simply stays out of the list.

## Table

Confidence: **high** = documented by the platform and Apple/Google for this case; **medium** = documented parts, but the in-app browser's handling is not documented; **low** = works only if an undocumented detail holds; to be settled by the phone test.

| Platform | iOS: unchanged web link in Safari | iOS: in-app browser | Android: unchanged web link in Chrome | Android: in-app browser | Sources | Verified on a phone |
|---|---|---|---|---|---|---|
| Spotify | Opens the app (universal link, `/track/*` declared). High | `spotify:track:<id>`, the scheme Spotify documents. Medium | Opens the app (app link, `com.spotify.music`). High | `intent://open.spotify.com/track/<id>#Intent;scheme=https;package=com.spotify.music;S.browser_fallback_url=…;end`. Medium | 1, 2, 3, 4, 10, 11, 12 | |
| YouTube Music | Opens the app (universal link, `*` declared). High | none documented: `null` | Opens the app (app link, `com.google.android.apps.youtube.music`). High | `intent://music.youtube.com/watch?v=<id>#Intent;scheme=https;package=com.google.android.apps.youtube.music;…`. Medium | 5, 10, 11, 12 | |
| Apple Music | Opens Music (Apple's own app; Apple's universal link file for this host could not be read). Medium | none documented: `null` | Opens the app (app link, `com.apple.android.music`). High | `intent://music.apple.com/<path>?i=<id>#Intent;scheme=https;package=com.apple.android.music;…`. Medium | 6, 10, 11, 12 | |
| Deezer | Opens the app (universal link, `/track/*` declared). High | none documented: `null` | Opens the app (app link, `deezer.android.app`). High | `intent://www.deezer.com/track/<id>#Intent;scheme=https;package=deezer.android.app;…`. Medium | 7, 10, 11, 12 | |
| Tidal | Opens the app (universal link on `listen.tidal.com`, `/track/*` declared). High | none documented: `null` | Stays on the web: `listen.tidal.com`'s app link file does not verify (it redirects); only `tidal.com` is verified for `com.aspiro.tidal`. High | none documented: `null` | 8, 10, 11, 12 | |
| Amazon Music | Opens the app (universal link, all but a few account paths). High | none documented: `null` | Opens the app (app link, `com.amazon.mp3`). High | `intent://music.amazon.com/albums/<id>?trackAsin=<id>#Intent;scheme=https;package=com.amazon.mp3;…`. Medium | 9, 10, 11, 12 | |
| Pandora | Stays on the web: the Track link's short `/TR:<id>` path is not in Pandora's universal link paths. High | none documented: `null` | Probably opens the app: the host is verified for `com.pandora.android`, but whether the app accepts `/TR:<id>` is not published. Low | `intent://www.pandora.com/TR:<id>#Intent;scheme=https;package=com.pandora.android;…`. Low (if the app does not accept the path, Chrome falls back to the web page) | 13, 10, 11, 12 | |

The exact strings for both Tracks are in `tests/unit/app-links.test.ts`.

### What is documented about in-app browsers

1. **iOS.** Apple documents universal links opening the app when tapped in "their browser app" or opened by an app through `openURL`. In-app browsers are web views inside another app; whether they pass a link on is up to that app, and Apple documents nothing for them (source 10). Apple's reply quoted in a public bug report says `SFSafariViewController` does not follow universal links (source 14). A custom scheme likewise only works if the host app passes it on. Instagram, Facebook and TikTok publish nothing about this.
2. **Android.** Chrome documents `intent://` and `S.browser_fallback_url` (source 11). Android documents that a `WebView` hands links on only if the host app does so in `shouldOverrideUrlLoading` (source 12). Instagram, Facebook and TikTok publish nothing about how their in-app browsers treat `intent://`.
3. **YouTube** documents an in-app browser on iOS with an "Open in external browser" menu item (source 15), but no user agent marker. It cannot be recognised, so inside YouTube the plain link acts.
4. **User agent markers** (Instagram, `FBAN/`, `FBAV/`, `FB_IAB/`, `musical_ly_`, `BytedanceWebview`) are not documented by Meta or TikTok; they come from a public write-up (source 16) and are low confidence. A browser that is not recognised gets the plain link, which is safe.

## Web only, to report

The artist hears about each of these after the phone test, with what happens instead.

1. iOS in-app browsers (Instagram, Facebook, TikTok): **YouTube Music, Apple Music, Deezer, Tidal, Amazon Music, Pandora**. No documented link opens the app on the Track; the plain web link acts, and the visitor gets the web page (unless the in-app browser happens to pass the universal link on).
2. Android, all browsers: **Tidal** (`listen.tidal.com` is not a verified app link host).
3. iOS, all browsers: **Pandora** (the `/TR:<id>` path is not a universal link path).
4. The **YouTube** in-app browser on iOS and Android: not recognisable, so no app link is tried; the plain link acts.

## Risks the phone test must look for

1. **Android in-app browser shows an error page** (`ERR_UNKNOWN_URL_SCHEME`) instead of opening the app or the web page, if that app does not handle `intent://`. The visitor would have to press back. If this happens for a pair, that pair stays out of `VERIFIED`.
2. **iOS in-app browser asks "Open in Spotify?"** The fallback still opens the web page after 1200 ms while the question is shown. Check that tapping "Open" still opens the app.
3. **iOS in-app browser shows an error** for `spotify:` when Spotify is not installed, or ignores the link and the visitor waits 1.2 s for the web page. Either way the pair stays out of `VERIFIED`.

## Sources

1. Spotify, URIs and IDs (track URI `spotify:track:<id>`; "opens the Spotify app if it's installed"): https://developer.spotify.com/documentation/web-api/concepts/spotify-uris-ids
2. Spotify, iOS content linking (the app registers the `spotify:` scheme): https://developer.spotify.com/documentation/ios/tutorials/content-linking
3. Spotify, Android content linking (package `com.spotify.music`, `spotify:` scheme): https://developer.spotify.com/documentation/android/tutorials/content-linking
4. Spotify's universal link and app link files: https://open.spotify.com/.well-known/apple-app-site-association and https://open.spotify.com/.well-known/assetlinks.json
5. YouTube Music's files: https://music.youtube.com/.well-known/apple-app-site-association and https://music.youtube.com/.well-known/assetlinks.json
6. Apple Music's app link file: https://music.apple.com/.well-known/assetlinks.json (the iOS file at the same path returns a web page, and Apple's CDN copy `https://app-site-association.cdn-apple.com/a/v1/music.apple.com` returns "Not Found")
7. Deezer's files: https://www.deezer.com/.well-known/apple-app-site-association and https://www.deezer.com/.well-known/assetlinks.json
8. Tidal: Apple's CDN copy of the iOS file, https://app-site-association.cdn-apple.com/a/v1/listen.tidal.com (the site itself refuses scripts); Google's verification of the Android file, https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://listen.tidal.com&relation=delegate_permission/common.handle_all_urls (error: redirect) and the same for `https://tidal.com` (verified, `com.aspiro.tidal`)
9. Amazon Music's files: https://music.amazon.com/.well-known/apple-app-site-association and https://music.amazon.com/.well-known/assetlinks.json
10. Apple, Allowing apps and websites to link to your content: https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content
11. Chrome, Android Intents with Chrome (`intent://` syntax, `S.browser_fallback_url`, user gesture needed): https://developer.chrome.com/docs/android/intents
12. Android, deep links and app links; WebView link handling: https://developer.android.com/training/app-links/deep-linking and https://developer.android.com/develop/ui/views/layout/webapps/webview
13. Pandora's files: https://www.pandora.com/.well-known/apple-app-site-association and https://www.pandora.com/.well-known/assetlinks.json
14. Public bug report quoting Apple on `SFSafariViewController`: https://openradar.appspot.com/32840565
15. YouTube, in-app browser on iOS: https://support.google.com/youtube/answer/16568717
16. In-app browser user agent markers (not official): https://hackernoon.com/how-to-detect-instagram-facebook-and-tiktok-in-app-browsers

Searched and found nothing official: a documented app scheme for a Track from YouTube Music, Apple Music, Deezer, Tidal, Amazon Music or Pandora (their developer sites document APIs only).

## Phone checklist (Task 12)

Use both Track pages, each with `?app=try` at the end of the link (in-app browser rows only; Safari, Chrome and YouTube rows use the plain link). Do every row once **with** the platform's app installed and once **without** it (or with it offloaded). Open the Track page by tapping its link in a post or bio inside the named app, not by typing it. Every row that behaves as expected in both cases becomes one line in `VERIFIED`.

What should happen: **with the app**, the app opens on the Track (or on the Track's album with the Track picked); **without it**, the platform's web page for the Track opens within about 1–2 seconds. Never an error message, a blank page or nothing at all. Coming back to the in-app browser after the app opened must leave the Track page as it was (no web page opening on its own).

| Phone | Browser | Platform to tap | Expected | What happened | Verified on a phone |
|---|---|---|---|---|---|
| iPhone | Instagram | Spotify | app / web | | |
| iPhone | Instagram | each of the other six | web page (reported as web only, unless the app opens) | | |
| iPhone | TikTok | Spotify | app / web | | |
| iPhone | TikTok | each of the other six | web page | | |
| iPhone | YouTube | all seven | web page (not recognised) | | |
| iPhone | Safari | all seven | app / web; Pandora web | | |
| Android | Instagram | Spotify, YouTube Music, Apple Music, Deezer, Amazon Music, Pandora | app / web | | |
| Android | Instagram | Tidal | web page | | |
| Android | TikTok | same as Instagram | app / web; Tidal web | | |
| Android | YouTube | all seven | whatever the plain link does (not recognised) | | |
| Android | Chrome | all seven | app / web; Tidal web | | |

Anything that does not match: write what happened in the row, and it goes to the artist's report.
