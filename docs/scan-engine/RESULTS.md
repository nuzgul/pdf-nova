# Scan to PDF — measured results (2026-11-20)

Everything here was run on the build machine (Windows 11, Node 24, Chromium from Playwright). No number is
estimated. What was **not** measured is listed at the end.

## What the photos are

No real camera photos were available, so the corpus is generated — but not by the scanner's own code:
`scripts/scan-corpus.mjs` lets Chromium set real documents (an English letter with small print, grey print, a
highlight, a blue signature and a red stamp; an Arabic letter with diacritics; an invoice table with 0.6 px rules; a
till receipt; handwriting on lined paper; a coloured certificate), lays the sheet on a desk in 3D (CSS perspective),
and adds wood grain or a light desk, uneven light, a soft hand-like shadow, a yellow lamp cast, lens blur and sensor
noise. Each photo comes with the true corners of its sheet and its text.

- Variant 0 (`tests/fixtures/scan-corpus`) was used while the engine was tuned.
- **Variant 1 (`--variant 1`: other angles, positions, light direction, shadow place and grain) was generated
  afterwards and never used for tuning. The table below is variant 1.**

Reproduce: `node scripts/scan-corpus.mjs --variant 1`, then
`SCAN_CORPUS=1 SCAN_CORPUS_DIR=tests/fixtures/scan-corpus-v1 npx vitest run tests/scan/corpus.test.ts`
(writes `results-held-out-v1.json` and the contact sheets in `examples/`).

## Held-out photos (22 scenes)

Detection runs on a 1600 px copy, as on the site; the page is then rendered as the "Balanced" export does (long
side up to 2200 px, never enlarged beyond what the photo holds), filter Auto.

- **corner error**: largest distance between a detected and a true corner, in % of the photo's diagonal.
- **paper**: median paper level (0–255) before → after; **spread**: darkest vs brightest paper block (what shadow
  and light falloff leave); **cast**: mean red − blue on paper (yellow light is positive).
- **OCR**: share of the document's words that Tesseract (the site's engine and settings) reads on the raw photo →
  on the scan, and in brackets on the Black & white scan. Both pictures get the same enlargement rule.

| scene | kind | found | confidence | corner error % | aspect error % | paper | spread | cast | OCR % photo → scan (B&W) | detect ms | render ms | output px |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01-wood-frontal | page | yes | 1.00 | 0.01 | 0.1 | 232 → 255 | 28 → 0 | 4 → 2 | 99 → 100 (96) | 227 | 363 | 842×1190 |
| 02-diagonal | page | yes | 1.00 | 0.02 | 0.1 | 235 → 255 | 25 → 0 | 4 → 2 | 0 → 98 (94) | 170 | 289 | 708×1002 |
| 03-strong-perspective | page | yes | 1.00 | 0.01 | 0 | 239 → 255 | 18 → 0 | 3 → 0 | 9 → 78 (22) | 178 | 374 | 1033×1461 |
| 04-receipt-uneven-light | page | yes | 1.00 | 0.01 | 0 | 216 → 255 | 58 → 0 | 1 → 0 | 0 → 97 (97) | 165 | 235 | 587×1103 |
| 05-low-light-yellow | page | yes | 1.00 | 0.02 | 0 | 98 → 255 | 37 → 0 | 47 → 2 | 67 → 97 (87) | 135 | 371 | 1069×1512 |
| 06-white-on-light | hard | yes | 1.00 | 0.02 | 0 | 239 → 255 | 17 → 0 | 4 → 2 | 42 → 100 (97) | 123 | 354 | 1025×1449 |
| 07-hand-shadow | page | yes | 1.00 | 0.02 | 0.1 | 124 → 255 | 102 → 0 | -4 → 2 | 26 → 100 (96) | 132 | 389 | 1122×1586 |
| 08-small-print | page | yes | 1.00 | 0.01 | 0.1 | 228 → 255 | 35 → 0 | 3 → 1 | 67 → 95 (90) | 129 | 384 | 1105×1562 |
| 09-arabic | page | yes | 1.00 | 0.01 | 0 | 215 → 255 | 25 → 0 | 51 → 1 | 71 → 64 (73) | 130 | 393 | 1123×1588 |
| 10-handwritten | page | yes | 1.00 | 0.02 | 0.1 | 235 → 255 | 23 → 0 | 1 → -2 | 0 → 52 (71) | 145 | 355 | 1021×1443 |
| 11-certificate | page | yes | 1.00 | 0.01 | 0 | 216 → 255 | 19 → 0 | 44 → 4 | 100 → 100 (100) | 147 | 305 | 1246×881 |
| 12-signature-stamp | page | yes | 1.00 | 0.04 | 0.1 | 216 → 255 | 31 → 0 | 37 → 2 | 42 → 100 (98) | 128 | 391 | 1115×1576 |
| 13-thin-table | page | yes | 1.00 | 0.02 | 0 | 194 → 255 | 72 → 0 | -2 → 0 | 70 → 91 (57) | 129 | 373 | 1090×1542 |
| 14-long-receipt | page | yes | 1.00 | 0.01 | 0.7 | 221 → 255 | 32 → 0 | 2 → 0 | 0 → 97 (100) | 124 | 231 | 630×1175 |
| 15-clutter | page | yes | 1.00 | 0.01 | 0 | 227 → 255 | 30 → 0 | 4 → 2 | 0 → 100 (93) | 130 | 288 | 818×1157 |
| 16-high-res | page | yes | 1.00 | 0.01 | 0 | 225 → 255 | 90 → 0 | 2 → 2 | 34 → 100 (98) | 124 | 576 | 1556×2200 |
| 17-white-on-white | hard | yes | 0.67 | 0.02 | 0 | 236 → 255 | 21 → 0 | 4 → 2 | 100 → 88 (96) | 125 | 337 | 971×1374 |
| 18-no-document-wood | none | no | 0.00 | – | – | – | – | – | – | 142 | 478 | 2000×1500 |
| 19-no-document-wall | none | no | 0.00 | – | – | – | – | – | – | 145 | 517 | 1500×2000 |
| 20-fills-frame | full | no | 0.30 | kept 100 % | – | – | – | – | – | 136 | 519 | 1500×2000 |
| 21-corner-out-of-frame | hard | yes | 1.00 | 0.02 | 0.1 | 221 → 255 | 43 → 0 | 3 → 2 | 85 → 100 (98) | 124 | 399 | 1139×1610 |
| 22-phone-portrait-exif | page | yes | 1.00 | 0.01 | 0 | 231 → 255 | 30 → 0 | 3 → 0 | 74 → 78 (78) | 125 | 314 | 887×1254 |

Summary of this run:

- **Detection:** all 16 ordinary pages are found; largest corner error 0.04 % of the diagonal
  (under 1 px on a 1600 px photo); the three doubtful scenes (white paper on a light desk, white on white, a corner
  outside the frame) are found too, white-on-white with a lowered confidence (0.67). Both photos without a
  document are rejected (`found: false`), and the sheet that fills the frame is kept whole.
- **Flattening:** the page's proportions are within 0.7 % of the real sheet on every scene.
- **Paper:** median paper level 255 after cleaning on every found page; shadow/light spread 17–102 before, 0 after;
  yellow cast 37–51 before on the four tinted scenes, 1–4 after.
- **Ink kept:** red stamp strength 119 → 187 (Auto) / 174 (Clean paper), mean of 11 scenes; light-grey address line
  contrast against paper 69 → 120 (mean of 10), lowest 80.
- **Readability:** OCR finds **47 % of the words on the raw photos and 91 % on the scans** (mean of 19 scenes;
  Black & white: 86 %). Two scenes get worse and one barely moves: Arabic 71 → 64 (the scanned page
  looks right, diacritics included; the cause was not investigated), white on white 100 → 88, the sideways table
  74 → 78. Two were already at 99–100 % and stay there.
- **Time:** detection 123–227 ms, rendering a page 231–576 ms (Node, one thread). In Chromium, three 3-megapixel test
  photos scanned in about 7 s including decoding, previews and thumbnails, and a 3-page export took about 4 s
  (one run on the development build).

Engine unit tests (`npx vitest run src/lib/scan`, 51 tests) check the same things on a second, independent set of
18 synthetic scenes (pinhole camera model): corner error ≤ 0.06 %, fiducials within 0.5 % after flattening, paper
255 with spread 0 under Clean/Auto, 1 px lines, dots and grey text measured before/after, stamp and signature hue
kept, `gray` neutral, `bw` ≥ 97 % pure black/white. A 12 MP synthetic photo: detection 254–387 ms, a 9.4 MP clean
page in 1.06–1.24 s.

End-to-end tests (`tests/e2e/scan.spec.ts`, `scan.mobile.spec.ts`) read the **downloaded PDF**: A4 page size,
paper in all four corners, shadowed area as white as the lit one, heading / highlight / signature / stamp / small
print present where the layout puts them, two-tone Black & white, manual corners, whole photo, re-scan, a photo
without a page, page order, searchable text, camera capture and release, phone layout — and that no request leaves
the device.

## Automatic turning (added 2026-11-20, evening)

`src/lib/scan/orientation.ts` reads the direction of the text on the flattened page: whether lines run along the
width or the height (ink profiles per tile), then which way is up (per text line: more ink above the dense band
than below, a sharper lower edge; plus where the ink sits on the page). The worker suggests the turn when a photo
is analysed; the workspace starts the page with it and Rotate still turns it by hand.

Measured with `tests/scan/orientation.test.ts`: every page of the set is flattened upright from its true corners,
turned by 0°, 90°, 180° and 270° (76 cases per set), and the detector must name the turn back.

| set | upright or sideways right | exact turn right | wrong |
| --- | --- | --- | --- |
| tuning set (variant 0) | 76 / 76 | 72 / 76 | upside-down tables (3) and the long receipt (1) left unturned |
| **held-out (variant 1)** | **76 / 76** | **73 / 76** | upside-down tables (2) and a receipt (1) left unturned |

Held-out by kind (exact): letter 40/40, small print 4/4, Arabic 4/4, handwriting 4/4, certificate 4/4, table
10/12, receipt 7/8. Both photos without a page are left alone. No upright page was flipped in either set: a
half-turn is only made on strong evidence, so the misses are upside-down pages of digits and capitals that stay
as they are (confidence 0.16–0.29). About 20 ms per page in Node. The corpus has only seven document designs, so
these numbers say little about other layouts.

## Examples

`examples/held-out-v1-*.jpg`: photo with the detected outline | Auto | Clean paper | Black & white.

## Known weak cases and what was not measured

- **Real photographs.** Generated sheets have straight edges and lie flat: curled paper, rounded or torn corners,
  folds, glossy glare and motion blur are not in the corpus. The numbers above are an upper bound for real photos.
- **Orientation.** Sideways pages are turned automatically; an upside-down page of mostly digits or capitals
  (tables, receipts) can stay upside down, and a page whose top cannot be told is left as photographed. The
  OCR and render columns of the table above were measured before this was added (scene 22 was turned by hand).
- **Tinted paper.** Cream paper and a yellow lamp look the same in one photo: Auto makes the certificate's cream
  background white (seal, title and signature keep their colours). Enhanced colour or Original keeps the tint.
- **Black & white** makes small blurred print heavier (black area up to about 2× on 10 px blurred glyphs) and reads
  worse on ruled tables with OCR (22 %, 57 % and 78 % on the three table scenes, against 78 %, 91 % and 78 %
  for Auto); the text layer of a searchable PDF is
  therefore always read from the Auto-cleaned page, whichever filter is shown.
- **Strong shadows and glare**: moderate shadows are removed completely here; a shadow that leaves the paper nearly
  black, or a lamp reflection that burns the text out, loses information the scanner cannot bring back.
- **Lens.** The page's proportions are computed from its perspective; with an unusual lens and a page seen almost
  straight on along one axis the estimate was up to 5 % off in unit tests (A4/Letter snap within 3 % hides most).
- **A finger over the page** is treated as part of the page.
- **Browsers:** tested in Chromium (desktop 1440 px and Pixel 7 emulation). Firefox, Safari and real iOS/Android
  devices were not tested here. HEIC opens only where the browser decodes it.
- **Memory:** peak memory was not measured. By construction an export keeps one decoded photo (at most 4096 px),
  the flattened page, its filtered copy and one float buffer; a failed page is retried at 60 % size and the result
  says so.

## Round 2 (2026-11-21)

Goal: make the scanner measurably better on the weak cases above and on harder photos, without regressing anything.
Same build machine, which was heavily shared during this round (CPU at 97 % from other jobs): absolute times in the
corpus files are not comparable with round 1; timing below is an interleaved before/after run in one process (a temporary harness importing the engine of
3de624c next to the new one; not kept).

**Discipline.** Tuning only on variant 0 (`tests/fixtures/scan-corpus`, plus the new scenes). Variant 1 (held-out
since round 1) and a **new variant 2** (`--variant 2`, generated once after the last engine change and not looked at
before its run) are the tables below. No tolerance of the corpus bar was changed; a quality bar was added.

**Baseline check.** Regenerated variants 0 and 1 and re-ran the corpus test before any change: every corner, aspect,
paper, cast and OCR value of the held-out table above was reproduced exactly (only the times differ: the machine was
2–4× slower).

### The biggest finding: the OCR measure is noisy per scene

The same scan, read by Tesseract at 1.4, 1.45, 1.5, 1.55 and 1.6× (the corpus reads at 1.5×), gives (variant 1):

| scene | Auto scan, 5 reading sizes | Black & white, 3 sizes |
| --- | --- | --- |
| 03 strong perspective | 0.57 – 0.87 | 0.30 – 0.78 |
| 09 Arabic | 0.64 – 0.70 | 0.69 – 0.76 |
| 10 handwriting | 0.48 – 0.81 | 0.42 – 0.81 |
| 17 white on white | 0.88 – 1.00 (0.88 only at exactly 1.5×) | 0.96 – 0.97 |
| 22 sideways table | 0.78 – 1.00 (0.78 only at exactly 1.5×) | 0.74 – 0.87 |

On variant 0 the same: handwriting 0.45–0.71, a ruled table in B&W 0.22–0.57. So a per-scene drop of 10–25 points
can come from the OCR engine alone; only means over many scenes, or a change that holds across reading sizes, say
something. Reproduce: `SCAN_LAB=1 SCAN_LAB_SCENES=09,10 SCAN_LAB_FILTERS="auto:scale=1.4,auto:scale=1.5"
SCAN_CORPUS_DIR=... npx vitest run tests/scan/lab.test.ts` (writes `lab.json`).

### Weak cases (held-out variant 1, before → after)

| case | cause found | change | before → after (v1) |
| --- | --- | --- | --- |
| a. Arabic 71 → 64 | OCR variance: the scan reads 0.64–0.70 at 1.4–1.6×; on variant 0 the scan beats the photo (0.67 → 0.70). The page itself is right (diacritics present). | none | Auto 0.64 → 0.64 (B&W 0.73 → 0.69) |
| b. Strong perspective, B&W 22 % | the far half of the sheet has few pixels; blurred decimal points and 0.6 px rules sat at the B&W threshold and came out lost or dashed (photo crops); Auto 0.57–0.87 across sizes | B&W: unsharp mask before the threshold (below) | Auto 0.78 → 0.78; B&W 0.22 → 0.30 (variant 0: 0.35 → 0.70) |
| c. White on white 100 → 88 | OCR variance: 1.00 at 1.4, 1.45, 1.55×, 0.88 only at 1.5× | none | 0.88 → 0.88 |
| d. Handwriting 52 % | script font + ruled lines: the same scan reads 0.48–0.81 by size; Auto stays under the unprocessed flat page on variant 0 (0.45–0.71 vs 0.71–0.77), probably the contrast boost on the resampled ruled lines. Not fixed. | none | 0.52 → 0.52 (B&W 0.71 → 0.65) |
| e. B&W on ruled tables; heavier blurred print | dots and thin rules lost/dashed (above). The remaining gap to Auto: B&W makes faint 0.6 px rules solid black, which Tesseract reads worse than Auto's light-grey rules. | B&W unsharp mask | tables 0.22/0.57/0.78 → 0.30/0.70/0.83; B&W mean over 19 scenes 0.864 → 0.878 (v0 0.857 → 0.881). Black area of blurred glyphs not re-measured. |
| f. Sideways table 74 → 78 | OCR variance: 1.00 at 1.4, 1.55, 1.6×, 0.78 only at 1.5× | none | 0.78 → 0.78 |
| g. Cream paper turned white | Desk cue measured (true corners, b/r of the brightest fifth): lamp scenes shift desk and paper by the same factor (05: paper 0.57, wood 0.20 against 0.33 unlit; 09: 0.77 / 0.26; 12: 0.83, cloth 1.57 against 1.89), but the reference "unlit desk colour" is unknown in a real photo: the cream certificate's desk reads 0.40, between unlit wood (0.33) and unlit dark wood (0.40). A threshold would only learn the generator's three desks. Ink is no cue either (the certificate's ink is brown). | none (not kept: does not hold) | certificate cast 4 → 4 |
| h. Upside-down digits/capitals | line cues weak on digits (lineZ −1.3…−2.0, flip needed ≤ −2), but the ink sits clearly low (layout −0.21…−0.27, letters ±0.14) | `orientation.ts`: also turn over when the lines lean upside down (lineZ ≤ −1) AND the ink centroid is ≥ 15 % below the middle | exact turns, old 22 scenes: v0 72 → 76/76, v1 73 → 75/76, v2 74/76; new scenes 47/48 (v1, v2: a curled page). No upright page turned in any set. |

**B&W change** (`enhance.ts` `bwFilter`): an unsharp mask (radius 1–2 px, amount 0.8) on the divided luminance before
the threshold; the local ink level is still read from the unsharpened values (reading it from the sharpened ones
broke the light monospace strokes of the receipt: v0 B&W 0.97 → 0.86, restored to 0.95). Unit tests (pure black/white
≥ 97 %, 1 px lines, dots, grey text) pass.

### New scenes (generator)

Appended as 23–34 (older scenes and their variant draws are byte-identical): dark desk; striped and checked cloth
(light stripes/checks as bright as paper); a sheet folded in three (hinged panels, crease shadows); a curled edge
(bowed borders); a dog-eared corner; rounded corners; a burnt-out glare patch over text; a deep shadow leaving part of
the page nearly black; cream paper; a second sheet lying partly under the page; a page out of focus (3.2 px blur).

Measured on variant 0 first: everything was found except **33 sheet-under** (corner error 10.9 %: the outline took the
page's top and left sides and the lower sheet's right and bottom). Cause: the winning quad borrowed two sides from
the other sheet; at those corners there is desk, not paper. Fix (`detect.ts`): a quad with two or more corners without
paper just inside them (6–10 % towards the centre, so rounded/dog-eared tips pass; a corner outside the photo counts
as paper) loses score, and the "prefer the larger containing quad" rule needs at least as many paper corners.
v0: 10.9 → 0.02 %.

| scene | v1 found | conf. | corner err % | OCR photo → scan (B&W) | v2 found | conf. | corner err % | OCR photo → scan (B&W) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 23 dark desk | yes | 1.00 | 0.03 | 0.82 → 1.00 (0.98) | yes | 1.00 | 0.02 | 0.00 → 0.99 (0.99) |
| 24 striped cloth | yes | 1.00 | 0.02 | 0.30 → 1.00 (0.98) | yes | 1.00 | 0.01 | 0.80 → 1.00 (0.98) |
| 25 checked cloth (table) | yes | 1.00 | 0.02 | 0.83 → 0.74 (0.57) | yes | 1.00 | 0.02 | 0.39 → 0.83 (0.65) |
| 26 folded in three | yes | 1.00 | 0.53 | 1.00 → 1.00 (0.96) | yes | 1.00 | 0.37 | 0.53 → 0.99 (0.94) |
| 27 curled edge | yes | 1.00 | 1.94 | 0.48 → 0.88 (0.94) | yes | 1.00 | 1.76 | 0.84 → 1.00 (0.98) |
| 28 dog-ear | yes | 1.00 | 0.03 | 1.00 → 1.00 (0.99) | yes | 1.00 | 0.01 | 0.97 → 1.00 (0.97) |
| 29 rounded corners (table) | yes | 1.00 | 0.01 | 0.96 → 1.00 (0.87) | yes | 1.00 | 0.02 | 0.78 → 1.00 (0.91) |
| 30 glare | yes | 1.00 | 0.02 | 0.55 → 1.00 (0.97) | yes | 1.00 | 0.01 | 0.53 → 1.00 (1.00) |
| 31 deep shadow | yes | 0.76 | 0.06 | 0.45 → 0.72 (0.75) | yes | 0.85 | 0.06 | 0.48 → 0.68 (0.44) |
| 32 cream paper | yes | 1.00 | 0.02 | 0.08 → 1.00 (0.99) | yes | 1.00 | 0.02 | 0.82 → 1.00 (0.98) |
| 33 sheet under | yes | 0.80 | 0.02 | 1.00 → 0.99 (0.95) | yes | **0.59** | **11.84** | 0.28 → 1.00 (0.94) |
| 34 out of focus | yes | 1.00 | 0.02 | 0.00 → 0.09 (0.02) | yes | 1.00 | 0.03 | 0.00 → 0.09 (0.02) |

All 22 older scenes on v1 after the round: every corner, paper, cast and Auto OCR value is the same as before (Auto
code unchanged); OCR mean 0.913 → 0.913, B&W 0.864 → 0.878. Variant 2, 31 scenes with text: Auto 0.909, B&W 0.849.
The corpus bar passes on v0 and v1; **on v2 it fails on 33 sheet-under** (the union outline again, confidence 0.59,
just over the 0.55 that skips the corner check). The glare scene still reads 1.00 because the recall counts distinct
words and the burnt words recur elsewhere on the letter; the flag below is the honest signal there.

### Lost information is reported (`quality.ts`)

`assessQuality(page)` on the flattened page before cleaning (the worker's 1000 px copy), returning
`{ kind: 'glare' | 'dark' | 'blur', area, box }[]`: glare = cells whose pixels are burnt (all channels ≥ 250) down
to their 5th percentile, on a page whose paper is below 240; dark = paper under min(40, 0.2 × the page's paper), as a
region whose surroundings fade (a shadow) rather than a sharp-edged printed area; blur = steepness of ink edges
(gradient / local contrast, upper quartile) under 0.29 (focused 0.33–0.48, the 3.2 px blur 0.24). In the worker's
`detect` reply (`quality`, unturned page) and every `render` reply (on the page as rendered); in `client.ts` as
`AnalyzedPhoto.quality` and `RenderedScan.quality`.

| set | flagged where the photo lost text | flagged on ordinary scenes |
| --- | --- | --- |
| v0 (34 scenes) | 3 / 3 (glare, dark, blur) | 0 / 31 |
| v1 (34 scenes) | 3 / 3 | 0 / 31 |
| v2 (34 scenes) | 3 / 3 | 0 / 31 |

Unit test `quality.test.ts`: six ordinary synthetic pages report nothing; a painted burnt disc is glare at its place
(area 0.6–3 %), a faded near-black blob is dark, a sharp-edged printed black box is not, a blurred page is blur.
Misses by construction: an evenly overexposed page (paper ≥ 240) is never called glare; a burnt area on blank paper is
indistinguishable from a burnt area on text; blur is one global value (a page sharp at one end and blurred at the other
is not split); the synthetic 'blurry' scene (blur 5 px at 1600) measures 0.31 and is not flagged.

### Time (same process, before/after interleaved, 22 scenes × 3, medians)

| step | before | after | change |
| --- | --- | --- | --- |
| detection (1600 px) | 194 ms | 177 ms | −8.5 % (unchanged within noise; corner test is ~12 samples per quad) |
| analysis after detection (flatten 1000 px + orientation (+ quality)) | 68 ms | 96 ms | +42 %: the new loss check (~28 ms). Detection + analysis, what a user waits for per photo: 262 → 273 ms (+4 %). |
| render Auto (2200 px) | 715 ms | 650 ms | −9 % (code unchanged: noise) |
| render B&W (2200 px) | 438 ms | 532 ms | +21 % (the unsharp mask) |

### Still weak

- Curled edges: a straight outline cannot follow a bowed border; the curled corner is off by 1.8–2.1 % with
  confidence 1 (inside the 3 % bar for doubtful scenes, but the crop is not checked by the user).
- A second sheet under the page can still win (v2), with confidence just over the threshold.
- Upside-down tables: 1–2 of 20 per held-out set stay upside down; a curled letter upside down too.
- B&W on ruled tables reads worse than Auto (solid black rules); handwriting and Arabic are dominated by OCR variance.
- Deep shadow: Auto picks the colour route (the bluish shadow counts as colour), the shadowed part stays dark; the
  text there is lost in the photo and now reported as such.
- Tinted paper vs a lamp: no reliable cue found (above).

### Follow-up (2026-11-22): deep shadows and the sheet under the page

Tuning on variant 0 and a new tuning draw, variant 4 (variant 2 had been seen). Final check on variant 3, generated
once. A last detector change came after that run, so a fresh variant 5 was generated and run once at the end.
Variant 1 was re-run. Where this follow-up changes an earlier statement in this section, the follow-up holds.

**Deep shadow (scene 31).**
- Cause 1: Auto counted a block as "colourful" when its mean colour was saturated, however dark it was. The
  shadow's blue-black tint read as saturation at a tenth of the paper's level: 16 % colourful blocks, so the colour
  route ran (luminance only, no fine pass).
- Fix 1 (`pageStats`): a block counts as colourful only at ≥ 30 % of the paper's level.
- Cause 2: on the clean route, blocks under a quarter of their neighbourhood are treated as content (a black
  heading) and filled from the paper around them. The shadow was treated the same way, so it stayed dark.
- Fix 2 (`fillDarkBlocks` → `keepShadows`): a dark region whose surrounding ring sits under 70 % of the bright paper
  fades out, so it is a shadow and is released to the division. A printed dark area has paper around it and stays
  content.
- Fix 3: the brightening limit for clean, gray, receipt and B&W goes from 4× to 12× (`SHADOW_GAIN`), so paper at a
  tenth of the light comes back to white. Colour keeps 4×.

Scene 31, Auto:

| set | paper after | spread after | cast after | Auto picks | OCR scan (B&W) | stamp red |
| --- | --- | --- | --- | --- | --- | --- |
| v0 | 241 → 255 | 207 → 0 | – | colour → clean | 0.89 → 0.88 (0.89 → 0.94) | – |
| v1 | 241 → 255 | 195 → 0 | −6 → 1 | colour → clean | 0.72 → 1.00 (0.75 → 0.97) | 115 → 183 |
| v3 / v5 (after only) | 255 / 255 | 0 / 0 | – | clean | 0.98 / 0.98 | – |

- The stamp and the small print under the shadow come back.
- `quality.ts` now calls a region dark only where the paper falls under 12 levels. Under that, ink at a tenth of the
  paper is lost in the noise and JPEG steps.
- Scene 31 (paper ~23 in the shadow) is therefore no longer reported. A new scene 35 (black shadow, paper ~7) is
  the lost-ink case: flagged dark on v0, v1, v3, v4 and v5. Its Auto scan reads 0.64–0.85, against 0–0.73 on the
  photo (v1, v3, v5); the paper under the black part is not lifted (spread 181–186).
- Unit tests:
  - `enhance.test.ts`: a synthetic blue-black shadow at a tenth of the light goes the clean route, and its core
    comes out > 60 % white paper with 0.6–1.6× the ink of the unshadowed page.
  - `quality.test.ts`: a shadow at 3 % of the light is dark; one at 10 % is not reported.
- Colour kept: on v1 every other scene's paper, cast, stamp red (mean 185 over 22 letters), grey-text contrast, Auto
  choice and OCR are unchanged. The synthetic certificate still goes the colour route with its hues (unit test).

**Sheet under the page (scene 33).**
- Cause: the winning outline borrowed two sides from the lower sheet. Its edge score nearly equals the top page's
  (v4 0.67 against 0.66; v2 11.8 % error at confidence 0.59). At its corners one side runs out into desk before
  reaching the corner.
- New measure `bareCorners`: a real side's edge must carry support 5–20 % of its length away from each corner.
  - Every correct outline on v0 and v4 has none, except the curled page.
  - The union outlines have one.
- An outline with a bare corner gives way to a nested outline whose sides reach their corners and that scores
  ≥ 97 % as well. Either way it gets confidence 0.50, under CONFIDENT (0.55).
- Any clearly different nested rival scoring ≥ 90 % of the winner also caps the confidence at 0.50. This catches the
  v2 case where the union had no bare corner. An ordinary page's next outline scores under 0.8 of it on v0 and v4.
- Result:

  | set | before | after |
  | --- | --- | --- |
  | v4 (tuning) | 12.55 % at 0.82 | 0.02 % at 0.50 |
  | v3 | 12.21 % at 0.88 | 0.02 % at 0.50 |
  | v5 | – | 0.02 % at 0.50 |
  | v1 | 0.02 % at 0.80 | 0.02 % at 0.50 |
  | v2 | 11.87 % at 0.78 | still 11.84 %, now at 0.50 |

  On v2 the outline is still wrong, but the user is now asked to check the corners.
- Also asked now: the curled page (0.50) and the black shadow (0.40–0.54).
- Lost: confidence on v1's correct sheet-under outline (0.80 → 0.50).

**Variant 3**, run once before the rival cap: the 22 older scenes are all found or correctly rejected, with one bar
failure.
- 21 corner-out-of-frame: 3.49 % at confidence 1. The round-1 engine gives the same 3.49 % on this photo (and
  3.35 % on v4), so it was already there and is not caused by this round; not fixed.
- 33 sheet-under was right there (0.02 %).
- White on white: confidence 0.47 (asks).
- Orientation: 75/76 exact on the old scenes, 51/52 on the new ones; no upright page turned.

**Variant 5** (fresh, generated after the last change, run once): the corpus bar passes, quality bar included.

| scene | found | conf. | corner err % | OCR photo → scan (B&W) | paper / spread after | reported |
| --- | --- | --- | --- | --- | --- | --- |
| 23 dark desk | yes | 1.00 | 0.02 | 0.49 → 1.00 (0.98) | 255 / 0 | – |
| 24 striped cloth | yes | 1.00 | 0.02 | 0.56 → 1.00 (0.94) | 255 / 0 | – |
| 25 checked cloth | yes | 1.00 | 0.02 | 0.09 → 0.96 (0.83) | 255 / 0 | – |
| 26 folded in three | yes | 1.00 | 0.36 | 0.23 → 1.00 (0.99) | 255 / 0 | – |
| 27 curled edge | yes | 0.50 | 2.40 | 0.08 → 0.98 (0.93) | 255 / 0 | – |
| 28 dog-ear | yes | 1.00 | 0.02 | 0.77 → 1.00 (0.99) | 255 / 0 | – |
| 29 rounded corners | yes | 1.00 | 0.02 | 0.00 → 0.87 (0.87) | 255 / 0 | – |
| 30 glare | yes | 1.00 | 0.02 | 0.73 → 0.93 (0.92) | 255 / 0 | glare 1.8 % |
| 31 deep shadow | yes | 1.00 | 0.02 | 0.83 → 0.98 (0.98) | 255 / 0 | – |
| 32 cream paper | yes | 1.00 | 0.02 | 0.00 → 1.00 (0.97) | 255 / 0 | – |
| 33 sheet under | yes | 0.50 | 0.02 | 0.98 → 0.98 (0.95) | 255 / 0 | – |
| 34 out of focus | yes | 1.00 | 0.02 | 0.00 → 0.09 (0.02) | 255 / 0 | blur |
| 35 black shadow | yes | 0.40 | 0.02 | 0.28 → 0.82 (0.80) | 255 / 186 | dark 16.7 % |

Variant 5, 22 older scenes:
- 19 pages found, both photos without a page rejected, the full-frame sheet kept whole.
- Largest corner error 0.06 %.
- OCR on the 19 text scenes: photo 0.35 → scan 0.91 (B&W 0.89).
- White on white at confidence 0.43 (asks).

Variant 1 re-run (35 scenes, all bars pass):
- Every value of the older scenes is as before this follow-up.
- Scene 31 as in the table above.
- Scene 33's confidence 0.80 → 0.50.
- Quality reports glare (30), blur (34) and dark (35), and nothing on the other 32 scenes. Same on v3 and v5.

**Time.** Interleaved A/B in one process against the engine of 3de624c, 35 scenes × 2, medians. The machine was
running two OCR corpus runs at the same time.

| step | before | after | change |
| --- | --- | --- | --- |
| detection | 225 ms | 251 ms | +11 % |
| render Auto | 675 ms | 792 ms | +17 % |
| render B&W | 529 ms | 630 ms | +19 % |

All three are under +25 %. The analysis step (orientation + loss check) is as measured above.
