# Photo inventory

Every photograph the site shows, as of December 3, 2026 (main at `8a95bcf`).
No site changes were made for this. Contact sheet: [photo-inventory-sheet.jpg](photo-inventory-sheet.jpg)
(numbers match the table).

Sources: `content/site.ts` (every slot), `content/images.json` (served masters),
the rendered home page on the Cloudflare preview (checked against the DOM; the
work slider renders only the slides around the current one, so `site.ts` is the
full list), and the original files.

- **Original** is the file Karen sent: the numbered set in `~/Downloads/sd/FRESCA PHOTOS/<n>.png`,
  round 1 in `~/Downloads/karen-edits-photos/` (iPhone, about 1430 px),
  round 2 in `assets/source/karen-round2/` (iPhone, 4032 px).
- **Served** is the largest file the site serves (`public/images/g1/`). For the numbered set it
  comes from the enhanced upscale (`scripts/prepare-images.mjs`, `reference/upscale-matches.json`),
  so it is larger than Karen's original. Round 1 is served at its original size; round 2 is capped
  by `scripts/prepare-karen-round2.mjs`.
- Section names: Hero; (01) Studio wall (`#about`, plates Pl. 01 to Pl. 07); (02) Selected work
  (`#work`, slider); (03) Approach (`#approach`, Plan, Design and Light panels); (04) Working with
  us (`#process`, promise rows); (06) About (`#about-us`, no photos; portrait slot off).

## Table

| # | File | Sections that use it | Title on the site | City | Original (px) | Served (px) |
|---|---|---|---|---|---|---|
| 01 | `media/fresca-hero-poster-v3` | Hero (poster under the film; preloaded on every page); source of `og-image.jpg` | Not titled. `hero.image` alt calls it the Pl. 01 kitchen | Solana Beach (per the alt) | 1920 x 1080 (a frame of the hero film, not one of Karen's photos) | 1920 x 1080 |
| 02 | `black-hood-kitchen-island` (photo 2) | Studio wall Pl. 01 | Modern Coastal Kitchen | Solana Beach | 483 x 361 | 2400 x 1610 |
| 03 | `blush-guest-bedroom` (photo 37) | Studio wall Pl. 02 | Blush Primary Bedroom | Carmel Valley | 622 x 830 | 1792 x 2400 |
| 04 | `subway-tile-secondary-bath` (round 1) | Studio wall Pl. 03 | Coastal Secondary Bath | Stored as San Diego, not shown (CLAUDE.md) | 1073 x 1431 | 1073 x 1431 |
| 05 | `two-story-living-room` (photo 43) | Studio wall Pl. 04; Approach Plan panel | Two-Story Living Room | Carmel Valley | 627 x 818 | 1792 x 2400 |
| 06 | `lantern-pendant-kitchen-wide` (round 2) | Studio wall Pl. 05; Approach Design panel (photo and background); About detail crop | Kitchen with Lantern Pendant | Unknown ([PLACEHOLDER: location]) | 4032 x 3024 | 1600 x 1200 |
| 07 | `stenciled-ceiling-guest-bath` (round 2) | Studio wall Pl. 06; Approach Light panel; About detail crop; About portrait stand-in (slot off, not rendered) | Guest Bath with Stenciled Ceiling | Solana Beach | 3024 x 4032 | 1200 x 1600 |
| 08 | `bay-window-dining` (photo 4) | Studio wall Pl. 07 | Bay Window Dining | Unknown ([PLACEHOLDER: location]) | 518 x 692 | 1792 x 2400 |
| 09 | `mosaic-fireplace-family-room` (photo 41) | Selected work slide 1 | Coastal Blue Family Room | Del Mar | 974 x 727 | 2400 x 1792 |
| 10 | `cognac-linen-living-room-wide` (round 2) | Selected work slide 2; About detail crop | Cognac and Linen Living Room | Solana Beach | 4032 x 3024 | 2880 x 2160 |
| 11 | `gloss-kitchen` (photo 9) | Selected work slide 3 | Canyon View Sleek Modern Kitchen | Solana Beach | 958 x 718 | 1448 x 1086 |
| 12 | `white-oak-ceiling-bedroom` (round 1) | Selected work slide 4 | Primary Bedroom with White Oak Ceiling | Del Mar | 1065 x 1420 | 1065 x 1420 |
| 13 | `del-mar-primary-bath` (round 1) | Selected work slide 5 | Primary Bathroom with Custom Cabinetry | Del Mar | 1072 x 1430 (sent sideways as 1430 x 1072) | 1072 x 1430 |
| 14 | `linen-coastal-bedroom` (round 1) | Selected work slide 6 | Linen Coastal Bedroom | Del Mar | 1072 x 1430 (sent sideways as 1430 x 1072) | 1072 x 1430 |
| 15 | `freestanding-tub-bath` (photo 26) | Working with us, row 1 | Not titled | Unknown | 536 x 715 | 1792 x 2390 |
| 16 | `black-hex-shower` (photo 29) | Working with us, row 2 | Not titled | Unknown | 543 x 824 | 1610 x 2400 |
| 17 | `bay-window-sitting-room` (photo 39) | Working with us, row 3 | Not titled | Unknown | 561 x 374 | 2400 x 1601 |

Working with us had a fourth row, "Drawn before it's bought", shown with a plan drawing
(SVG) rather than a photo. It was removed in December 2026; the rows above are numbered
as they now appear.
Graded files in `public/images/g1/` that no section uses: `color-floor-plan`,
`kitchen-material-board`, `lighting-ceiling-plan` (boards), `glass-pendants-crop`,
`navy-chair-great-room`.

## Counts

- **Distinct photographs: 15**, in 16 files. Files 04 and 07 are the same shot of the same
  bathroom (round 1 and round 2 copies). The hero poster (01) is a film frame, not counted;
  with it, 17 distinct images.
- **Distinct rooms: 15.** Kitchen 01/02 is one room (poster and Pl. 01). 04 and 07 show one
  bathroom. Every other photo is a different room. Karen has said Pl. 03 is a different
  bathroom from Pl. 06, but no photo of it is on the site yet.
- **Distinct projects (homes): not known.** The site records a city per photo but not which
  home a photo belongs to. What the record supports:
  - Solana Beach: 02 (+01), 07, 10, 11. 02 and 11 are two different kitchens, so at least two homes.
  - Carmel Valley: 03, 05. At least one home.
  - Del Mar: 09, 12, 13, 14. At least one home.
  - No city: 06, 08, 15, 16, 17.
  - So at least four homes; the true number needs Karen. An earlier curation pass (not in the repo) grouped
    photos 1, 2, 3 and 4 (kitchen, great room, bay window dining) as one home with high
    confidence, which would put 08 in the Solana Beach kitchen's home; the rest of that
    grouping was low confidence.

## Used more than once

| File | Uses |
|---|---|
| 06 `lantern-pendant-kitchen-wide` | Pl. 05, Approach Design, About detail |
| 07 `stenciled-ceiling-guest-bath` | Pl. 06, Approach Light, About detail (and the About portrait stand-in, which is off) |
| 05 `two-story-living-room` | Pl. 04, Approach Plan |
| 10 `cognac-linen-living-room-wide` | Selected work, About detail |
| 04 + 07 | Same shot on Pl. 03 and Pl. 06 |
| 01 + 02 | Same kitchen in the hero and on Pl. 01 |

## Below 2000 px on the long edge

- **Originals:** every photo except the three round 2 files (06, 07, 10 at 4032 px).
  Numbered set originals are 361 to 974 px; round 1 is 1420 to 1431 px.
- **Served:** 04 (1431), 06 (1600, capped), 07 (1600, capped), 11 (1448), 12 (1420),
  13 (1430), 14 (1430), and the hero poster 01 (1920). 06 and 07 are capped on purpose from
  4032 px originals; the others are served at their full size.

## Placeholders and slots waiting on Karen

From `content/placeholders.ts` and `docs/COPY-FOR-KAREN.md` (item 26):

- **Pl. 03, Coastal Secondary Bath:** shows the same shot as Pl. 06; needs its own photo and city.
- **Pl. 05 and Approach Design caption, Kitchen with Lantern Pendant (06):** city.
- **Pl. 07, Bay Window Dining (08):** city.
- **Selected work, Coastal Blue Family Room (09):** title and photo pending Karen.
- **About portrait:** slot off until Karen sends a 4:5 headshot (stand-in is 07).
- **No title or city on the site** (not marked as placeholders): 15, 16, 17 in Working with us.
- `navy-chair-great-room` is listed as pending but is no longer shown.
