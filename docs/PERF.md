# Performance audit (Part 2)

Branch `karen-round1-plates`. All numbers come from the production build served by the OpenNext preview (`npm run preview`, `http://localhost:8787`, Workers runtime via wrangler). They were measured on 20 November 2026 with Lighthouse 13.6.0 in headless Chrome. Each Lighthouse figure is the median of three runs: mobile uses the default (Moto G Power, slow 4G, 4x CPU, simulated), desktop uses `--preset=desktop`. Lighthouse loads the page fresh each time, so it always sees the opening intro.

The scripts that produced these numbers are kept outside the repo; the method is described with each table.

## Summary

| Mobile | Target | Before | After | |
|---|---|---|---|---|
| Performance | 95+ | 89 | 92 | **missed**, see "LCP" below |
| LCP (simulated) | under 2.0 s | 3.83 s | 3.38 s | **missed** (real paint at about 0.1 s) |
| CLS | 0 | 0 | 0 | met |
| TBT | under 150 ms | 16 ms | 22 ms | met |
| First view at 390, film excluded | under 1.2 MB | 864 KB | 1083 KB | met |
| Home First Load JS | under 120 KB gz | 176 KB | 119 KB | met |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 96 / 100 / 100 | 100 / 100 / 100 | met |
| axe serious or critical (home, 390 and 1440) | 0 | 20 (contrast) | 0 | met |
| `npm run check:schema` | passes | passes | passes | met |
| Third-party origins | media domain only | r2.dev only | r2.dev only | met (see note) |

Desktop: performance 99 before and after (100 on one group), LCP 1.02 s to 0.90 s.

## Lighthouse, per fix group

Medians of three runs. INP needs a real interaction, so Lighthouse navigation runs report TBT instead.

**Mobile**

| Group | Commit | Score | LCP | FCP | TBT | CLS | Speed Index | TTFB | Total KB | JS KB | Image KB | Font KB |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Baseline | `c10ffcc` | 89 | 3828 | 917 | 16 | 0 | 1642 | 19 | 748 | 176 | 388 | 152 |
| (a) Images | `6607318` | 87 | 4090 | 918 | 18 | 0 | 1491 | 22 | 838 | 177 | 478 | 152 |
| (b) Fonts | `21735a1` | 91 | 3542 | 917 | 30 | 0 | 1495 | 22 | 763 | 177 | 478 | 78 |
| (c) JS | `8853770` | 92 | 3368 | 919 | 20 | 0 | 1563 | 32 | 767 | 171 | 478 | 78 |
| (d) CSS: inlined stylesheet, tried and reverted | none | 91 | 3507 | 951 | 19 | 0 | 1693 | 37 | 775 | 171 | 478 | 78 |
| (e) Headers | `963dda4` | 92 | 3435 | 918 | 18 | 0 | 1614 | 27 | 768 | 171 | 478 | 78 |
| (f) Motion and contrast | `1355522` | 92 | 3343 | 915 | 17 | 0 | 1509 | 27 | 768 | 171 | 478 | 78 |
| React Doctor fixes (final) | `944aad1` | 92 | 3378 | 922 | 22 | 0 | 1582 | 32 | 768 | 171 | 478 | 78 |

**Desktop**

| Group | Commit | Score | LCP | FCP | TBT | CLS | Speed Index | Total KB | JS KB | Image KB |
|---|---|---|---|---|---|---|---|---|---|---|
| Baseline | `c10ffcc` | 99 | 1024 | 256 | 0 | 0 | 435 | 1448 | 176 | 1088 |
| (a) Images | `6607318` | 99 | 985 | 257 | 0 | 0 | 486 | 1447 | 177 | 1087 |
| (b) Fonts | `21735a1` | 99 | 931 | 253 | 0 | 0 | 391 | 1372 | 177 | 1087 |
| (c) JS | `8853770` | 100 | 798 | 259 | 0 | 0 | 493 | 1376 | 171 | 1087 |
| (e) Headers | `963dda4` | 99 | 832 | 256 | 0 | 0 | 485 | 1377 | 171 | 1087 |
| (f) Motion and contrast | `1355522` | 99 | 854 | 257 | 0 | 0 | 475 | 1377 | 171 | 1087 |
| Final | `944aad1` | 99 | 898 | 258 | 0 | 0 | 435 | 1377 | 171 | 1087 |

Image KB rises after (a) on purpose: the photos in cropped boxes now load files that are sharp after the crop (see Images).

## Preloader "drawn, then gilded" (branch `release-1-1`, 3 December 2026)

The photo-tile intro was replaced by the drawn logo preloader (components/Preloader.tsx). Method as above: OpenNext preview (`wrangler dev`), Lighthouse 13.6.0 mobile defaults, three runs each, main and the branch measured on the same machine the same day.

| Mobile, runs 1 / 2 / 3 | main (`abe70d2`) | release-1-1 |
|---|---|---|
| Score | 92 / 92 / 92 | 80 / 83 / 85 |
| LCP (simulated) | 3386 / 3385 / 3387 ms | 4673 / 4643 / 4356 ms |
| FCP | 911 / 910 / 912 ms | 1212 / 1210 / 1215 ms |
| Speed Index | 1801 / 1492 / 1495 | 2210 / 1651 / 1430 |
| TBT | 20 / 11 / 11 ms | 187 / 12 / 19 ms |
| CLS | 0 | 0 |
| Home First Load JS (gzip, all first-load chunks) | 128,462 B | 128,273 B |

**LCP element.** On main it is the intro's first frame (`walnut-island-kitchen`, about 0.06 s), then the film. On the branch Chrome never counts the full-screen poster or film as an LCP candidate, so the LCP is the hero text when it reveals: Chrome's own LCP entries (PerformanceObserver, 412x823, unthrottled, three runs) are the headline at 4.17 s, then the tagline at **4.41 s**. Accepted on 2 December as the cost of the preloader (about 4.1 s then; the tagline now edges out the headline, which is still mid-reveal). Lighthouse cannot name the element: its trace ends at network quiet, about 1 to 2 s in, before the text reveals, so its LCP is simulated from an earlier event and is not the real paint time.

**Film start and LCP.** The film is held on its first frame during the preloader. Seeking it back to 0 after the first frame invalidated Chrome's LCP for the whole load (no LCP entry at all), so it is paused where it is, which is 0.000 to 0.001 s in practice.

**Poster matched to the film (3 December 2026).** The poster is now `fresca-hero-poster-v3.*`: the same grade, then one tone curve per channel that brings it to the film's first frame (scripts/match-poster-to-film.mjs, applied by scripts/grade-images.mjs). In Chrome the mean difference per channel, poster minus film, went from about R -17, G -11, B -7 to under 2.2 levels on every channel, for every poster format against every film file (webm 1080, mp4 1080, mp4 720), full frame and inside the ring. Sizes: AVIF 78,403 to 73,870 B, WebP 89,990 to 84,594 B, JPEG 146,344 to 141,949 B. The v2 files further down this page are historical.

**Header lockup (Part B).** The lockups are static files (`public/brand/`, named by content hash, cached for a year) drawn as CSS masks, not inline SVG. Home page HTML: 45.4 KB brotli (288 KB raw), as served by the preview 43.2 KB; with the lockups inline it was 55 KB; main is 25 KB. (An earlier note here put the inline cost at 19 KB and the page without them at 36 KB; that was wrong: on the page they compressed against the preloader's identical script paths and cost about 9 KB.) Each visitor loads one lockup file, about 6 KB with brotli, preloaded for the current breakpoint and in place before the header reveals (2.48 s against 2.58 s at the tightest, reduced motion on Fast 3G).

**(05) Clients added (Part D).** Lighthouse mobile on the preview, three runs: score 83 / 83 / 83, LCP 4770 / 4661 / 4662 ms, FCP 1217 / 1214 / 1213 ms, Speed Index 1351 / 1454 / 1576, TBT 35 / 14 / 21 ms, CLS 0. Against the table above: same median score, median LCP 19 ms higher (within run-to-run noise).

**Workers build.** OpenNext bundles the server with esbuild's keepNames, which puts `__name(...)` calls into the preloader controller's source. Preloader.tsx defines a no-op `__name` in the inline script; without it the script throws on Cloudflare (not under `next start`) and the overlay waits for the 8 s fallback.

## LCP: why mobile stops at 92

On a first visit the intro plays, so the LCP element is the intro's first frame (`walnut-island-kitchen`, preloaded, `fetchpriority=high`, AVIF 38 KB at Lighthouse's size). In the trace it paints at **about 0.1 s**: TTFB 32 ms, load delay 37 ms, load 10 ms, render delay 27 ms.

The 3.4 s is Lighthouse's simulation. It replays the page on slow 4G and charges the LCP for every request that started before that 0.1 s paint, needed or not. On mobile those are:

- the document, CSS, three font files and the framework JS (none can go)
- the hero poster (77 KB), which is not shown until about 1.3 s into the intro
- six plate-wall photos below the fold (about 250 KB). They are `loading=lazy`, but sit within Chrome's lazy-load margin of the first screen.

Removing the last two from the first 100 ms would be the next step. Each option changes behaviour, so I have not done either:

1. Hold the plate photos until the intro ends. That means rendering their `<img>` from the client: no photo in the HTML, a loss for no-JS visitors and crawlers.
2. Hide the poster during the intro and make it lazy. The poster then counts as a lazy LCP image on repeat visits, which Lighthouse flags.

Tried and rejected: inlining the stylesheet into the HTML (`experimental.inlineCss`). It made FCP and LCP slightly worse (row (d)), so it was reverted.

## Bundles

`ANALYZE=true npm run build` writes `.next/analyze/client.json` (`@next/bundle-analyzer`, now a dev dependency).

| Route | Before: size / First Load JS | After |
|---|---|---|
| `/` | 19.6 kB / 176 kB | 12.7 kB / 119 kB |
| `/privacy` | 164 B / 106 kB | 164 B / 106 kB |
| Shared by all | 103 kB | 103 kB |

**Ten largest modules, before (gzip).** The first one, the framework chunk, is Pages Router only and not loaded by these App Router pages.

| KB | Chunk | Module | Loaded |
|---|---|---|---|
| 62.3 | framework | react-dom (Pages Router copy) | never |
| 52.9 | 4bd1b696 | react-dom client | first load |
| 19.2 | c15bf2b0 | gsap-core | first load |
| 13.8 | 802 | gsap/ScrollTrigger | first load |
| 7.7 | 802 | gsap CSSPlugin | first load |
| 7.5 | 255 | react-server-dom-webpack client | first load |
| 7.3 | main | next router (Pages) | never |
| 6.8 | 161 | zod schemas | when the contact form is focused |
| 5.2 | 802 | lenis | first load |
| 4.5 | app/page | content/site.ts | first load |

**After.** GSAP (19.3 + 13.8 + 7.9 KB), ScrollTrigger's Observer (3.2 KB) and Lenis (5.2 KB) are now async chunks. They load after hydration and are counted in no First Load JS. `content/site.ts` in the page chunk dropped from 4.5 to 2.1 KB, because the static sections render on the server. The remaining first-load modules are React and Next's runtime.

Two items Lighthouse still reports, both inside Next's own shared chunk and not fixable from this project: 21 KB of unused JS, and 12 KB of legacy polyfills.

## Fonts

next/font, self-hosted, latin subset, `display: swap`, all preloaded. No font file is render-blocking (swap), and the only render-blocking request is the stylesheet (9 KB).

| Before | Weight / style | File | KB |
|---|---|---|---|
| Instrument Serif | 400 | e6099e24... | 15 |
| Instrument Serif | 400 italic | 9cc5b37a... | 15 |
| Hanken Grotesk | 400, 500, 600 (variable) | 313510e2... | 34 |
| IBM Plex Mono | 400 | cdec7fa3... | 10 |
| Cormorant Garamond | 500 | f2b90c69... | 23 |
| Cormorant Garamond | 500 italic | 920470eb... | 24 |
| Outfit | 300, 400 (variable) | 7b0b24f3... | 32 |
| **Total** | 7 files | | **152** |

After: Cormorant Garamond 500 roman and italic, and Outfit 300/400, in three files totalling **78 KB**. The `serif` role now maps to Cormorant Garamond, and `sans` and `mono` to Outfit (`app/globals.css`). `scripts/make-og-image.mjs` still draws the share image with the Instrument Serif and Hanken TTFs at build time. Those files are not served to visitors.

## Images

Method: fresh Chrome profile with the cache off, first visit (intro plays), then the whole page scrolled and the slider clicked through. One row per URL; the same file asked for twice counts once, because the browser serves the second request from memory cache.

The check is cover-aware: a landscape photo in a portrait box is cropped to the box's height, so it needs `box height x photo aspect` pixels, not the box width. A file is flagged when it is wider than 1.5 times what the box needs.

Changes in (a):

- **Hero poster.** It now has the photo grade. AVIF (78 KB) comes first, with WebP (90 KB) and JPEG as fallbacks, all at 1920x1080 with width and height set. `fetchpriority=high` is on the image. It stays on the site's own origin (`public/media/fresca-hero-poster-v2.*`): no extra connection before first paint.
- **LCP preload follows the intro.** The `<head>` script preloads the intro's first frame when the intro plays, and the poster (AVIF) when it doesn't (repeat visits, reduced motion).
- **Cover-aware `sizes`.** `Photo` takes `box` (the box's aspect) and scales `sizes` so cropped photos get a file that is sharp after the crop. The Approach photos were blurry before at 1440 (a 480 file in a box needing 700). Their `sizes` now also follow the measured layout (`min(36vw, 380px)` and so on).
- **Unchanged.** Every photo is AVIF first with WebP fallback, lazy except the hero, sits in a fixed-aspect box (CLS 0) and has width and height. The slider renders only the current slide and its neighbours. No image loads without being shown: the three intro frames are shown during the intro, then hidden.

No PNG or JPEG is requested where AVIF or WebP exists, and no image is over 250 KB. Only the film is (excluded from the targets).

The "over 1.5x" flags in the 1440 table come from the width ladder (480, 768, 1200, 1600, 2000), seen at a 1x pixel ratio. A 509 px box takes the next step up, the 768 file. On 2x screens, which most 1440-wide laptops are, the same box needs 1018 px and takes 1200. Adding 640 and 960 to the ladder would close the gap at 1x, for about 400 more files in `public/images/`.

### Before (`c10ffcc`)


**390 px** (device pixel ratio 3, whole page scrolled)

| File | Rendered box | File width | Format | KB | Flags |
|---|---|---|---|---|---|
| /media/fresca-hero-poster.webp | 413x895 | 1920 | WEBP | 78 |  |
| /images/g1/walnut-island-kitchen-1200.avif | 0x0 | 1200 | AVIF | 77 | intro frame (hidden after the intro) |
| /images/g1/black-hood-kitchen-island-768.avif | 229x206 | 768 | AVIF | 27 |  |
| /images/g1/blush-guest-bedroom-768.avif | 179x286 | 768 | AVIF | 52 |  |
| /images/g1/subway-tile-secondary-bath-768.avif | 229x367 | 768 | AVIF | 50 |  |
| /images/g1/sectional-living-room-1200.avif | 0x0 | 1200 | AVIF | 83 | intro frame (hidden after the intro) |
| /images/g1/iron-bed-bedroom-1200.avif | 0x0 | 1200 | AVIF | 138 | intro frame (hidden after the intro) |
| /fresca-hero-720.mp4 (film, pub-364f647b29874b09922e1889f267c323.r2.dev) | full screen | | MP4 | 1514 | over 250 KB (film, excluded from targets) |
| /images/g1/two-story-living-room-768.avif | 179x286 | 768 | AVIF | 82 |  |
| /images/g1/lantern-pendant-kitchen-wide-768.avif | 229x206 | 768 | AVIF | 41 |  |
| /images/g1/stenciled-ceiling-guest-bath-768.avif | 179x286 | 768 | AVIF | 48 |  |
| /images/g1/bay-window-dining-768.avif | 229x367 | 768 | AVIF | 55 |  |
| /images/g1/mosaic-fireplace-family-room-1200.avif | 358x269 | 1200 | AVIF | 100 |  |
| /images/g1/cognac-linen-living-room-wide-1200.avif | 358x269 | 1200 | AVIF | 128 |  |
| /images/g1/linen-coastal-bedroom-1072.avif | 358x269 | 1072 | AVIF | 141 |  |
| /images/g1/freestanding-tub-bath-1200.avif | 358x224 | 1200 | AVIF | 62 |  |
| /images/g1/black-hex-shower-1200.avif | 358x224 | 1200 | AVIF | 87 |  |
| /images/g1/bay-window-sitting-room-1200.avif | 358x224 | 1200 | AVIF | 63 |  |
| /images/g1/navy-chair-great-room-1200.avif | 258x322 | 1200 | AVIF | 72 |  |
| /images/g1/color-floor-plan-768.avif | 200x125 | 768 | AVIF | 14 |  |
| /images/g1/blue-gray-island-kitchen-1200.avif | 258x322 | 1200 | AVIF | 71 |  |
| /images/g1/kitchen-material-board-768.avif | 200x125 | 768 | AVIF | 26 |  |
| /images/g1/glass-pendants-crop-960.avif | 258x322 | 960 | AVIF | 60 |  |
| /images/g1/lighting-ceiling-plan-768.avif | 200x125 | 768 | AVIF | 14 |  |

Total 3083 KB including the film.

**1440 px** (device pixel ratio 1, whole page scrolled)

| File | Rendered box | File width | Format | KB | Flags |
|---|---|---|---|---|---|
| /media/fresca-hero-poster.webp | 1526x954 | 1920 | WEBP | 78 |  |
| /images/g1/walnut-island-kitchen-1600.avif | 0x0 | 1600 | AVIF | 133 | intro frame (hidden after the intro) |
| /images/g1/black-hood-kitchen-island-480.avif | 289x260 | 480 | AVIF | 14 |  |
| /images/g1/two-story-living-room-480.avif | 344x551 | 480 | AVIF | 37 |  |
| /images/g1/subway-tile-secondary-bath-480.avif | 206x330 | 480 | AVIF | 22 | over 1.5x (needs 247) |
| /images/g1/blush-guest-bedroom-480.avif | 179x286 | 480 | AVIF | 24 | over 1.5x (needs 214) |
| /images/g1/sectional-living-room-1600.avif | 0x0 | 1600 | AVIF | 129 | intro frame (hidden after the intro) |
| /images/g1/iron-bed-bedroom-1600.avif | 0x0 | 1600 | AVIF | 216 | intro frame (hidden after the intro) |
| /fresca-hero-1080.webm (film, pub-364f647b29874b09922e1889f267c323.r2.dev) | full screen | | WEBM | 1597 | over 250 KB (film, excluded from targets) |
| /images/g1/lantern-pendant-kitchen-wide-480.avif | 179x161 | 480 | AVIF | 19 | over 1.5x (needs 215) |
| /images/g1/stenciled-ceiling-guest-bath-480.avif | 151x242 | 480 | AVIF | 22 | over 1.5x (needs 182) |
| /images/g1/bay-window-dining-480.avif | 234x374 | 480 | AVIF | 26 | over 1.5x (needs 279) |
| /images/g1/mosaic-fireplace-family-room-1200.avif | 795x596 | 1200 | AVIF | 100 | over 1.5x (needs 798) |
| /images/g1/cognac-linen-living-room-wide-1200.avif | 795x596 | 1200 | AVIF | 128 | over 1.5x (needs 795) |
| /images/g1/linen-coastal-bedroom-1072.avif | 795x596 | 1072 | AVIF | 141 |  |
| /images/g1/freestanding-tub-bath-768.avif | 509x318 | 768 | AVIF | 30 | over 1.5x (needs 509) |
| /images/g1/black-hex-shower-768.avif | 509x318 | 768 | AVIF | 43 | over 1.5x (needs 509) |
| /images/g1/bay-window-sitting-room-768.avif | 509x318 | 768 | AVIF | 31 | over 1.5x (needs 509) |
| /images/g1/navy-chair-great-room-480.avif | 377x471 | 480 | AVIF | 17 |  |
| /images/g1/glass-pendants-crop-480.avif | 377x471 | 480 | AVIF | 20 |  |
| /images/g1/blue-gray-island-kitchen-480.avif | 377x471 | 480 | AVIF | 17 |  |
| /images/g1/color-floor-plan-480.avif | 293x183 | 480 | AVIF | 7 | over 1.5x (needs 317) |
| /images/g1/kitchen-material-board-480.avif | 293x183 | 480 | AVIF | 13 | over 1.5x (needs 301) |
| /images/g1/lighting-ceiling-plan-480.avif | 293x183 | 480 | AVIF | 7 | over 1.5x (needs 314) |

Total 2871 KB including the film.

### After (`944aad1`)


**390 px** (device pixel ratio 3, whole page scrolled)

| File | Rendered box | File width | Format | KB | Flags |
|---|---|---|---|---|---|
| /images/g1/black-hood-kitchen-island-1200.avif | 229x206 | 1200 | AVIF | 51 |  |
| /images/g1/lantern-pendant-kitchen-wide-1200.avif | 229x206 | 1200 | AVIF | 81 |  |
| /images/g1/two-story-living-room-768.avif | 179x286 | 768 | AVIF | 82 |  |
| /images/g1/blush-guest-bedroom-768.avif | 179x286 | 768 | AVIF | 52 |  |
| /images/g1/subway-tile-secondary-bath-1073.avif | 229x367 | 1073 | AVIF | 107 |  |
| /images/g1/stenciled-ceiling-guest-bath-768.avif | 179x286 | 768 | AVIF | 48 |  |
| /media/fresca-hero-poster-v2.avif | 413x895 | 1920 | AVIF | 77 |  |
| /images/g1/walnut-island-kitchen-1200.avif | 0x0 | 1200 | AVIF | 77 | intro frame (hidden after the intro) |
| /images/g1/sectional-living-room-1200.avif | 0x0 | 1200 | AVIF | 83 | intro frame (hidden after the intro) |
| /images/g1/iron-bed-bedroom-1200.avif | 0x0 | 1200 | AVIF | 138 | intro frame (hidden after the intro) |
| /fresca-hero-720.mp4 (film, pub-364f647b29874b09922e1889f267c323.r2.dev) | full screen | | MP4 | 1514 | over 250 KB (film, excluded from targets) |
| /images/g1/bay-window-dining-1200.avif | 229x367 | 1200 | AVIF | 118 |  |
| /images/g1/cognac-linen-living-room-wide-1200.avif | 358x269 | 1200 | AVIF | 128 |  |
| /images/g1/linen-coastal-bedroom-1072.avif | 358x269 | 1072 | AVIF | 141 |  |
| /images/g1/mosaic-fireplace-family-room-1200.avif | 358x269 | 1200 | AVIF | 100 |  |
| /images/g1/freestanding-tub-bath-1200.avif | 358x224 | 1200 | AVIF | 62 |  |
| /images/g1/black-hex-shower-1200.avif | 358x224 | 1200 | AVIF | 87 |  |
| /images/g1/bay-window-sitting-room-1200.avif | 358x224 | 1200 | AVIF | 63 |  |
| /images/g1/navy-chair-great-room-1600.avif | 258x322 | 1600 | AVIF | 120 |  |
| /images/g1/color-floor-plan-768.avif | 200x125 | 768 | AVIF | 14 |  |
| /images/g1/blue-gray-island-kitchen-1600.avif | 258x322 | 1600 | AVIF | 110 |  |
| /images/g1/kitchen-material-board-768.avif | 200x125 | 768 | AVIF | 26 |  |
| /images/g1/lighting-ceiling-plan-768.avif | 200x125 | 768 | AVIF | 14 |  |
| /images/g1/glass-pendants-crop-960.avif | 258x322 | 960 | AVIF | 60 |  |

Total 3353 KB including the film.

**1440 px** (device pixel ratio 1, whole page scrolled)

| File | Rendered box | File width | Format | KB | Flags |
|---|---|---|---|---|---|
| /images/g1/sectional-living-room-1600.avif | 0x0 | 1600 | AVIF | 129 | intro frame (hidden after the intro) |
| /images/g1/iron-bed-bedroom-1600.avif | 0x0 | 1600 | AVIF | 216 | intro frame (hidden after the intro) |
| /images/g1/walnut-island-kitchen-1600.avif | 0x0 | 1600 | AVIF | 133 | intro frame (hidden after the intro) |
| /media/fresca-hero-poster-v2.avif | 1526x954 | 1920 | AVIF | 77 |  |
| /images/g1/black-hood-kitchen-island-480.avif | 289x260 | 480 | AVIF | 14 |  |
| /images/g1/blush-guest-bedroom-480.avif | 179x286 | 480 | AVIF | 24 | over 1.5x (needs 214) |
| /images/g1/subway-tile-secondary-bath-480.avif | 206x330 | 480 | AVIF | 22 | over 1.5x (needs 247) |
| /images/g1/two-story-living-room-480.avif | 344x551 | 480 | AVIF | 37 |  |
| /fresca-hero-1080.webm (film, pub-364f647b29874b09922e1889f267c323.r2.dev) | full screen | | WEBM | 1597 | over 250 KB (film, excluded from targets) |
| /images/g1/lantern-pendant-kitchen-wide-480.avif | 179x161 | 480 | AVIF | 19 | over 1.5x (needs 215) |
| /images/g1/stenciled-ceiling-guest-bath-480.avif | 151x242 | 480 | AVIF | 22 | over 1.5x (needs 182) |
| /images/g1/bay-window-dining-480.avif | 234x374 | 480 | AVIF | 26 | over 1.5x (needs 279) |
| /images/g1/cognac-linen-living-room-wide-1200.avif | 795x596 | 1200 | AVIF | 128 | over 1.5x (needs 795) |
| /images/g1/linen-coastal-bedroom-1072.avif | 795x596 | 1072 | AVIF | 141 |  |
| /images/g1/mosaic-fireplace-family-room-1200.avif | 795x596 | 1200 | AVIF | 100 | over 1.5x (needs 798) |
| /images/g1/freestanding-tub-bath-768.avif | 509x318 | 768 | AVIF | 30 | over 1.5x (needs 509) |
| /images/g1/black-hex-shower-768.avif | 509x318 | 768 | AVIF | 43 | over 1.5x (needs 509) |
| /images/g1/bay-window-sitting-room-768.avif | 509x318 | 768 | AVIF | 31 | over 1.5x (needs 509) |
| /images/g1/navy-chair-great-room-768.avif | 377x471 | 768 | AVIF | 36 |  |
| /images/g1/blue-gray-island-kitchen-768.avif | 377x471 | 768 | AVIF | 36 |  |
| /images/g1/glass-pendants-crop-480.avif | 377x471 | 480 | AVIF | 20 |  |
| /images/g1/color-floor-plan-480.avif | 293x183 | 480 | AVIF | 7 | over 1.5x (needs 317) |
| /images/g1/kitchen-material-board-480.avif | 293x183 | 480 | AVIF | 13 | over 1.5x (needs 301) |
| /images/g1/lighting-ceiling-plan-480.avif | 293x183 | 480 | AVIF | 7 | over 1.5x (needs 314) |

Total 2908 KB including the film.

### First-view transfer

First view means everything requested in the first 6 s of a fresh visit with no scrolling. The intro runs during this time.

| | 390 before | 390 after | 1440 before | 1440 after |
|---|---|---|---|---|
| Total, film excluded | 864 KB | 1083 KB | 1010 KB | 939 KB |
| Images | 505 | 796 | 653 | 652 |
| Fonts | 152 | 78 | 152 | 78 |
| JS (all chunks, including the async GSAP and Lenis) | 176 | 171 | 176 | 171 |
| CSS | 9 | 9 | 9 | 9 |
| HTML | 18 | 28 | 18 | 28 |
| Hero film (excluded) | 1514 (720p mp4) | 1514 | 1597 (1080p webm) | 1597 |

390 is measured at a 3x pixel ratio, the heaviest case. The HTML grew by 10 KB (Brotli) because the static sections are now server components: their markup is in the HTML and in the React payload, instead of in the JS.

## Third-party origins

None besides the media bucket: every request is to the site itself, plus the hero film from `NEXT_PUBLIC_MEDIA_BASE`. In this build that is still the dev `r2.dev` URL (`.env.local`). For production it should be `https://media.frescainteriordesign.com` (`.env.example`, docs/DEPLOY.md step 6). The CSP's `img-src` and `media-src` take that host at build time.

## CSS

Tailwind purge works: one stylesheet, 36 KB raw, **8.5 KB gzipped**. Lighthouse finds no unused-CSS savings. Coverage over a full scroll at 390 and 1440 (menu opened and closed) leaves 10.4 KB raw unused, about 2.5 KB gzipped. All of it is conditional and needed: hover and focus states, reduced-motion overrides, the intro's pre-paint rules (unused once it has played), privacy and 404 page classes, Tailwind's preflight for elements this page lacks, and form error states. No unused global CSS over 5 KB.

## Caching and headers

Checked with `curl -sI` against the preview:

| Path | Cache-Control |
|---|---|
| `/`, `/privacy`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/favicon.ico` | `public, max-age=0, must-revalidate` (revalidate by ETag on every visit, so a deploy shows at once). Before: `s-maxage=31536000` only. |
| `/_next/static/*` (JS, CSS, fonts) | `public, max-age=31536000, immutable`. Before: `max-age=0, must-revalidate`. |
| `/images/*`, `/media/*` | `public, max-age=31536000, immutable` (unchanged) |
| 404 | `private, no-cache, no-store` (Next's default) |

- **Content-Security-Policy** on every page: `default-src 'self'`; script and style `'self' 'unsafe-inline'`; `img-src` and `media-src` add the media origin; `object-src 'none'`; `frame-ancestors 'none'`; `form-action 'self'`; `upgrade-insecure-requests`. `'unsafe-inline'` is needed for the prerendered pages, which have no per-request nonce (Lighthouse notes it).
- **Other headers.** `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` are also set. `x-powered-by` is gone (`poweredByHeader: false`).
- **Brotli** is on for HTML, JS and text routes (`content-encoding: br`). Cloudflare applies it at the edge in production too.

**Cache rule for the media domain**, to add once `media.frescainteriordesign.com` is attached to the R2 bucket. Cloudflare dashboard, the zone, **Caching**, **Cache Rules**, **Create rule**:

- When: hostname equals `media.frescainteriordesign.com`
- Cache eligibility: eligible for cache
- Edge TTL: override origin, 1 year
- Browser TTL: override origin, 1 year

Film files are never overwritten in place (renamed, docs/DEPLOY.md), so a year is safe.

## Motion

- **Animated properties.** GSAP animates `transform` and `opacity` only, with two paint-only exceptions: `clip-path` for the reveal wipes (hero intro window, slider frame and slide wipe, plate unmasking) and `color` on the promise numbers. Nothing animates `top`, `left`, `width`, `height` or margins.
- **Scroll work runs once per frame.** ScrollTrigger and Lenis run on GSAP's single `requestAnimationFrame` ticker. The header's past-the-hero check was a raw scroll listener calling `getBoundingClientRect` on every event; it is now rAF-throttled. Every listener is removed on unmount.
- **Reduced motion.** `prefers-reduced-motion` disables every GSAP timeline (all inside `matchMedia("(prefers-reduced-motion: no-preference)")`) and Lenis (never created). The studio-wall caption fade, which used to run under any setting, is now inside that query too. The intro does not play.
- **The intro cannot hang.** GSAP is now a separate chunk, so if the intro has not started 5 s after the page starts, the inline script removes `html.intro` and the finished hero shows.

## Accessibility

Contrast was the only failure (axe "serious"), in three places:

| Element | Before | After |
|---|---|---|
| Plate captions (PL number, location, note), 11 to 12 px | ink at 55%, 3.71:1 | ink at 65%, 5.05:1 |
| Promise numbers, start of the darken-on-scroll | `#b5afa3`, 1.94:1 | `#8a8478`, 3.32:1 (30 px, large text needs 3:1) |
| About quote words, start of the light-up | opacity 0.14, 1.32:1 | opacity 0.5, 3.20:1 (large text) |

axe-core 4.14.1 on the home page at 390 and 1440, run both after the intro at the top and after scrolling to the bottom: **0 violations** of any impact. Lighthouse accessibility 100.

## React Doctor

`npx react-doctor@0.9.23 . --no-telemetry --no-supply-chain`: 14 findings before, 5 after, all 5 judged false positives.

Fixed (commit `944aad1`):

- **Contact form double submit.** The guard read `status` from state, so a fast double click could post twice. A ref now guards it (three clicks, one POST) and is reset on failure.
- **Ref written during render** (`useMotion` in `lib/gsap.ts`): it is now updated in a layout effect. `useEffectEvent` would be the modern form, but the React build bundled with Next 15 does not export it, and the build failed with it.
- **Effect cleanup** in SmoothScroll: refresh does nothing after unmount, and Lenis's scroll subscription is removed explicitly.
- **Permanent `will-change: clip-path`** on the hero and the slider frame: removed.
- **Menu section lookup** used `querySelector(href)`, which throws on a non-`#` href. It now uses `getElementById`.
- **Hook dependencies.** The `touched` state was only read in handlers; it is now a ref. The Escape handler effect was also flagged; `closeMenu` is a stable `useCallback`, so no change was needed there.
- **Non-component exports.** `photoSrcSet` moved to `lib/photos.ts`, and the Copy helpers are now private.

False positives, left as is:

- **Index keys** on the quote words and the wall items: static lists that never reorder or filter.
- **Unchecked fetch status** in ContactForm: `res.ok` is checked before the body is trusted.
- **State set in a mount effect** in Hero: deliberate. It reads the class the pre-paint script set, and reading it during render would make server and client markup differ.
- **Effect cleanup** in SmoothScroll: the static check cannot follow cleanup assigned inside the async loader. The cleanup is there.

## Screenshots

Production preview, after all fixes: `docs/screens/perf/`. Hero, plate wall, slider, plan panel and Approach at 1440 and 390.

## (01) studio wall, bigger plates (5 December 2026)

Plates now span columns of the 12-column grid: landscape 7 and portrait 5 from 1024px, 10 and 7 from 600px, full width under 600px. They have their own srcset ladder (`<name>-p<width>`, scripts/grade-images.mjs): landscape 480 / 800 / 1100 / 1394, portrait 480 / 600 / 800 / 986. The largest file is 1.3x the plate's width at 1920. AVIF is quality 50 with 4:2:0 chroma and WebP is quality 72, lower than the rest of the site, so that the wall costs about what the small plates did. `sizes` is the column width at each breakpoint. The one exception is Pl. 01 (`cropSizes`, 7 December): the wide kitchen photo is shown about 1.34x the plate's width, so its `sizes` is widened by that factor and 1x screens get a file that is sharp after the crop.

Wall image bytes, cold load, then scrolled through the section (Chrome, `next start`). The files chosen by Safari 27 at 1440 1x were the same as Chrome's.

| Viewport | Before | After | |
|---|---|---|---|
| 1440x900, 1x | 166,087 B | 178,401 B | +7.4% |
| 1440x900, 2x | 397,448 B | 405,690 B | +2.1% |
| 1920x1080, 1x | 225,642 B | 287,557 B | +27.4% |
| 1920x1080, 2x | 474,427 B | 405,690 B | -14.5% |
| 1440x900 1x, at load before any scroll | 98,274 B | 43,446 B | |

Lighthouse mobile on the OpenNext preview, three runs: score 83 / 83 / 83, LCP 4640 / 4579 / 4591 ms, CLS 0 / 0 / 0, FCP 1377 / 1364 / 1363 ms, TBT 19 / 13 / 20 ms.

After `cropSizes` on Pl. 01 (7 December): at 1440 1x it loads the 1100 file (31,312 B) in place of the 800 (19,692 B). The wall at 1440 1x is 190,021 B, +14.4% on before; at 1440 2x it is unchanged (405,690 B, already the largest file); at 1920 1x 300,331 B (+33.1%). At 390 3x Pl. 01 now takes the 1394 file.

## (04) Approach at 2x with trackpad scrolling (branch `approach-one-room`, 10 December 2026)

Reported stutter on a Retina MacBook with a trackpad, mainly in steps 01, 04 and 05. Reproduced in Chrome for Testing (headless, hardware GPU: Apple M5 Pro through ANGLE Metal) at 1440x900, deviceScaleFactor 2, with trackpad-style wheel input: flicks of 12 small deltas 8 ms apart, then momentum decaying 4.5% per 16 ms, repeated until the page had actually scrolled through the whole pin, then back. Frames counted from Chrome's own frame reporting in a DevTools trace (`PipelineReporter`, `STATE_DROPPED`), not from requestAnimationFrame, which never showed a frame over 17 ms in any run: every dropped frame was lost between the renderer's submit and presentation, with 2 to 6 ms of main-thread work.

| Chrome, 2x, trackpad-style scroll, full pin both ways | Dropped frames | Worst frame |
|---|---|---|
| Before (`a3ad5a3`) | 309 | about 50 ms |
| Stage animations off, `scrub: 1.2` kept | 944 | about 50 ms |
| `scrub: 1.2` kept, no pin | 0 | 16.7 ms |
| Timeline locked to the scroll (`scrub: true`) | 0 | 16.7 ms |
| Timeline eased in the section's own tick (0.3 s), any render point | 261 to 373 | 33 to 50 ms |
| Final (`3b0576b` and later) | 0 | 16.7 ms |

Cause: the timeline lagging the scroll (ScrollTrigger's scrub catch-up) under the transform pin. Decision (approved): the stage follows Lenis's smoothed scroll directly; the timeline is set from the pin's progress in the pin's own update, and Lenis is the only easing. The grain overlay, clip-path reveals, photo decoding and per-element layers were also changed as asked; none of them changed the dropped-frame count on its own.

Final build, other engines (frame times from requestAnimationFrame): Safari 27.2 through safaridriver (1x: the only display attached is external), worst 20 ms and 18 ms in two runs, none over 20 ms; Playwright WebKit at 2x, worst 18 to 20 ms, none over 20 ms. Layers while pinned: about 94 (35 before the section, 51 after); giving every animated element its own layer (about 140 more) cost WebKit 35 to 45 ms frames at the pin's start and release, so only the large animated areas have one, removed once the released panel leaves the screen.

Local Safari and WebKit testing needs the proxy in docs/DEPLOY.md section 12.

Steps 03 Furniture and 04 Lighting were then lengthened from 1.5 to 2 screens each (pin 8.5 to 9.5 screens): with no scrub trail, a brisk flick of about 1,200 px/s played either sequence in about a second. Re-measured: Chrome at 2x, 0 dropped frames; Safari, worst 19 ms, none over 20 ms.

### Step 04's shake, and the hand-offs (14 December 2026)

Every frame of step 04 was captured at 1920x1080, 2x, 12px of scroll apart, and compared with the one before. No frames were being dropped (Chrome: worst 16.8 ms before and after); the shake was in the pixels. A light coming on should only ever brighten a pixel, so pixels that brighten and then darken (or the reverse) between three frames are the shimmer.

| Step 04 | Before | After |
|---|---|---|
| Pixels changing with the scroll held still, 7 positions | 0 (once, 620,000 as a pool re-rastered late) | 0 (27 pixels by 1 level at one position) |
| Reversing pixels while the three lights come on | 253,305 | 0 |
| What moves while they do | the pools (scaled 0.15 to 1) | nothing: opacity only |

Cause: scaling a soft gradient sends each of its 8-bit contours outward every frame, under plan lines that do not move. Each pool is now two fixed-size gradients, shown by opacity. Furniture, markers, lamps, the caption and the tray's surfaces also gained and lost a compositor layer mid-step (by overlap, or from GSAP's 3D transforms while a tween runs); they now have one for the whole pin. The one change left inside the stage is the lamps photo's circle, whose rounded clip is created as it opens. The carpet tile's live SVG noise filter is now an image (scripts/make-approach-carpet.mjs).

The stage is never at rest for more than 0.3 of the timeline's seconds (before: 4.1 in 01, 3.2 in 02, 1.3 in 03, 5.3 in 05): each step's sequence now ends where the step does.

Frame times over the pin both ways: Chrome at 2x, worst 16.8 ms, 1 frame dropped (the same before). Playwright WebKit at 2x, worst 19 to 22 ms in four control runs; spikes near 190 ms appeared in some runs of both the old build and the new one, as the tray comes back into view, and were not traced to one layer. Safari itself was not measured: safaridriver could not open a session.

## (01) studio wall, rebalanced (10 December 2026)

From 1024px plates span 5.5 columns (landscape) and 4 (portrait), never taller than 70% of the screen; 600 to 1023px and under 600px are unchanged. They alternate left and right, each top computed in CSS from the plates above it (app/globals.css, `.wall`). New ladder: landscape 480 / 640 / 840 / 1130, portrait 480 / 600 / 790 (the 480 and 600 files are byte-identical to before); `sizes` is the column width capped at 70vh's width, so no larger file is fetched. Same quality settings.

| Section height | origin/main | before | after |
|---|---|---|---|
| 1440x900 | 2025 px, 2.25 screens | 6140 px, 6.82 | 2497 px, 2.77 (1.23x origin/main) |
| 1920x1080 | 2430 px, 2.25 screens | 8278 px, 7.66 | 3152 px, 2.92 (1.30x origin/main) |

Wall image bytes, cold load then scrolled through (Chrome, `next start`): 1440 1x 129,131 B (was 190,021), 1440 2x 287,669 B (was 405,690), 1920 1x 193,997 B (was 300,331), 1920 2x 287,669 B (was 405,690). CLS 0 at all four.

## (01) studio wall, polished (10 December 2026)

Two flex columns in one grid cell (app/globals.css, `.wall`): outer edges on the page
padding, inner edges on column lines. Landscape plates span 5 columns and portraits 4,
stepping down a column where 4 would be taller than 70vh (portraits are 3 columns at
1920x1080). Each plate starts clamp(72px, 9vh, 120px) under the caption above it in its
column. The statement ("A fresh / home, / considered." and the intro) is one block
between the portrait columns, centred on Pl. 02 and Pl. 03 together, at least 40px
from everything. Only three things move: each plate's wipe-and-settle reveal (once),
the plates' drift (one speed for both columns, from when the section's top reaches the
top of the screen), and the statement's lines rising 90ms apart.

| Window | Section | vs origin/main (225vh) | Statement size | Nearest pair while scrolling |
|---|---|---|---|---|
| 1280x800 | 2,398px | 1.33x | 98px | 40px |
| 1440x900 | 2,663px | 1.32x | 112px | 40px |
| 1920x1080 | 3,032px | 1.25x | 152px | 40px |

CLS 0 at all three (and at 2x). `sizes` is an upper bound (the 70vh width), so where
portraits step down a column (1920x1080) a 1x screen fetches the 600w file for a 446px
plate.

## (01) studio wall, in rows (14 December 2026)

Four rows: Pl. 01 and 02, 03 and 04, 05 and 06, then 07 alone on the right with the
closing paragraph. The right plate is a third of the row's taller plate lower, from the
tops in odd rows and the bottoms in even ones; `clamp(96px, 12vh, 160px)` separates a
row's lowest caption from the next row's highest plate. Plates and the text beside them
drift together, so the rule holds while scrolling.

The rows do not fit 1.35x origin/main with portraits at 4 columns: they come to 1.81x at
1440x900 and 1.55x at 1920x1080 (even with no offset and no gaps, 1440 is 1.37x). So the
portrait's size is solved from the length (`--len: 1.35` in app/globals.css, `.wall`);
landscapes keep 5 columns. A larger `--len` gives larger portraits, up to 4 columns or
70vh.

| Window | Section | vs origin/main (225vh) | Landscape | Portrait (before) | Offset, rows 1 / 2 / 3 | Row gap |
|---|---|---|---|---|---|---|
| 1440x900 | 2,701px | 1.33x | 560px | 294px (443px) | 140 / 131 / 140px | 108px |
| 1920x1080 | 3,229px | 1.33x | 759px | 358px (446px) | 190 / 159 / 190px | 130px |

CLS 0 at both, scrolling through the section. On windows wide for their height the
landscapes alone take it slightly past the limit (1920x900: 1.37x, 1440x700: 1.41x).
Under 1024px every plate and paragraph is where it was.

## Motion polish, desktop (branch `approach-one-room`, 15 December 2026)

Production build (`next start`), headless Chrome for Testing 153 (Playwright 1.63, hardware GPU through ANGLE Metal) and Playwright WebKit, 2x. The whole page was scrolled forwards and back with trackpad-style input (flicks of 12 deltas 8 ms apart, then momentum decaying 4.5% per 16 ms, as in (04) above). The scripts are kept outside the repo.

**Method change.** Chrome no longer writes the frame state of `PipelineReporter` into DevTools JSON traces, so dropped frames are counted from the compositor's `DrawFrame` events instead: a gap of over 20 ms between two presented frames, during which requestAnimationFrame saw the page move on at least two consecutive frames. Gaps in the last pixel of Lenis's easing (1 px over five frames, nothing new to draw) are not counted. WebKit has no trace here, so its figures are requestAnimationFrame intervals. WebKit applies the CSP's `upgrade-insecure-requests` to `http://localhost`; the harness drops it from the document response, as scripts/safari-proxy.mjs does (without that the page loads unstyled).

**Frames over 20 ms, whole page both ways**

| | Before (HEAD `509ba7e`) | After |
|---|---|---|
| Chrome 1440x900 | 1 (46 ms, first wheel event) | 0 |
| Chrome 1920x1080 | 1 (51 ms, first wheel event) | 1 (36 ms, first wheel event) |
| WebKit 1440x900 | 3 (34 ms About, 27 and 22 ms Approach) | 1 (21 ms, Approach pin start) |
| WebKit 1920x1080 | 4 to 7 (worst 197 to 223 ms) | 4 (207, 147, 67, 25 ms) |
| CLS | 0 | 0 |

- **First wheel event (Chrome).** The main thread spends 25 to 30 ms at the start of the frame that handles the first wheel event, with nothing traced inside it. A page holding one 20,000 px gradient shows the same frame, 43 to 51 ms, in 6 of 6 runs, and it is gone after any earlier wheel event. It is the browser's, not the site's.
- **WebKit, 1920x1080, scrolling back up.** Before: 170 to 223 ms as the Approach panel comes back into the pin (its ~90 layers were rebuilt, `.ap-pinned`), as the panel leaves the bottom of the screen above (03) (the layers torn down), and at the step 02 to 01 boundary. The layers now stay on once the pin has started, which removed the second and made the first 147 + 67 ms. The step 02 to 01 frame (about 207 ms, the same in HEAD) is not explained: decoding the tray photos ahead, and fading them to 0.001 rather than 0, both left it unchanged. Not fixed.
- WebKit's interaction frames are the same in HEAD and after: the hero handoff has frames up to 83 to 89 ms (the preloader's hand-over to the film), the menu one of 22 to 34 ms opening and closing.

**One motion system.** `lib/motion.ts` and `--rv-*` in app/globals.css: one easing, cubic-bezier(.22,.61,.36,1), and three durations, S 0.6 s (fades), M 0.9 s (lines, hairlines, the counter), L 1.4 s (photo wipes). Converted to transform or opacity:

| Was | Now |
|---|---|
| Plate reveal: `clip-path` inset wipe | `.pl-wipe` rises from below the frame while `.pl-img` moves down by the same amount |
| (02) scroll opening: `clip-path` inset 24% / 28% | scale on `.sc-media`, the inverse on `.sc-zoom`, written together each frame |
| Slide change: `clip-path` wipe | `.sc-slide` slides in while its photo moves the other way |
| Hero brush underline: `clip-path` transition | mask and contents translate in opposite directions |
| Promise numbers: `color` | an ink copy fades in over the light number |
| FAQ icon: `background-color` | an ink disc fades in behind the + |

Left as they are: the preloader's pencil drawing (`stroke-dashoffset`, an SVG drawing that no transform can make), and hover states (`.btn` and arrow colours, the Modalor credit's underline from its skill). The header's text colour changes once as it passes the hero, 200 ms.

**Pinned sections.** Every ScrollTrigger on the page now has `scrub: true` or none. (02) Selected projects is a sticky pin and was `scrub: 1.2` (Karen, round 3); it now follows the scroll, with Lenis as the only easing (CLAUDE.md). The promise numbers went from `scrub: 0.8` to `true` with their conversion.

**Section boundaries.** Every timed reveal starts through lib/revealQueue.ts: a reveal in a new section waits for the previous section's reveals to finish and starts at least 150 ms after the last of them. Logged over the whole scroll: 51 reveals, 0 starting while another section's was running, closest 643 ms (1440) and 1,183 ms (1920).

**Studio wall.** There is no drift (removed earlier): sampled every frame through the section, no plate or paragraph moved against the scroll (0 px at 1440 and 1920). With trackpad scrolling every reveal had finished 3.1 to 3.25 s before (02) came into view; on a faster scroll, any still running is brought to its end over 0.3 s once (02) is half a screen away.

**Interactions** (Chrome, 1440x900 2x, three runs; frames over 20 ms and layout shifts other than the click's own)

| | Runs | Frames over 20 ms | Shifts |
|---|---|---|---|
| Hero handoff (preloader to settled) | lines M, fades S, underline M | 0 (one 33 ms frame in the first run after a server start) | 0 |
| Header to solid | 200 ms | 0 | 0 |
| Menu open / close | 1.08 s (panel 300 ms, links S from 240 ms, 60 ms apart) / 0.21 s | 0 / 0 | 0 |
| Slider arrows | 1.43 to 1.46 s (photo decoded, 30 to 60 ms, then L) | 0 (one 133 ms frame in that same first run) | 0 |
| FAQ open | 0.65 s (answer fades up, S) | 0 | the answer opening (input-driven, not CLS) |

**Decoding.** Plate photos are fetched and decoded a screen ahead and every wipe waits for `img.decode()` (capped at 1.2 s); Reveal waits for any photo it holds; the slider decodes the incoming slide before its wipe; Approach decodes the tray photos too, and again whenever step 02 shows.

Recording: `docs/screens/motion/scroll-1440-60fps.mp4` (local, not committed: 15 MB), Chrome's own compositor frames at 1440x900, assembled at a constant 60 fps, so any frame Chrome did not produce shows as a held frame. Screenshots at 1440 and 390: `docs/screens/motion/`.

## Mobile (branch `approach-one-room`, 15 December 2026)

Production build (`next start`). Chrome for Testing 153 with mobile emulation (touch, mobile user agent, CPU throttled 4x); Playwright WebKit with an iPhone user agent and touch for Safari (no CPU throttle there). Sizes: iPhone SE 375x667 2x, iPhone 15 390x844 3x, iPhone 15 Pro Max 430x932 3x, Pixel 8 412x915 2.625x, iPad Mini 768x1024 2x. Each run loads the page cold, records the preloader and LCP, swipes the whole page, scrolls back through Approach, drags the before/after slider by touch, then shrinks the viewport by 42% for the keyboard and focuses every form field. Screenshots: `docs/screens/mobile/`.

| Check | SE | 15 | Pro Max | Pixel 8 | iPad Mini | Before the fixes |
|---|---|---|---|---|---|---|
| No horizontal scroll, nothing clipped or overlapping | pass | pass | pass | pass | pass | iPad Mini scrolled sideways (772px wide) |
| Tap targets 44px | pass | pass | pass | pass | pass | footer Studio 39px, FAQ 28px |
| Preloader timings (opening at 3.25s from its start) | 3.34s | 3.34s | 3.39s | 3.40s | 3.35s | same |
| Ring margin | 34px | 35px | 39px | 37px | 69px | same |
| Hero text hidden until 3.25s | 3.94s | 3.96s | 4.01s | 4.02s | 3.97s | same |
| LCP is the hero poster | **fail**: headline 3.94s, then tagline 4.19s | fail | fail | fail | fail | same (accepted 2 December) |
| Hero above the fold, header visible | pass (location ends 567 of 667) | pass | pass | pass | pass | same |
| Wall under 600px: one column, full-width plates, in order | pass | pass | pass | pass | n/a (two columns from 600px) | the quiet lines were hidden under 1024px |
| Wall captions 12px | pass | pass | pass | pass | pass | 11px |
| Approach blocks: play at 30% in view, once, under 6s | 4.92 to 4.99s, no restart | same | same | same | same | same |
| Before/after slider by touch, handle 44px | 50 to 20, knob 46px | same | same | same | same | same |
| Type floor 12px (Testimonials, About, FAQ, Contact; inputs 16px) | pass | pass | pass | pass | pass | 11px labels in About, the menu and the form |
| Form with the keyboard open | every field in view | same | same | same | same | message field half under the keyboard |
| Instagram icon centred on the x-height | 0 to 0.1px | same | same | same | same | same |
| CLS | 0 | 0 | 0 | 0 | 0 | 0 |

WebKit (SE, 15, Pro Max, iPad Mini) gave the same results, with Instagram within 0.5px and its LCP entry the header logo at 4.0s. The CLS figures are before the keyboard step: shrinking the emulated viewport moves the form, which a real keyboard (it does not resize the layout viewport) does not.

The Approach start is measured at the first change inside each block: blocks 03 and 05 first change some way into their sequence, so they read 0.5 to 0.7 in view; their trigger is the same `30% bottom` as the rest.

**Fixes.** Wall captions, About's labels, the menu's numbers and contact labels, the form labels and the compare tags are 12px under 1024px. The footer's links have 8px more target each side (`-mx-2 px-2`, nothing moves). The quiet lines show in the single column, right after their plate. A focused form field the keyboard covers is scrolled to the middle of what is left (ContactForm.tsx). Approach's lamp photo clips its opening circle sideways (`overflow-x: clip`), which had widened the page at 768px. The tray's tile labels (8px at 375) are part of the drawing and were left: at 12px "IRON" no longer fits its tile.

**Scroll at 390, 4x CPU** (touch swipes, the whole page down and up): no frame the compositor presented took over 33 ms while the page moved. requestAnimationFrame had 11 frames of two vsyncs (33.4 ms) and none longer; the worst five at About, Contact (twice), Approach and the top.

**Lighthouse mobile** on the OpenNext preview, Lighthouse 13.6.0, three runs: score 82 / 85 / 82, LCP 4765 / 4384 / 4795 ms, CLS 0 / 0 / 0, TBT 7 / 5 / 16 ms, FCP 1364 / 1363 / 1365 ms, images in the first view 337 KB. Against "(01) studio wall, bigger plates" above (83 x3, LCP 4579 to 4640, TBT 13 to 20): TBT lower, the LCP median 174 ms higher, inside this set's own spread of 411 ms.

**Image bytes, 390x844 3x, cold**, whole page swiped and every slide shown: main (`263e885`) 2,351,331 B, this branch 2,123,016 B (-9.7%). No image was more than 1.5x the width its box needs (cover-aware), so no srcset or sizes changed.

Reduced motion and no JavaScript at 390: every section in its final state, no preloader, no hidden text, no sideways scroll (`390-reduced-motion-*`, `390-no-js-*`).
