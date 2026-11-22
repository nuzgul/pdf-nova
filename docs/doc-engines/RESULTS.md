# Document engines round — results (2026-11-22)

Owner master prompt of 2026-11-21 ("ultimate document scanning & precision PDF editing engine", three flagship
features) and his steer "the goal is to optimase those tools to the prefecction". Everything below was run on the
build machine (Windows 11, Node 24, Playwright's Chromium 153, PDFium through `@hyzyla/pdfium`). No number is
estimated; what was not run is listed in section 7. Working log: `PROGRESS.md` in this folder.

## 1. What existed, what was missing

All three features were already live (scanner since 2026-11-20, scanned-page text since 2026-11-13, native text
since 2026-11-13), so nothing was rebuilt. The audit found four gaps against the brief and one blind spot in the
proof:

1. On a scan only text lines could be changed: no area tool, no picture tool.
2. Images of a native PDF were not objects.
3. A page mixing real text and a scanned picture was edited as text only.
4. The scanner's photo corpus had no dark desk, cloth, fold, curl or glare scene, and nothing said when a photo had
   lost text.
5. Native text editing was proven only on PDFs built in code with stand-in fonts, never on a real producer's files.

## 2. What was built

| Area | What it does now | Where | Detail |
| --- | --- | --- | --- |
| Scan: clear an area | Whiteout on a scan rebuilds the paper (light from all four sides, crossing rules kept, the page's own grain) | `src/lib/pdf/scan-erase.ts`, `scan-text.ts areaPatch` | `docs/EDIT_PDF_PRECISION.md` 13.1 |
| Scan: pictures | A click takes a picture off the scan as an object: move, resize, turn, replace, delete | `scan-text.ts scanPictureAt`, `cutOut`; `EditorWorkspace onPickPicture` | 13.2 |
| Scan: text | A colour change recolours the scan's own letters in place | `scan-look.ts` `tint` | 13.3 |
| Native PDF: images | A click takes the page's own image off the page; saved as the same XObject (no recompression), replaced or removed in the page content | `src/lib/pdf/page-images.ts`, `page-image-tasks.ts`, `page-pictures.ts`, `edit.ts` | 13.4 |
| Mixed pages | In Edit Text a click in a picture reads the text it shows; real text stays real text | `EditorWorkspace readPictureText` | 13.5 |
| Missing letters | The computer's own font for letters the embedded subset lacks (Chromium desktop, with permission) | `device-fonts.ts`, `font-resolver.ts` | 13.6 |
| Native text | Ten defects measured on real Chromium PDFs fixed (alignment, ligatures, Arabic forms, turned and justified lines, reversible width rule, letter-spacing, kerning, leftovers) | `lift.ts`, `local-edit.ts`, `text-runs.ts`, `remove-text.ts`, `edit.ts` | `EDIT_PDF_PRECISION.md` 12 |
| Scanner | Deep shadows divided out, upside-down digits turned, Black & white keeps dots and thin rules, a doubtful outline asks for a check, 13 harder scenes, lost text is said | `src/lib/scan/{detect,enhance,orientation,quality}.ts`, `features/scan` | `docs/scan-engine/RESULTS.md` Round 2 |

The engine is chosen by what is clicked, with no setting: real text → the native text engine; a line of a scan → the
scan engine; a picture of a scan → the raster picture tools; an image of a native page → the page's own image
draw; a picture on a page with real text, in Edit Text → read for its text.

## 3. Measured results

### Native text on a real producer (27 Chromium/Skia documents, 319 edits)

| Measure | Before (2026-11-21) | After (2026-11-22) |
| --- | --- | --- |
| Lines found as editable text | 318 / 319 | 319 / 319 |
| Level 1 (in place, the PDF's own glyphs) / 2 (a look-alike letter) / 3 (laid out again) / 5 (covered) | 204 / 96 / 16 / 2 | 214 / 104 / 1 / 0 |
| Edits done in place | 298 | 318 |
| Edits with changed pixels outside their line (pdf.js and PDFium agree) | 15 | 1 |
| Editing back restores the original render exactly | 258 / 318 | 293 / 319 |
| The app's after-save check without a false alarm | 316 / 318 | 319 / 319 |
| Edits whose subset lacks the letter typed | 106 / 318 (33 %) | same files; with the device font the Arial case goes from 84 px to 0 px against native |

Precision corpus built in code: 121 / 121 cases (116 + five new ones for one-glyph-per-`Tj` lines, a justified line
and a ligature glyph), 0 changed pixels outside the edit in pdf.js at 2× and 4× and in PDFium at 2×.

The one edit that still changes pixels outside its line: an Arabic letter the Arial subset lacks, redrawn in Noto
Sans Arabic, which is wider. The 26 edits that are still not exact are each listed with their measured reason in the
harness (`tests/real-pdfs/real-producers.test.ts` `KNOWN`) and in `docs/edit-pdf-precision/real-producers-2026-11-22.md`.

**A rule that changed on purpose:** so that an edit can be undone by editing back, a word gap now absorbs a change
up to half the line's natural word gap (which no edit changes) instead of "while it stays between half and twice
its width". Three earlier corpus cases (A8, S2, S4) now expect the rest of the line to move; the reference model
was changed with the rule. Positioned gaps (tab stops, columns) keep the old rule.

### Scan to PDF (generated photos with true corners and text; tuning and held-out sets kept apart)

- Fresh held-out set (variant 5, generated after the last change, run once): every bar passes. 22 earlier scenes:
  19 pages found, both photos without a page rejected, the sheet filling the frame kept whole, largest corner
  error 0.06 % of the diagonal; words read by OCR over 19 text scenes: 35 % on the photos, 91 % on the scans (Black
  & white 89 %).
- Deep shadow (held-out variant 1): paper spread 195 → 0, Auto chooses the clean route instead of colour, OCR
  72 % → 100 % (Black & white 75 % → 97 %), stamp red 115 → 183.
- Black & white on ruled tables: 22 / 57 / 78 % → 30 / 70 / 83 %.
- Upside-down pages: exact turns 73 → 75 of 76 on the held-out set; no upright page turned in any set.
- Lost text: glare, black shadow and out-of-focus photos flagged in every set; 0 of 32 ordinary scenes flagged.
- Cost against the engine before the round (same process, medians): detect +11 %, Auto render +17 %, Black &
  white render +19 %.
- **A finding about the measure itself:** the same scan read by Tesseract at five nearby sizes varies by 10 to 25
  points on a single scene (white on white 88–100 %, sideways table 78–100 %, Arabic 64–70 %, handwriting 48–81 %).
  Four "weak cases" of round 1 were that noise, not the engine; they were left alone.

### Areas and pictures (downloaded PDFs read with PDFium; see `pictures/`)

- Area cleared on a scan: 0 changed pixels outside the area; no seam; a crossing rule kept in every column.
- Picture of a scan moved, replaced, deleted: 0 changed pixels outside its old and new place.
- Image of a native PDF moved: the file holds one image whose bytes are the original's; 0 changed pixels outside;
  46 engine cases at 0 pixels against native references in pdf.js and PDFium.

## 4. The owner's 50 scenarios

Result: **pass** = an automated test checks the saved output; **partial** = works with a measured limit; **unit** =
covered by unit tests only.

### Scan to PDF

| # | Scenario | Evidence | Result |
| --- | --- | --- | --- |
| 1 | White paper on wooden table | corpus 01 (held-out): found, corner error 0.01 %, OCR 99 → 100 %; e2e `scan.spec` shadowed letter on a desk | pass |
| 2 | Paper on a dark desk | corpus 23: corner error 0.02–0.03 %, OCR 49 → 100 % (v5) | pass |
| 3 | Angled document | corpus 02: OCR 0 → 98 % | pass |
| 4 | Strong perspective | corpus 03: found, corner error 0.01 %, OCR 9 → 78 % (far half of the page holds few pixels) | partial |
| 5 | Moderate shadows | corpus 07 hand shadow: spread 102 → 0, OCR 26 → 100 %; corpus 31 deep shadow 72 → 100 % | pass |
| 6 | Yellow lighting | corpus 05: cast 47 → 2, OCR 67 → 97 % | pass |
| 7 | Uneven brightness | corpus 04: spread 58 → 0, OCR 0 → 97 % | pass |
| 8 | Receipt | corpus 04, 14: OCR 0 → 97 % | pass |
| 9 | Certificate with colours | corpus 11: seal, title and signature keep their colours; Auto turns the cream paper white (Enhanced colour keeps it) | partial |
| 10 | Handwritten notes | corpus 10: page found and cleaned; OCR 52 % (48–81 % by reading size) | partial |
| 11 | Arabic document | corpus 09: page renders right, diacritics included; OCR 64–70 % | partial |
| 12 | Fine table lines | corpus 13: OCR 70 → 91 %; Black & white now keeps thin rules (unit) | pass |
| 13 | Multiple photographs | e2e: several photos become one PDF in list order, each page its own shape | pass |
| 14 | Poorly detectable edges | corpus 06 white on light, 17 white on white (confidence 0.43–0.67: the user is asked to check) | pass |
| 15 | High-resolution image | corpus 16: 1556 × 2200 px page, OCR 34 → 100 % | pass |

### Scanned document editing

| # | Scenario | Evidence | Result |
| --- | --- | --- | --- |
| 16 | Replace a single number | e2e `editor-scan.spec`: 1,250 → 1,480, only that part of the line changes | pass |
| 17 | Replace one word | e2e: a regular word beside a bold label; a word as wide moves nothing after it | pass |
| 18 | Change text colour, rest untouched | e2e `editor-scan-more.spec`: ink red, words where they stood, no other line changes | pass |
| 19 | Text on textured paper | every scan fixture has grain; e2e photo askew in uneven light | pass |
| 20 | Bold scanned text | e2e: the title is read as bold sans | pass |
| 21 | Remove a word | e2e `editor-scan-more.spec`: gap closed, words before it pixel for pixel | pass |
| 22 | Remove a complete sentence | e2e: a line whose text is deleted is cleared to paper | pass |
| 23 | Replace a logo | e2e `editor-scan-area.spec`: replaced by another picture, fitted, 0 px outside | pass |
| 24 | Remove a photograph | e2e: area cleared; picture deleted (also on a phone) | pass |
| 25 | Replace an image inside a scanned page | same test as 23 | pass |
| 26 | Preserve nearby table borders | e2e: a ruled line crossing a cleared area is kept; unit: three crossing rules, thickness kept | pass |
| 27 | Edit a scanned Arabic document | unit `scan-look.test` (a right-to-left line); round-3 trials on generated Arabic scans; no end-to-end test | unit |
| 28 | Edit a document with shadows | e2e: a page photographed askew in uneven light, a change touches only its line | pass |
| 29 | Undo and redo | e2e: a moved picture undone and redone before saving; `useHistory.test` | pass |
| 30 | Save and reopen | every e2e reads the downloaded file; mixed-page e2e reads its text back | pass |

### Native PDF editing

| # | Scenario | Evidence | Result |
| --- | --- | --- | --- |
| 31 | Single-letter replacement | corpus A; real producer "same" and "iw" edits | pass |
| 32 | Number replacement | corpus B; real producer digit edits | pass |
| 33 | Embedded font | every case | pass |
| 34 | Subset font | real producer: every font is a Skia subset | pass |
| 35 | Bold text | corpus C; real producer bold faces of 9 families | pass |
| 36 | Italic text | corpus F; real producer italic and bold italic | pass |
| 37 | Coloured text | corpus D; real producer colours | pass |
| 38 | Small font | corpus E; real producer 7 pt | pass |
| 39 | Different-width replacement glyphs | corpus A, V; real producer i → w | pass |
| 40 | Text in tables | corpus I; real producer table of amounts (right edge kept) | pass |
| 41 | Rotated text | corpus H; real producer -20° and 90° (in place after round 4; a turned line no longer reports overflow) | pass |
| 42 | Multi-column text | real producer two columns | pass |
| 43 | Multi-page document | corpus J (30 pages); real producer 5 pages: other pages 0 px | pass |
| 44 | Mixed Arabic and Latin text | corpus G6; real producer mixed line: digits and Latin level 1, 0 px outside | pass |
| 45 | Missing glyph | corpus S; real producer 33 % of edits: look-alike letter, or the device's own font (84 → 0 px) | partial |
| 46 | Overlapping text | corpus Q, V | pass |
| 47 | Protected PDF | refused with "password-protected, unlock it first" (corpus extra tests) | pass |
| 48 | Signed PDF | warning when the file opens and in the Export panel (e2e) | pass |
| 49 | Repeated edits | corpus P (four round trips) | pass |
| 50 | Save and reopen | corpus step 7; real producer round trip 293 / 319 exact | partial |

## 5. Verification run of this round

On the merged branch (live head `fa086b9` merged in), 2026-11-22:

| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run i18n:check` | 0 missing, 0 empty, 0 extra, 0 mismatched in fr, es, de, it, ar |
| `npm run knip` | the same two older exports as on the live branch (`trueSpaces`, `taggedSource`) |
| `npm run build` | pass |
| `npm run check:bundles` | ok: every tool page loads 12 chunks, 668 KB raw, before any engine |
| Unit, full run (`npx vitest run --maxWorkers=2`, 29 min on a loaded machine) | 1,853 passed, 13 failed, 25 skipped |
| The 13, run alone | all pass: 11 were 30 s timeouts in files this round did not change (translations, AI requests, blog guides, two PDF tests), 1 a knock-on of such a timeout, 1 the area-clear timing bench (now run on request) |
| End to end, full run (desktop and Pixel 7, 2 workers, 26.6 min) | 283 passed, 5 failed, 26 skipped |
| The 5, run alone | `editor-paragraphs` (2) pass; `account` (2) pass; `expensive-feel` "phone Back" fails about one run in two, on code identical to the live branch (this round changes nothing outside the editor, the scanner, their libraries and strings) |

New tests of this round: end to end 14 (`editor-scan-area` 4 and 1 on a phone, `editor-scan-more` 2,
`editor-page-picture` 2, `editor-mixed-page` 2, `scan-quality` 2, `editor-device-fonts` 1); unit
`page-images` 46, `page-image-export` 6, `scan-erase` 13 (+2 timing benches on request), `device-fonts`,
`quality`, two more in `scan-look`, five more precision-corpus cases; on request: the real-producer harness
(`REAL_PDFS=1`, 320 tests) and the scanner corpus (`SCAN_CORPUS=1`).

### Production

Deployed 2026-11-22 14:43 UTC: https://pdf-nova.com runs `c786fd0` (tag `deploy-20261122-144259`; rollback image
`pdf-nova-app:before-doc-engines-20261122-144259`). 37 end-to-end tests of this round were then run against the
live site itself (visits not counted) and passed: native images 2, scan areas and pictures 4 and 1 on a phone,
mixed pages 2, scanned text 2 + 6 and 1 on a phone, lost-text notice 2, device fonts 1, paragraphs 7, Scan to PDF
9. A first live run failed for a reason of its own (its temporary config sat in the folder Playwright empties) and
is not counted.

### Follow-up, same day (page texts, editor hint, Firefox and Safari attempt)

**Follow-up the same day (owner: "do whatever u recommand", then "proceed and forget the phone test"), LIVE
`3217e68`, tag `deploy-20261122-175028`** (rollback image `pdf-nova-app:before-doc-engines-texts-20261122-175028`):

- The Edit PDF Text, PDF Editor and Scan to PDF pages now say what the round added, in six languages (description or
  intro, one step, one benefit, three FAQs each, with the limits; registry `edit.ts`, `convert.ts`, messages
  `tools/edit.ts`, `tools/convert.ts`). One old FAQ of the scan page ("very dark shadows cannot be handled") was
  corrected. A hint in the editor's empty panel says pictures can be clicked and what Whiteout does on a scan
  (`inspector.empty.pictureTip`, `data-picture-tip`).
- Checks: typecheck, lint, i18n:check, registry / i18n / SEO unit tests 61 passed, build, desktop e2e 54 passed and
  3 `home-design` tests that failed with two workers and pass alone; phone e2e not run (owner). Live: the new FAQ
  texts are served on `/edit-pdf`, `/pdf-editor`, `/scan-to-pdf`, `/fr/edit-pdf`, `/ar/scan-to-pdf`; 8 e2e passed
  against the live site (hint, page pictures, scan areas, lost-text notice).
- **Firefox and Safari: NOT verified, blocked on this PC.** Playwright's Firefox 155 build cannot be started here
  (`browserType.launch: spawn UNKNOWN`: the system refuses to run it, security settings were not touched);
  Playwright's WebKit 26.6 Windows build starts but hangs or crashes on every tool page once a file is chosen
  (`/pdf-editor` freezes, `/scan-to-pdf` "Page crashed", `/merge-pdf` stays on "Loading…" with no console
  error; it has no `OffscreenCanvas`), so it says nothing about real Safari. Ways to get an answer: the owner opens
  a tool in real Firefox and in Safari on an iPhone or a Mac; or a manual CI job on Linux runners (Firefox and
  WebKit builds work there) — not added, it changes the CI and uses its minutes: owner's word first.
- Not done: a blog guide about the new picture tools (needs screenshots and `articles.mjs` over ssh with the
  owner's OK).

## 6. Performance (measured)

- Scanner, medians in one process: detect 251 ms, Auto render 792 ms, Black & white render 630 ms for a photo of
  the corpus (measured while two OCR runs were active).
- Area clear, 1000 × 1000 px with a 48 px band: under 200 ms in two of three runs of the opt-in bench
  (`SCAN_ERASE_PERF=1`) and 312 ms in the third, on this PC with other work running; 147 to 194 ms in plain Node in
  its agent's runs. Finding the picture under a click on a 16-megapixel page: 245 ms. A fixed limit in
  milliseconds failed whenever the machine was loaded, so both benches run on request, like the edit-perf bench.
- Native text: unchanged code paths for reading and saving (`EDIT_PDF_PRECISION.md` section 6, not measured again).
- Device fonts: the first `queryLocalFonts()` in a fresh browser profile took 15 to 40 s here (461 faces), later
  calls under 0.5 s.

## 7. Browsers, and what was not run

- Run: Chromium 153 desktop (1440 × 900) and Pixel 7 emulation. pdf.js and PDFium as renderers.
- Not run: Firefox, Safari, real iOS and Android devices, Adobe Acrobat and Apple Preview as renderers, a producer
  other than Chromium (Word, LibreOffice and Acrobat are not on this PC), real camera photos (the corpus is
  generated), a real Arabic scan, a JPEG picture through "Replace" on a native image.
- Device fonts exist only where the browser has the Local Font Access API (Chromium desktop).

## 8. Known limits

- Scan areas and scan text are pixels laid over the scan: the content underneath stays in the file. Said in the
  editor; Redact PDF is the tool for removal.
- Scanner: a curled page is flattened with a straight outline (corner error about 2 %, the user is asked to
  check); a corner outside the frame was 3.5 % off on one held-out set (same as before the round); a correct
  outline over a second sheet is also asked about; cream paper turns white under Auto; handwriting and Arabic read
  poorly by OCR whatever the scan.
- Native text: 26 of 319 real-producer edits are not exact (kerning the subset does not carry, ligatures an edit
  broke, one Arabic letter in a wider face, sub-pixel residues).
- Native images: inline images, stencil masks, skewed draws and images in annotations or patterns are not
  offered; a picture given its own opacity is re-embedded.

## 9. Models used

Main session: Fable 5.2 (audit, architecture, editor integration, end-to-end tests, review, docs, deploy).
Sub-agents on Opus: the scanner round, the area-fill engine, the page-image engine, the real-producer corpus, the
native text fixes, device fonts. Sub-agents on Sonnet: the five translations. Effort settings were left at each
model's default.
