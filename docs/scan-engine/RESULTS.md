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
