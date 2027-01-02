# Edit PDF engine: what it does, what it proves, what it cannot do (2026-11-13)

Owner prompts: "Perfect the Edit PDF engine" (2026-11-10, round 2) and "Ultimate PDF editing engine" (2026-11-13,
round 3). Golden rule: change one letter, and nothing but that letter changes, where the file allows it. This file
is the engineering report for both rounds; round 2's before/after pictures and tables are kept in
`docs/edit-pdf-precision/`.

## 1. How Edit Text works

1. **Read** — pdf.js renders the page and extracts its text (`text-runs.ts`). Our own content-stream interpreter
   (`content-stream.ts`, `pdf-fonts.ts`, worker `scan-page.ts`) reads every text show: font resource, code bytes,
   glyph positions, Tc/Tw/Tz/Ts, render mode, colour, CTM, and (round 3) the chain of `Do` operators that led to
   it, so two drawings of one form are told apart.
2. **Lines** — `paragraphs.ts` groups pdf.js items into paragraphs and lines; `alignGlyphs` matches every character
   of a line to its original glyph (code, font, size, advance), ligatures included (`TextSource`). A line with
   right-to-left text is matched in the order it is SEEN (bidi-js, `bidi.ts visualLine`).
3. **Edit** — typing changes the text object; `local-edit.ts localLayout` decides, character by character, what is
   kept, what is new and where each glyph goes. The preview (`ObjectShape`, `PageStage`) and the export share it.
4. **Save** — `edit.ts exportEdits` (worker): `remove-text.ts substituteText` rewrites only the shows that hold the
   changed glyphs, inside the page's own content (or a copy of the form holding them). The page is interpreted again
   and must draw exactly what was planned (±0.01 pt), else everything is put back and the older path (line written
   again, or paragraph laid out again) is used. pdf-lib saves the file.

Nothing is rasterized, no page is rebuilt, and an edit that succeeds in place draws nothing on top of the page.

## 2. What was wrong (diagnosis of round 3) and what fixed it

Each row was reproduced as a failing case before the fix; the case names are in the corpus (section 5).

| #   | What the user saw                                                                                                                                            | Root cause                                                                                               | Where                           | Fix                                                                                                            | Test                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1   | An amount in a right-aligned column grew to the right, out of its column                                                                                     | The width policy always moved the text AFTER the change                                                  | `local-edit.ts`                 | A line keeps the edge it is aligned on (`TextSource.anchor`); `lift.ts lineAnchor` reads it from the page      | R1 R2 R3 R4 R7 R9, `line-anchor.test.ts` |
| 2   | A centred title was off-centre after an edit                                                                                                                 | Same                                                                                                     | same                            | Centre anchor: both sides give way by half                                                                     | R5 R6                                    |
| 3   | Text in a form drawn twice, or in a form inside a form, was only covered; the original stayed in the file                                                    | Only a form drawn once by the page itself could be rewritten                                             | `remove-text.ts`                | `rewriter`: one drawing gets its own copy of each form on the way, any depth; other drawings keep the original | X1 X2 X4 X5                              |
| 4   | A letter the embedded font lacks moved its whole line to the end of the page content: it came out from under overlays, out of clipping paths, out of its tag | Any non-original glyph forced the line to be written again                                               | `edit.ts`, `remove-text.ts`     | The letter is drawn at its place in a second font, inside the same text object                                 | S3 S4 S5                                 |
| 5   | A look-alike font was used although the same font had the letter in another subset on the page                                                               | Only the paragraph's own fonts were searched                                                             | `text-runs.ts`                  | Same family + same weight + same slant fonts of the page are used first                                        | S6, `exact-export.test.ts`               |
| 6   | Text longer than its room silently re-wrapped the paragraph                                                                                                  | The in-place layout gave up past the limit                                                               | `local-edit.ts`                 | Layout Lock: kept in its line, reported; Reflow is an explicit mode                                            | V1, `editor-layout.spec.ts`              |
| 7   | A word typed at the end of a line could be given to the next line, moving that whole line                                                                    | A tie between two ways of cutting the new text into the old lines                                        | `local-edit.ts splitLines`      | Fewer changed lines win a tie                                                                                  | V2, `local-edit.test.ts`                 |
| 8   | Changing a digit in an Arabic line re-set the whole paragraph in another font                                                                                | Glyphs were matched in reading order; a right-to-left line lies in visual order                          | `local-edit.ts`, `text-runs.ts` | Lines are matched and edited as seen; digits, Latin, punctuation and Hebrew change in place                    | G6 G7                                    |
| 9   | An unchanged Arabic paragraph was written again on every save                                                                                                | Same (no glyph match, so "unchanged" was never recognised)                                               | same                            | Same                                                                                                           | `rtl-export.test.ts`                     |
| 10  | A page with only an in-place edit still gained two wrapper streams and an empty block                                                                        | The export always isolated the page before drawing                                                       | `edit.ts`                       | Nothing is added when nothing is drawn                                                                         | "an in-place edit adds nothing else"     |
| 11  | The old form and the old resources stayed in the saved file as unreferenced objects (old text recoverable) when the page's resources were an indirect object | pdf-lib writes every object it holds, referenced or not                                                  | `remove-text.ts`                | `sweep`: what the page no longer uses is deleted when nothing else refers to it                                | "leaves no copy of the old form"         |
| 12  | In Chrome's engine (PDFium) the rest of the line shifted by a fraction of a pixel after a look-alike letter; pdf.js showed nothing                           | The rest of the show was re-placed with an absolute `Tm`; PDFium adds up its own whole-unit glyph widths | `remove-text.ts showText`       | Everything stays relative to the pen (no `Tm`)                                                                 | PDFium columns of S1–S6                  |
| 13  | A password-protected PDF was reported as "could not be read" in every tool                                                                                   | `instanceof EncryptedPDFError` is false in pdf-lib's ES5 build                                           | `ops.ts loadPdf`                | The message is checked too                                                                                     | "refuses an encrypted PDF"               |
| 14  | A scan, a scan with an OCR layer, outlined text and unreadable fonts all gave the same message                                                               | No classification                                                                                        | `text-runs.ts pageKind`         | Four honest messages (6 languages)                                                                             | `text-runs.test.ts`                      |

Rows 12 and 13 were found by the new tests themselves (the second renderer, the robustness tests).

## 3. The engine now

- **In-place substitution** (`remove-text.ts substituteText`): a replaced glyph's code is swapped in the SAME show
  (same font resource, size, Tc/Tw/Tz/Ts, render mode, colour, clip, graphics state, marked content); glyphs that
  move get a TJ number; every show still ends where it ended, so nothing after it moves. All or nothing, verified by
  interpreting the page again.
- **Forms** (`rewriter`): text inside form XObjects at any depth the scan follows (three levels), drawn once or
  several times, shared between pages or not. Shared streams and resource dictionaries are never changed: the page
  gets a new content stream and each form on the way a new copy; old ones are deleted when nothing uses them.
- **A letter the font lacks**: drawn at its place, in order — first in another subset of the same typeface on the
  page (the original font, level 1), else in the look-alike or standard face (level 2, said in the Inspector).
- **Width policy** (`local-edit.ts`, round 4): equal widths move nothing. New characters take their advance, the
  spacing the line's producer wrote into its glyph positions (letter- and word-spacing, the median gap on the line),
  and the kerning of their pairs (the paragraph's own pairs, else the look-alike face's where the paragraph shows its
  producer kerned like that face); a removed character takes its spacing with it. Otherwise the rest of the edited
  word moves and the next word gap absorbs the difference while it is at most half the line's natural word gap
  (space glyph and spacing) — the same rule both ways, so editing back restores the glyph positions; a positioned
  gap (twice the natural gap or more: a tab stop, a column) absorbs while it stays between half and twice its width.
  Else the rest of the line moves. A justified line (not a paragraph's last) shares the difference among its word
  gaps, each giving at most half a natural gap, and keeps both edges. A right-aligned line gives way on its left
  instead (mirrored), a centred line on both sides.
- **Alignment** (`lift.ts lineAnchor`): several lines say it themselves (same right edges, different left ones). A
  single line is judged by what it lines up with on the page within 0.75 pt: a shared left edge always wins; flush
  right with two other lines, or one for a number, or one within 0.05 pt (a producer's computed alignment, round 4);
  a money amount among lines of the same width; centred with two other lines, one within 0.05 pt, or on the page's
  centre. When in doubt the line stays left-anchored.
- **Two modes** (Inspector, existing text only): **Keep layout** (default) never re-wraps; a line wider than its
  room stays in its line, the Inspector says by how many points and the save repeats it. **Reflow paragraph** lays
  the paragraph out again, shown in the preview before saving. A line break added or removed is a reflow by nature
  (the Inspector says so).
- **Right-to-left lines**: digits, Latin, punctuation and Hebrew letters are edited in place, the line keeping its
  right edge. Arabic letters need shaping the page's glyph codes cannot give: that edit is a reflow in the library
  face (level 3).
- **Capability levels** (`EditExport.levels`): 1 in place with the original font's glyphs; 2 in place with a
  look-alike letter, or a line written again; 3 paragraph laid out again; 4 OCR-assisted editing of a scanned
  page, done on its pixels before the export (section 11; the export only sees pictures, so `levels` never
  holds a 4); 5 covered, original kept underneath (clipping text, vertical text, fonts whose widths cannot be
  trusted), always said to the user.
- **Page kinds** (`pageKind`): native text; scan; scan with a hidden OCR layer (never offered as the page's text:
  like a plain scan, its picture is read again); outlined text; text in fonts without usable character codes;
  empty.
- **Signed PDFs**: editable, with a warning when the file opens and in the Export panel (saving invalidates the
  signature). **Encrypted PDFs**: refused with "password-protected, unlock it first".

## 4. Supported / not supported

| Case                                                                                                                                           | Result                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Letters, digits, punctuation replaced, added or removed inside a line, in a font that has the glyph                                            | Level 1, in place                                                          |
| Any upright or rotated angle, slanted, `/Rotate` 90/180/270 pages, scaled CTM, Tc/Tw/Tz/Ts, outlines, fill + stroke, any colour space, opacity | Level 1, in place                                                          |
| Right-aligned and centred lines                                                                                                                | Level 1, the aligned edge is kept                                          |
| Text in form XObjects (drawn once, several times, nested, shared by pages)                                                                     | Level 1, in place in a copy                                                |
| Digits, Latin, punctuation in Arabic lines                                                                                                     | Level 1, in place                                                          |
| A letter the subset lacks, another subset of the typeface on the page has it                                                                   | Level 1, that font's glyph                                                 |
| A letter no font of the page has                                                                                                               | Level 2: that letter in the look-alike face, everything else untouched     |
| Text wider than its room                                                                                                                       | Kept in its line and reported (Keep layout), or Reflow                     |
| Line breaks added or removed, text restyled in the Inspector, Reflow mode                                                                      | Level 3: paragraph laid out again                                          |
| Arabic letters changed                                                                                                                         | Level 3: paragraph shaped again in the library face (close, not identical) |
| Decomposed accents, fonts written as direct dictionaries, hyphenated paragraphs re-joined                                                      | Level 3                                                                    |
| Clipping text (Tr 4–7), vertical writing, fonts without usable widths, forms nested more than three deep                                       | Level 5: covered, original kept, said                                      |
| Scanned pages, with or without a hidden OCR layer                                                                                              | Level 4 (section 11): lines read on the device, changes saved as pixels    |
| Outlined text                                                                                                                                  | Not offered as text; the page says so                                      |
| Encrypted PDF                                                                                                                                  | Refused with a clear message                                               |

## 5. Proof: the regression corpus

`tests/fixtures/precision/corpus.ts` (116 PDFs built in code) and `src/features/editor/precision-corpus.test.ts`.
Each case is edited the editor's way (detect → lift → edit → export), reopened, and compared, with **no tolerance**
(any channel difference counts):

1. with the ORIGINAL outside the region where a native reference differs from it — pdf.js at 2× and 4×, PDFium
   (Chrome's engine, WebAssembly, tests only) at 2×;
2. with a REFERENCE PDF that draws the edited line natively under the width policy, worked out from the fonts' own
   metrics, never from the editor's code — pdf.js 2× and 4×, PDFium 2×;
3. every other page; 4. text extraction (pdf.js and PDFium), font, size, colour; 5. page sizes, rotation,
   annotations, outline, form field and its value, metadata, tags and marked content; 6. the app's own after-save
   check; 7. reopen the export, edit back, save: the original again (four times over in the P cases); 8. the
   expected path, level and overflow report.

Cases: A single letters · B numbers · C bold · D colours · E sizes · F typography · G languages (French, Spanish,
German, Italian, Arabic lines) · H rotation and transforms · I tables · J 30 pages with outline, link, field,
metadata · K page kinds · L annotations · N the prompt's own examples · P repeated edits · Q text near other
content · R alignment · S missing letters · T text state · V overflow · W words and sentences · X forms · Z
drawing order and graphics state · Y how a real producer writes text (round 4: one glyph per Tj with letter- or
word-spacing in the positions, a justified line, a ligature named U+FB03; 121 cases since). Six more tests cover encrypted and damaged files, an undone edit, "nothing else
added to the page", "no copy of the old form left", and the levels.

Run: `npx vitest run src/features/editor/precision-corpus.test.ts` → `tests/fixtures/precision/out/report.md`,
`.json`, and one picture per case (original | export | changed pixels in red). The 2026-11-13 run is saved as
`docs/edit-pdf-precision/report-2026-11-13.md`.

**Result (2026-11-13): 116 / 116 pass.** Of the 113 edited cases (3 are pages with nothing to edit), 112 change the page in place — 107 at level 1, 5 at level 2 (a look-alike letter) — and 1 is a reflow (Arabic letters, level 3). Changed pixels outside the edit: **0 in all 113**, in pdf.js at 2× and 4× and in PDFium at 2×; other pages: 0. The 106 exact cases render identically to their native reference in both renderers (0 px), and 105 of them restore the original exactly when edited back (V1 has no way back, see limits). The reflow case G8 leaves the rest of the page untouched but differs from a native rendering inside its line (1,157 px at 2×).

Pictures (original | export | difference):

| Case                                      | Picture                                                     |
| ----------------------------------------- | ----------------------------------------------------------- |
| R1 amount flush right grows to the left   | ![](edit-pdf-precision/R1-right-aligned-amount-grows.png)   |
| X1 form drawn twice: one drawing changes  | ![](edit-pdf-precision/X1-form-drawn-twice.png)             |
| S3 missing letter stays under the overlay | ![](edit-pdf-precision/S3-missing-letter-under-overlay.png) |
| G6 digits in an Arabic line               | ![](edit-pdf-precision/G6-arabic-line-digits.png)           |
| V1 overflow kept in its line              | ![](edit-pdf-precision/V1-overflow-kept-in-line.png)        |

The editor itself: ![](edit-pdf-precision/ui-right-aligned-amount.png) ![](edit-pdf-precision/ui-overflow-notice.png)

## 6. Performance (measured, this PC, Node 24)

`EDIT_PERF=1 npx vitest run src/features/editor/edit-perf.test.ts`: a 100-page document, 42 lines and 2,858
glyphs a page, one letter changed on page 50.

| Step                                                             | Time   |
| ---------------------------------------------------------------- | ------ |
| Open (pdf-lib parse, once per document)                          | 38 ms  |
| Read one page (content interpreter)                              | 33 ms  |
| Detect the paragraphs of one page (pdf.js text + glyph matching) | 91 ms  |
| Lift one paragraph                                               | 6 ms   |
| Layout per keystroke                                             | 3 ms   |
| Save: parse, in-place edit, verification, write 100 pages        | 110 ms |

Pages are read on demand (the last few kept), the export touches only edited pages, and the layout is pure
arithmetic on the lifted glyphs. No optimisation was needed; the test fails if a keystroke passes 20 ms or a save
one minute.

## 7. Limits (known, not hidden)

- **Scans** (sections 11 and 13): the old words, and whatever a cleared area held, stay in the picture under the
  change (said to the user: this is not a redaction); eight font families are compared; OCR reads in the page
  language, the browser's languages and English; a page turned more than a slope of 0.11 is not offered; on a page
  mixing real text and a scanned picture, the picture is read only when it is clicked in Edit Text.
- **Arabic letters** are re-shaped in the library face: close, not identical (G8: the rest of the page is
  unchanged, the line itself differs from a native rendering). A library face wider than the PDF's (Noto Sans Arabic
  for Arial) makes the line grow past its old box (real-producer ar-0, section 12). Fonts whose ToUnicode names
  Arabic glyphs by their presentation forms (Skia) are read as letters; glyphs it names as Farsi letters (`ی`, `ھ`)
  read as those.
- **Look-alike letters** (level 2) are close to, not identical with, the original font. Round 4 ran real Windows
  font subsets written by Chromium (section 12): Arimo, Tinos, Carlito, Cousine, Caladea and Gelasio are close;
  Verdana, Tahoma and Segoe UI have no metric-compatible face in the library.
- **A word typed again** keeps the producer's kerning only where its paragraph shows the pair, or shows that its
  producer kerned like the look-alike face; it is placed by the PDF's widths (1/1000 em), which Chromium's own
  positions can differ from by up to 0.005 pt a glyph. A ligature an edit broke is formed again only where the page
  shows it (subsets have no GSUB). Such a round trip is close, not exact (section 12).
- **Width policy reversal**: exact for word gaps; a positioned gap (twice the natural word gap or more: a tab stop, a
  column) keeps the half-to-twice rule, which an edit back does not always reverse. A justified line takes at most
  half a natural gap per word gap; a larger change moves the rest of the line (its right edge then moves).
- **Pen moves**: a show an edit empties is dropped when the text after it is placed by Td (Skia); where the text after
  it is placed relative to the pen, it stays as a bare `[n] TJ` (no glyph, no font).
- **Subsets without a ToUnicode map** (some LaTeX Type 1 subsets) and **Type 3 fonts whose glyphs are not plain
  outlines** (their own colours, pictures, strokes, clips): kept glyphs stay exact, new letters come from the
  paragraph's own glyphs or a look-alike. Type 3 fonts that only fill outlines are reused like any font (section 14).
- **A letter the file's font does not hold** cannot be exact in any font: Chromium keeps only the glyphs a page
  uses. It is written in the closest library face (serif for a serif, the weight the file records) and named in the
  Inspector. On the owner's product plan, " pro" typed after "& tutorial studio" has its r and o from the PDF's
  Fraunces and its p from Noto Serif.
- **A row with no room left** (section 14): a cell that grows past the free space on both its sides runs over both
  by the same amount and is flagged in the Inspector. The owner's report has 8.9 pt between three amounts: one more
  digit (5 pt) fits, two do not at the original size.
- **The editor's background layer** (section 14) is not used for turned text (its cover keeps a flat colour) or for
  text the export cannot take out of the content (covered, as before).
- **Overflow** that overlaps the next text reads as one line with it after saving: editing it back does not restore
  the original spacing (V1 skips the round trip for that reason).
- **Alignment** of a single line is a judgement from the page (section 3); an ambiguous line stays left-anchored.
- **Renderers**: pdf.js and PDFium agree on every case. Adobe Acrobat, Apple Preview and others were not run. A
  glyph moved back to its place lands within 2e-5 pt of it, written as a TJ number where the producer wrote a Td:
  at text sizes this can still change a few anti-aliased edge pixels (1–4 px at 2× in five real-producer round
  trips).
  Two renderer facts worth knowing: PDFium places glyphs on whole pixels from its own whole-unit widths, so after a
  look-alike letter the rest of the line can differ by that one glyph's rounding (0 pixels in the six S cases);
  pdf.js draws a line moved by a leading TJ number and the same line started at another `Tm` with a few edge
  pixels of difference at 4× (the reference uses the TJ form for that reason).
- **Saving** rewrites the whole file with pdf-lib, on purpose: an incremental update would keep the old text in the
  file. Unchanged objects are kept, byte offsets change, and any digital signature stops verifying (warned).
- **Mobile** e2e was not run in round 3.
- **The cursor on a phone** (section 15): a tap goes to the letter under the finger, but a long press selects with the
  browser's own handles, over the box's hidden text: on a text of several lines they are not where the page shows the
  words. Typing, Backspace and the cursor keys are right there too.
- **A click on the very edge of the open box** counts as outside it in WebKit and ends the edit, as any click outside
  does; in Chromium the edge still belongs to the box.
- **Amounts closer than a thousands separator** (2 pt at 11 pt) read as one text: nothing tells that gap from the
  space inside "11 384". In a row of amounts 4 pt apart, an amount that no longer ends with its decimals
  ("11 384,601 0") is read as one text with the next when the saved file is opened again; its glyphs are where they
  were put.
- **A centred heading written with a turned text matrix** (90°) is start-anchored: an edit does not centre it again.
- **Line joints without a cursor**: a text changed in the Inspector's field, or pasted over several lines at once so
  that a line's joining space goes, is cut back into its lines by fewest changed characters (section 15); typed in the
  page, the cursor says which line.
- **Browsers** (section 15): Chromium (desktop, Pixel 7) and WebKit (desktop, iPhone profile) ran the cursor specs.
  Firefox did not (Windows refuses to start Playwright's Firefox on the development PC), Edge is not installed there,
  and no real Safari, iPhone or Android device was used.

## 8. Engine and licences

Kept: pdf.js (Apache-2.0) for rendering and text, our content interpreter, pdf-lib (MIT) for the object model and
saving, fontkit (MIT) and bidi-js (MIT). An in-place edit never needs a library to "draw" text; it only stores a
rewritten stream. Added for tests only (devDependency, not shipped): `@hyzyla/pdfium` (MIT) with PDFium
(BSD-3-Clause / Apache-2.0). Not used: MuPDF (AGPL, would need a commercial licence), HarfBuzz (fontkit shapes the
reflow path), any paid API.

## 9. Production

Live on https://pdf-nova.com since 2026-11-13 (`24ec628`, tag `deploy-20261113-095650`; rollback image
`pdf-nova-app:before-edit-engine-r3-20261113-095650`). After the deploy, 12 editor tests were run against the live
site itself (the two layout tests of round 3, the signed and scanned notices, paragraphs, forms drawn once and
twice, Arabic): 12 passed.

## 10. Keeping it this way

Before any change to Edit Text: `npx vitest run src/features/editor src/lib/pdf --maxWorkers=2` (unit, fonts,
corpus with both renderers, export/reopen, right-to-left), `npm run typecheck`, `npm run lint`, then a production
build and `tests/e2e/editor*.spec.ts`. A failing corpus case is a defect to explain, never a threshold to loosen;
a new limitation goes into section 7.

## 11. Scanned pages (level 4, live since 2026-11-13: now `3bdbfd7`, tag `deploy-20261113-184151`)

Owner request: a scanned page must be editable and the new text must keep the scan's look (colour, faded and
pixelated ink, font family, weight). A scan is a picture, so nothing here touches text operators.

- **Reading** (`src/features/editor/scan-text.ts`): in Edit Text, a page of kind `scan` or `ocr` is rendered at the
  density of its own picture (from the largest image on the page, capped at 16 megapixels) and read by the OCR tool's
  engine (tesseract.js, on the device, Free, no upload). Each line becomes one run; lines the engine is unsure of
  (under 55 %) or turned more than about 3° are not offered.
- **Look of a line**, measured on its pixels (`src/lib/pdf/scan-look.ts`, pure, unit-tested): paper and ink colour
  (the ink corrected for how much the blur thins the strokes), grain of the paper, blur of the edges (the page's
  own, found by drawing the line and blurring it until its edges are as soft), baseline (the row where the ink of
  the letters ends most abruptly; underlines and table rules are set aside first) and size (the scale at which the
  drawn line's rows of ink lie like the scan's: the body of the letters decides, not one tall accent or bracket).
- **Face of a line**: the family first, among Arimo, Tinos, Cousine, Carlito (Arabic: Noto Naskh Arabic, Noto Sans
  Arabic), by how evenly the face's word widths match the scan's and by shape once drawn and blurred like it; the
  page's usual family is kept unless another fits clearly better. Then the weight: printed and scanned ink runs a
  little beyond the outlines of clean letters, by about the same over a page (the middle of what its lines need as
  regular text); a line, and each word of it, is bold when only the bold face comes close to that. So a bold label
  in a regular line ("Concerne : …") is known word by word, and a new word takes the weight of the word it
  replaces. Italics: found by the lean of the strokes; the exact lean is measured and drawn text is slanted by what
  the look-alike face lacks (Calibri Italic leans more than Carlito Italic). Each line also keeps how fat its own
  ink runs, and new words are drawn that much fatter.
- **A change** (`scanPlan`): the words of the line are compared with the new text (longest common subsequence).
  Words left alone are not touched at all; changed words are cleared and drawn again; words after a change slide
  along the line as the very pixels they are in the scan. A right-aligned line keeps its right edge. Another font,
  size or colour, or a text that wraps, draws the whole line again. Deleting a line's text clears the line.
- **The picture** (`composePatch`): cleared ink is filled row by row from the paper at both its ends and grained like
  the page; new text is drawn in the matched face at three times the density, brought down and blurred like the
  scan, in the line's ink (thresholded on a black-and-white scan). Everything else is transparent. The same PNG is
  what the page shows and what is saved (an image over the scan, `flattenScans`); the scan itself is never
  rewritten, which is why the old words stay underneath (`KEPT.scan`, said when a line is opened).
- **Proof** (as of round 2; round 3 below adds to it): `scan-look.test.ts` (26 tests: levels, grain, blur, rows, rules, word boxes, edges and ink spread,
  size from the rows of ink, slant, every kind of change, the patch, the PNG writer); `tests/e2e/editor-scan.spec.ts`
  (3) on synthetic 150 dpi scans (`scan-fixture.ts`: PDFium's own faces, blurred, tinted, grained): a number
  changed → only its part of the line differs from the original render (x 167–237 pt of a 480 pt page), every
  other pixel of the page identical, new ink in the scan's faded grey, no text added to the file; a line emptied →
  paper with grain, nothing else changed; a regular word beside a bold label → redrawn as light as the word it
  replaces, well under the label.
- **Trials while building** (same generator, not kept as tests): 150 dpi PNG 9 / 9 lines with the right family,
  weight and slant, baselines within 0.4 pt, blur 0.75–0.85 for a true 0.8, grain 3.2 for 3; JPEG quality 75 9 / 9;
  300 dpi 9 / 9; page turned 0.8° 9 / 9 (slope followed); black-and-white 300 dpi 8 / 9 (one line misread by OCR);
  full A4 page 36 / 37; a faded, blurred, grainy photocopy (blur 1.5, grain 6) 6 / 9 (one line misread, one italic
  and one short line missed). Time on this PC: the 9-line half page, 2–2.5 s of OCR and under 1 s of matching; a
  full A4 page of 37 lines, 6 s of OCR and 6 s of matching before the matching was made cheaper (not timed again
  on an idle machine afterwards).
- **Live check**: after each deploy the `editor-scan` tests and 11 other editor tests passed against
  https://pdf-nova.com itself (14 after the second), and the owner's edit was redone on his scan in his Chrome.
- **The owner's real scan** (2026-11-13, a 5-page French notice, 300 dpi, Calibri, with a hidden OCR layer): the
  first live version redrew "N°174/2025" (thin italic) bold and upright in a greyer ink, and the date in Arimo.
  Causes: one decision mixed family and weight; ink that runs fatter than the clean face read as bold; the size
  came from the tallest letter (an accent the engine missed made a line 25 % larger); an underlined e-mail passed
  for a baseline. After the changes above, on that page: 29 lines read; every body line Carlito, sizes 10.9–11.4 pt
  (were 10.3–13.7); both title lines regular italic with a measured extra lean of 0.08–0.11; the date bold italic;
  bold labels and regular text told apart word by word in the six lines that mix them. The three edits tried
  ("N°174/2026", "15 juin", "IAB" beside the bold "Concerne") come out in the weight, lean and colour of their
  lines. Known difference left: drawn edges are smoother than the scan's slightly rough ones.
- **Round 3** (2026-11-14, live `f45709d`, tag `deploy-20261114-181759`): every word of a scan redrawn in its measured look and
  compared with its own pixels, on the owner's 5 pages and 22 generated scans in real Windows fonts with the truth
  of every word (temporary harness, not kept). What changed:
  - _Place and width._ A canvas gives a letter's outline in whole pixels at text size: the blank sides of new words
    are measured at 1000 px (they stood 0.7 pt right and pushed the rest of the line 1 to 2 pt); comparisons use
    no kerning, like the export; a new word takes the width of the word it replaces (`ScanSource.words[].wide`).
  - _Ink weight._ Per word (`spread`): the line is drawn at a first guess and once more 0.3 px fatter; what the
    second gained says what a pixel of spread adds, and the word is drawn to weigh what the scan's word weighs (the
    greys its pixels lie under the paper, light evened, within two pixels of ink that counts). Spread may be
    negative (a faint print); a line's ink is never more than 12 greys deeper than the deepest any line shows.
  - _Other slant._ Words leaning in an upright line, or upright in a leaning one (`tilt`, from the lean of each
    word with four small letters or more: italics lean 0.11 and more, upright words 0.06 and less, on every font
    tried), are drawn in the other slant of the family, with their own extra lean (`tiltSkew`). A line passes for
    italic only if the italic of the page's family fits it better than the upright (a date's slashes lean too).
  - _Families._ Arimo, Tinos, Cousine, Carlito, Caladea, Gelasio, Noto Sans, Open Sans. The page's six longest
    lines, drawn in every family's regular, say which two fit the page; each line is drawn in those and in the
    two faces closest by the widths of its words. Drawing all sixteen faces for every line was right but slow;
    drawing the four closest by widths mixed similar families on one page.
  - _Light._ `paperLight`: the paper's grey block by block (the grey a quarter of a block is brighter than, the
    middle of the neighbours' for a block all in ink). The engine reads a copy with its light evened; ink is
    measured and cleared against the paper around it; new ink is drawn in the light of its place; cleared paper
    takes the brightness of the open paper above and below (between letters the paper is a shade darker).
  - _Turned pages._ `pageSlope` (the lean at which the lines of a small copy fall into the sharpest rows); the
    engine reads the picture set straight, its lines are put back; letters are drawn turned; a part of a line
    clears only the rows it stands on (`scanPlan` `part`). Up to a slope of 0.11.
  - _Right-to-left._ `scanPlan` walks a line the way it is read (`u` grows with the reading), so Arabic lines
    change word by word; a line whose words do not stand in reading order is drawn whole. Baseline and size of
    joined letters come together from the rows of ink (`profileScale` with a shift); their slope is the page's.
  - _Tables._ `linesOf`: a line of the engine is cut at blanks wider than two and a half lines and at the sides of
    cells (`walls`: columns inked in half their rows and in half the margin rows, thin; the same across for a
    cell's top and bottom); word boxes move in to their ink however far it is.
  - _Edges._ `roughness`: what a slight blur takes from the pixels of the edges, the scan's less the drawn
    line's; new edges get that much at random.
  - _Tried and dropped._ Spacing letters out instead of stretching them (for wide small print): it never drew a
    test scan better than stretching. The grain of the ink inside strokes: at these stroke widths the measure
    reads the shape of the stroke, not grain.
  - _Result._ Owner's scan, text of 8 pt and more, 708 words: ink 1.01 times the scan's in the middle, 0.98 to
    1.05 for nine in ten; left edge within 2 px for 98 %. Generated Latin scans: all lines read, weight right for
    99 to 100 % of words (photos 97 %, one 88 %), slant 97 to 100 %, ink 0.92 to 1.09. Arabic: all lines read
    (photo 93 %), weight 87 to 98 %, ink 0.84 to 1.38 word by word (other letter designs than the scan's).
  - _Proof kept._ `scan-look.test.ts` 33 tests (new: evening the light, the turn of a page, rough edges, the
    sides of a cell, a right-to-left line, a word's own ink, width and slant), e2e `editor-scan.spec.ts` 6 (new:
    a word as wide moves nothing after it, an italic term stays italic, a photo askew in uneven light) and
    `editor-scan.mobile.spec.ts` 1 (the same change on a phone).
- **Not tested**: real phone photos and real Arabic scans (generated ones only); real scans other than that one.

## 12. Round 4: real-producer corpus (2026-11-22)

**Measured.** The engine had only been proven on PDFs built with pdf-lib. Round 4 measured it on 27 documents and
319 edits printed by Chromium 153 (Skia/PDF) with real Windows fonts (`scripts/real-pdf-corpus.mjs`,
`tests/real-pdfs/real-producers.test.ts`, `REAL_PDFS=1`): each edit through the editor's own pipeline, compared with
the original and with Chromium's own printing of the edited text, in pdf.js and PDFium, then edited back. Skia writes
every font as a Type0 / Identity-H subset with ToUnicode, mostly one glyph per `Tj` with a `Td` between glyphs,
CSS letter- and word-spacing in those positions (no Tc, no Tw), ligatures as U+FB01–FB03 (Calibri), Arabic as
presentation forms, ligatures inside `/Span <</ActualText (fi)>> BDC`. The first measurement found ten defects
(`docs/edit-pdf-precision/real-producers-2026-11-21.md`, the "before"); the fixes and the measurement after them are
in `docs/edit-pdf-precision/real-producers-2026-11-22.md`.

**Fixed** (cause, place, before → after; details and every edit in the 2026-11-22 file):

- D2 alignment — `lift.ts lineAnchor`: one other line within 0.05 pt now proves a right or centred alignment.
  7 edits with 22–138 px outside their line → 0.
- D4 ligatures — `text-runs.ts glyphText`: a glyph mapped to U+FB00–FB06 reads as its letters. 12 edits that
  could only lay their line out again (level 3) are in place.
- D3 Arabic — `text-runs.ts plainArabic`, `paragraphs.ts readingOrder`, the font a typed character goes into
  (`local-edit.ts`). The Arabic paragraph is found; digits and Latin in the mixed line are level 1, 0 px outside
  (were level 3, 430–507 px).
- D1 turned lines — `lift.ts normalizeObject` keeps a turned text's box (its centre is the centre its lines turn
  about); no room is claimed for a turned line; `verify-export.ts` reads a turned line along its own baseline.
  4 edits at level 5 or written again → in place, the after-save check clean.
- D5 justified lines and D6 reversibility — `local-edit.ts`: a word gap takes a change while it is at most half the
  line's natural word gap (`naturalGap`), a rule that does not depend on the gap as it is now. No rule of the current
  gap and the change can be reversed for every gap: an edit back sees the gap the edit left, which two different
  originals can leave (a gap that absorbed, or one that let the rest move). Positioned gaps (twice the natural gap or
  more) keep the old half-to-twice rule (R7: an amount grows into its tab gap). A justified line shares the change
  among its gaps (`justifiedGaps`). The precision corpus's reference policy (`corpus.ts absorbs`) follows the same
  rule; A8, S2, S4 now let the rest of the line move for a narrowing of half to one natural gap.
- D8 spacing written in positions — `local-edit.ts lineSpacing`: removed and new characters take the line's own
  letter- and word-spacing. ls-4-delete: 5,286 px vs native and not editable back → 0 and 0.
- D7 kerning — `local-edit.ts kernsLike`, `faceKern`: the subsets hold no kerning; new pairs are kerned like the
  look-alike face where the paragraph shows its producer kerned exactly like it (Chromium's Arial and Arimo agree:
  T-u −37/1000). k1-4-delete: 5,427 → 12 px vs native, round trip 397 → 0.
- D9 leftovers — `remove-text.ts substituteText`: emptied shows dropped when the page still draws everything where it
  was, the font switch of an earlier edit removed, fonts no longer selected taken out of the page's resources, the
  `/ActualText` of a span whose glyphs changed removed (PDFium read "confi rms"), glyphs typed back go into a show of
  their own font (`edit.ts substitutions`). No unused font after a round trip.
- D10 residue — a font size written back after a look-alike glyph lost digits (Skia sizes such as 14.6599991875);
  now exact. The other residues are sub-pixel: glyphs come back within 2e-5 pt.

**Totals (2026-11-22):** 319 / 319 lines found; level 1: 214, level 2: 104, level 3: 1, level 5: 0 (were 204 / 96 /
16 / 2, and 1 not found); 318 edits in place; changed pixels outside the edited line in 1 edit (were 15); round trip
exact 293 / 319 (were 258 / 318); after-save check clean on all 319. The test now holds every edit to these rules;
its `KNOWN` table lists the 26 exceptions with their reason.

**Still not exact, and why:** the Arabic letter edit (level 3 in Noto Sans Arabic, wider than Arial: the line grows
past its box); 11 words typed again without the producer's kerning (the paragraph no longer shows a kerned pair, or
no metric-compatible face exists: Verdana, Tahoma); one word placed by the PDF's rounded widths (0.0038 pt); 7 round
trips through a ligature the first edit broke; one justified line narrowed beyond what its gaps may take; 5 sub-pixel
residues. Next step: reuse kerned pairs and ligatures shown elsewhere on the page (needs a TextSource field in
`editor-model.ts`), and shape only the changed Arabic word in place.

**Precision corpus (2026-11-22):** 121 / 121 cases pass (116 earlier + Y1–Y5), 128 / 128 tests in the file, 0 changed
pixels outside the edit, in `npx vitest run src/features/editor src/lib/pdf --maxWorkers=2` (847 tests: 845 pass, 1
skipped, 1 fails in `src/lib/pdf/scan-erase.test.ts`, a timing test of another work in progress, not Edit Text).

## 13. Pictures, areas, mixed pages and device fonts (2026-11-22)

Same round as section 12 (owner master prompt of 2026-11-21: text AND images of a scan, images of a native PDF, pages
that mix both, the right engine chosen by what is clicked). Working log: `docs/doc-engines/PROGRESS.md`; results of
the whole round with the scenario list: `docs/doc-engines/RESULTS.md`.

### 13.1 An area of a scan cleared to its paper

- **What:** the Whiteout tool on a scanned page (kind `scan` or `ocr`, or a scan with real text typed over it: a
  picture covers at least 85 % of the page) no longer lays a flat colour. The area becomes a "Cleared area"
  (`WhiteoutObject.area`): everything in it is removed and the paper is rebuilt from the scan around it. A click
  instead of a drag takes the box of the picture under the pointer.
- **How** (`src/lib/pdf/scan-erase.ts`, pure, no canvas): the band of scan around the area (about 10 points) gives
  the paper's light on each side (ink touching a side is bridged along it); the inside is a Coons patch of the four
  side profiles, so a gradient or the edge of a shadow runs through; a ruled line that enters one side and leaves
  the opposite one at the same place (at most 8 px thick) is carried across, anything else in the area goes,
  frames of the removed picture included; the grain is real paper copied from the band in small patches, each with
  its best-fit plane removed. A black-and-white scan stays pure black and white. `paperShare` says how much of the
  band is plain paper: under 0.5 the editor says beside the area that the fill may show.
- **Saved** like a changed scanned line: a PNG of the area laid over the scan (`scan-text.ts areaPatch`,
  `flattenScans`). The scan itself is not rewritten, so the content stays in the file underneath: the panel says so
  and points to Redact PDF. This is not a redaction.
- **Measured** (`scan-erase.test.ts`, 15 tests; numbers in `tests/fixtures/scan-erase/out/numbers.json`): largest
  step at the border 2.56 grey levels for a grain of sigma 3 under a light gradient; with text touching the border,
  rows and columns within 1.66 and 2.91 of the paper; three crossing rules carried with their thickness, a rule
  that stops inside is gone; grain sigma 3.78 against the page's 4.03, neighbour correlation 0.77 against 0.84, no
  repetition (largest correlation at lags 4 to 40: 0.14 against the page's own 0.12); cream paper kept within 0.16
  per channel; `paperShare` 0.24 inside a photo, 0.82 beside text.
- **End to end** (`tests/e2e/editor-scan-area.spec.ts`, reading the downloaded PDF with PDFium): a picture drawn
  over is paper with the page's grain, between the paper level on its left and on its right under a lamp's slope,
  no seam at either side, and **0 changed pixels outside the area**; a word standing on a ruled line is gone and
  the rule still runs through every column of the area. Pictures: `docs/doc-engines/pictures/scan-before.png`,
  `scan-area-cleared.png`, `scan-rule-kept.png`.

### 13.2 A picture of a scan as an object

- **What:** in Select & Move or Edit Text, a click on a picture of a scan (a photo, a logo, a stamp, a block)
  takes it off the page: a picture object holding its own pixels over a cleared area. It is a preview until it is
  changed (a click elsewhere puts the page back); then it can be dragged, resized (proportions kept), turned,
  replaced ("Replace with a picture…", fitted inside the old place, never stretched) or deleted (the area stays
  cleared). Undo and redo work as for any object.
- **How:** `scan-erase.ts areaAt` finds the block under the point on a copy of at most 1200 px; `scan-text.ts
  cutOut` then keeps only the picture: paper that reaches an edge of the cut is made transparent and the box is
  trimmed to what is left, so the cleared area is no larger than the picture and a logo moved elsewhere brings no
  rectangle of its old paper along.
- **End to end:** moved 250 pt away, the picture is as dark where it was put as where it was (body and light band
  within 6 grey levels), its old place is paper, and no pixel changes outside the two boxes (3 pt allowed around
  them for the frame's soft edge); replaced by a 2:1 red picture in a 120 × 90 place, the red is 120 × 60, centred,
  paper above and below; deleted, the place is paper. On a phone (`editor-scan-area.mobile.spec.ts`): tap, Delete in
  the panel, 0 changed pixels outside.

### 13.3 The words of a scan that keep their letters

- A text that differs from the line it was opened as **in colour (or opacity) only** is no longer drawn again:
  every word keeps the scan's own letters and takes the colour (`scan-look.ts scanPlan` `tint`, `composePatch`:
  each pixel keeps the share of ink and the grain it has; only what the ink adds to the paper changes). Before,
  the whole line was redrawn in the matched face and words stood up to 6 px off in the test scan.
- New end-to-end tests (`editor-scan-more.spec.ts`): a word removed from a line (the words before it are the scan's
  own pixels, the words after it slide by its width with their own widths, no other line changes); a line given
  another colour (ink red, the same words within 3 px of where they stood, no other line changes).

### 13.4 Images of a native PDF

- **What:** in Select & Move, a click on an image of a page with real content takes it off the page as a picture
  object (`ImageObject.pdfImage`) with a cover that stands for its old draw (`WhiteoutObject.pdfImage`, drawn as
  nothing). While it is off the page, the page is drawn from a one-page copy without that draw
  (`page-pictures.ts pageWithout`, `PageStage` `base`), so nothing stays behind a moved picture, on any background.
- **Saved in the page content itself** (`src/lib/pdf/page-images.ts changeImages`, called first in `exportEdits`):
  moved, resized or turned, it is the SAME image XObject drawn with another matrix at the same point of the
  drawing order, in the same graphics state: no decoding, no recompression. Replaced, the new picture is embedded
  and drawn where the old one was, fitted and centred. Deleted, its draw leaves the content and the image leaves
  the file when nothing else uses it. Shared streams and resource dictionaries are never changed (the text
  engine's rewriter is reused); everything is verified by reading the page again, else the file is left as it was.
  When a clip would cut the picture at its new place it is drawn again at the end of the page instead.
- **Not offered:** inline images, stencil masks, skewed draws, images in annotations, patterns and Type 3 glyphs,
  and a draw covering 85 % of the page or more (that is the page's background or the scan itself). A change the
  engine refuses is said after saving (`keptImages`): the original stays under a cover and the picture is drawn on
  top.
- **Proof:** `page-images.test.ts` (46 tests): every change against a REFERENCE PDF built natively, **0 changed
  pixels in pdf.js and in PDFium**, text extraction equal, other pages equal, link, outline, field and metadata
  kept, and placing back renders the original; cases: nested `q/cm`, no `cm` of its own, scaled and mirrored CTM,
  turned 30°, rectangular and other clips, forms drawn once, twice and shared by two pages, the same XObject drawn
  twice, inline, soft mask, stencil, CMYK and Indexed, `/Rotate` 90 and 270 with a shifted crop box, under and over
  text. `page-image-export.test.ts` (6): the export of a moved, unchanged, deleted, replaced, half-opaque and
  refused picture. End to end (`editor-page-picture.spec.ts`): the picture moved from a tinted panel shows the
  panel where it was (not a white box), the file holds ONE image whose bytes are the original's, 0 changed pixels
  outside the two boxes, the page's text is as it was; the editor's own canvas shows no ghost.
- **Limits:** the JPEG path of Replace is pdf-lib's own (`embedJpg`) and was not tested with a JPEG fixture; a
  picture with an opacity of its own is taken out of the page and drawn on top like an added one; images inside
  soft-mask groups are not listed.

### 13.5 A page with real text and a scanned picture

- Edit Text offers the page's real text as text, as before. A click in a picture large enough to hold text (at
  least 72 pt on each side and 4 % of the page) reads it on the device: the engine reads the whole page, and only
  the lines lying in a picture and off the real text are kept (`EditorWorkspace readPictureText`). They are then
  edited like the lines of a scan (section 11), while the real text stays real text in the file.
- End to end (`editor-mixed-page.spec.ts`): one line offered at first and nothing read by itself; after the click,
  the picture's three lines are offered beside it; the typed line opens with its own text; a number of the picture
  changed touches only its part of the line; the typed line is still extractable text and no text was added for
  the picture's line. On a scan with text typed over it, an area is cleared like on any scan.

### 13.6 A letter the subset lacks, from this computer's own font

- The real-producer corpus (section 12) showed the main loss left: in 33 % of edits the embedded subset lacks the
  letter typed, and it was drawn in a look-alike face. "Use this computer's fonts" (Font Library dialog; Chromium
  desktop only, the browser asks for permission) reads the installed faces that match the document's fonts
  (`device-fonts.ts`, Local Font Access API), checks them like an uploaded font (a face whose flags forbid
  embedding is refused and said), and the resolver then prefers them over the look-alike. Only the glyphs used are
  embedded in the saved file. Faces in a `.ttc` collection are cut out by name; faces over 5 MB are refused.
- Measured (`editor-device-fonts.spec.ts`, a Chromium-printed Arial page whose subset has no "w", "issued" →
  "wssued"): the edited line differs from Chromium's own rendering of the same text by **84 pixels with Arimo and
  0 with this computer's Arial** (pdf.js, 2×); in both only the "w" is in another font.
- Limits: not in Firefox, Safari or on phones (no such API: the action is hidden). The first reading of the font
  list took 15 to 40 s in a fresh browser profile on this PC. Bold or italic parts of a paragraph already open
  keep their look-alike until it is opened again.

## 14. Style kept while typing: Chromium's fonts, the real background, tight rows (2026-12-30)

The owner sent a broker report and a product plan printed by Chromium: a number edited on a yellow row got a white
box and ran into the next number; a heading turned into a bold sans from the changed letter on. The saved file was
right in both cases except for the collision; the editor's picture of it was wrong. Three causes, three fixes.

- **Type 3 fonts as real fonts** (`lib/pdf/type3-face.ts`). Chromium (Skia) writes every variable web font (Fraunces,
  DM Sans, Inter) as Type 3 fonts: one small content stream per glyph. pdf.js gives no font program for them, so the
  editor had no face to draw them with, and they were not reused for new text. Glyph procedures that only fill
  outlines (`d0`/`d1`, a path, `f`) are now turned into a TrueType program (cubics to quadratics within 0.0008 em): the
  editor loads it as a web font, and the font is reused with its own codes (`pdf-fonts.ts` `program`, `reuseIssue`).
  A Type 3 font whose glyphs do anything else is left alone. Such fonts are named after the family's default instance
  ("Fraunces-9ptBlack" for a regular heading): the weight is the descriptor's `FontWeight`, an optical size is not
  part of the family name, and two of them are one face only when the letters they share are equally wide.
- **The page's real background under an edit** (`page-image-tasks.ts` `pagePlateTask`, `PageStage` `plate`). The
  editor hid the changed part of a line under a flat colour read around its box: white on a highlight band no taller
  than the line, and wrong on any gradient or picture. It now draws a second copy of the page from which the lifted
  texts' glyphs are removed by the export's own `removeText`, shown only inside what the edit hides: what the saved
  file shows there. The flat colour (now the most common colour inside the box, `background.ts`) is used until that
  copy is drawn, and stays the saved cover of text that cannot be taken out of the content.
- **A longer cell shares its row's room** (`TextSource.room`, `local-edit.ts`). A cell that nearly touches its
  neighbour (less than 0.75 em) grew to one side only. It now grows where the row has room, as near to its own edge
  as that allows, keeping a word space (0.25 em) to each neighbour while there is one; with none left it runs over
  both sides equally.

Proof: `type3-face.test.ts` (outlines, curves, refusals, the program read back by fontkit), `style-fidelity.test.ts`
`type3-chromium` (a letter the line lacks, pixel-identical to a native rendering), `exact-export.test.ts` "a longer
amount shares the room", `background.test.ts`, e2e `editor-true-background.spec.ts` (a band of two colours under an
edited line, on screen and in the saved file; a Chromium font drawn in its own face). The owner's two files were
replayed in the editor and their downloads rendered (not committed: client data).

## 15. The cursor goes by the page's lines (2026-12-30)

The owner typed "O" beside the "O" of a two-line centred heading ("Avis d'Opéré" / "d'achat de Titres en Bourse"):
the letter appeared at the start of line two. The saved file showed exactly what the editor held; the editor held the
wrong text.

**Cause.** A text typed in its original lines is entered through a `<textarea>` laid over the page, its own text
invisible (the page shows the glyphs). For a paragraph, that box was the paragraph's box, and the browser wrapped and
centred the joined text in it its own way: "Avis d'Opéré d'achat de" / "Titres en Bourse". The click that opened the
text used the page's glyphs and was right. Every later click, the blinking cursor, the selection, a double click and
the Up, Down, Home and End keys used the box's invisible layout: a click on the "O" of line one gave the offset of
"d'achat". Any paragraph of two lines or more was affected, at any zoom.

**Fix: one geometry.** `lib/pdf/local-edit.ts` already places every glyph of an edited line (`localLayout`). It now
also answers the cursor's questions, from the same numbers the preview and the export draw with:

- `caretPlace` (offset → line, x, baseline), `caretAt` (page point → offset: nearest line, then the nearer edge of the
  glyph under the point), `caretMove` (Up, Down, Home, End by the page's lines, keeping the column), `selectionSpans`
  (one band per line), `wordAt` (double click). Turned text is un-rotated first; a right-to-left or mixed line goes by
  its visual order (`bidi.ts` `visualOrder`): the cursor before a letter stands on that letter's leading edge.
- `PageStage` draws the cursor and the selection itself (`TypingCaret`, in page points, so the zoom cannot matter) and
  handles the press, drag, shift-click, double and triple click (the system's own click count) and the cursor keys.
  The textarea is left to what only it can do: the keyboard, IME, clipboard and undo. Its own cursor and selection
  are transparent while a text is typed in place.
- New text boxes and reflowed text keep the browser's visible textarea: there the box's layout is the page's.

**Which line a character belongs to.** A paragraph's text is its lines joined by one space, and after an edit it was
cut back into lines by fewest changed characters. " net" typed at the end of line one and "net " typed at the start
of line two give the same text: the cut could put the word on the other line. `TextObject.lineTexts` now records
each line as typed, from the cursor's place at each input (`editedLines`, `typedText`); it is used only while its
lines still join to the text, so undo, the Inspector and older saved sessions fall back to the cut.

**Two detection defects the new tests found.**

- A centred heading of three lines whose first two are about as wide was split in two: the block's side was decided
  by its first two lines, the starting side first. `paragraphs.ts` `alignment` now takes the edge or centre that every
  line of the block shares, the starting side winning only when it fits about as well. On 37 pages of real documents
  (1,436 paragraphs) the paragraphs are the same before and after; five stacked labels are now centred, not left.
- A table cell that grew kept 0.25 em to its neighbour, less than the 0.3 em under which two amounts read as one text
  when the saved file is opened again. `ROOM_MARGIN` is now 0.32 em.

**Proof.**

- `lib/pdf/caret.test.ts` (15 tests): every offset of the heading; a click on each line; 200 random paragraphs
  (seeded) where `caretAt(caretPlace(k)) = k`; turned text; cursor keys; selections; right-to-left and mixed lines;
  line joints; 100 runs of 20 random edits, each changing only the cursor's line.
- `features/editor/insert-anywhere.test.ts` (961 tests, fixtures in `tests/support/insert-fixtures.ts`): 13 code-built
  documents (centred headings of two and three lines, TL/T* paragraph, fragmented Tj/TJ/Td, mixed bold and regular,
  tight and roomy table cells, an embedded subset with accents, a Chromium Type 3 font, a rotated page, a turned
  matrix, two pages with the same heading, a CropBox offset). Each is edited at every offset and at seeded random
  ones (insert, delete, replace, line joints, undo, no change, six keystrokes, a second save), saved, and checked:
  the edited line reads as typed, every untouched glyph is where it was, no pixel changes outside the edited line's
  band, pdf.js and PDFium both read it, other pages are identical, and the saved file opened again gives the same
  lines. `EDIT_DIFF_REPORT=1` writes before/after/difference pictures and `summary.json` to
  `tests/fixtures/precision/out/insert/` (not committed).
- e2e `editor-caret.spec.ts` (4) and `editor-caret.mobile.spec.ts` (1): the owner's case on screen and in the saved
  file; clicks on both lines at four zoom levels (50% to 300%); cursor keys, drag selection, double and triple click,
  Shift selection; the joint of the two lines; a tap on a phone. `playwright.browsers.config.ts` runs them in Chromium,
  WebKit (desktop and an iPhone profile) and Firefox, against any address (`E2E_BASE_URL`; WebKit needs https). Run on
  the live site after the deploy: section 7 and `docs/HANDOFF.md`.
- The owner's file was replayed in the editor before and after the fix (not committed: client data).


## 16. A click that resized, the cursor at the end, the page's own shapes (2026-12-31)

The owner (three files of his own, a notice from a print driver with fonts it does not embed): a letter typed after a
click in a heading landed at the end of its line and the line changed face; the yellow band behind a totals row could
not be selected; several things could not be worked on together; the editor left too little room for the page.

**Why the earlier fixes missed it.** Sections 14 and 15 fixed the text typed *in its own lines* and tested it on
documents built in code with embedded or standard fonts, by single clicks in the middle of texts. Nothing clicked
near the edge of a small text, nothing typed in a text that had left its lines, no test file named a font without
embedding it, and no code read the page's paths at all. The three causes below were all outside what was tested.

**Cause 1: a click resized the text.** A selected text shows a handle at each end. The area that takes the press is
24 px (44 on touch) while the handle drawn is small: on a 30 pt label it covers most of the text. Resizing was
absolute: the edge went *to the pointer*. So a plain click there, or a click a pixel off the handle, moved the edge
(`x` 19.75 → 29.71, `w` 36.75 → 26.8 in the replay): no drag, no notice. A text whose box differs from its source is
no longer typed in its own lines (`localLayout` → null): it is drawn whole by the browser and re-wrapped.
**Fix** (`PageStage` resize gesture): the box changes only once the pointer has moved 3 px, and by the drag
(`grab` = press − handle's own place). In Edit Text a click on a text's handle area edits the text at that point.

**Cause 2: a text typed in a box opened with the cursor at its end.** `caretAt` answered `text.length` when there is
no line layout, so the click that opened any moved, resized or restyled text put the cursor after the last
character: the next letter landed there ("Compte TitreQ", "Bravo lineQ"). **Fix** (`placeCaret`/`fieldOffsetAt`): the
visible text box is the layout there, so the browser's own hit test (`document.caretPositionFromPoint`) gives the
character under the click; past the end of a wrapped line the cursor goes before the space, not after it (after it a
typed letter starts the next line). Where the browser has no such hit test the cursor stays at the end as before.

**Cause 2b: the page scrolled under the pointer.** Pressing a selected object gave the page surface the keyboard
focus with a plain `focus()`. When the page is taller than the window (any zoom above the fit, such as the 169 % of
the report) the browser scrolls a focused element into view: 16 px, at the instant of the press, before the point was
read. The click was read 16 px lower (9.5 pt at 169 %): on the next line of a small text. Found by sweeping the
owner's third file (a stack of three short lines: the first click after Escape went to line two). **Fix:**
`focus({ preventScroll: true })` in `onObjectDown` and on Select All, as the other focus calls already did.

**Cause 3: the wrong face.** A font the file names without embedding (Verdana-Bold here) is drawn by pdf.js with a
device face registered under `systemFontInfo.loadedName`. The edited line had no face name and used the generic stack
at Verdana's widths: "AVI S D'OPERE", lighter. **Fix:** `pdf-face.ts` `systemFace`, used last in `text-runs.ts`.

**The page's own shapes** (`lib/pdf/page-shapes.ts`, `shape-objects.ts`). The yellow band is a native path: lines
filled inside a clip of its own size, in 1/20 pt units, followed by four hairline strokes. The engine reads every
painted path of the page content (fill/stroke colour, CTM, clips, even-odd, close), and writes a change into the
content itself: move, resize, recolour, add or remove a border, delete. Into a new stream; untouched operators are
compared before and after by a signature (operator, CTM, clip depth, colour), and the page is put back if anything
else moved. In the editor a shape is pressed in Select & Move *under* the page's text, taken up as a pair (cover +
box) like a page picture, and the page is redrawn from the changed content, so a moved band is still under its
text on screen as in the file. Shapes join a dragged box (when wholly inside it), Shift/Ctrl+click and Select All;
Alt+click reaches the shape under the one selected.

**Layers.** A click can land on a shape and on a picture of the page at once (a logo on a tinted panel). Both
records carry where the page content paints them (`PageShape.at`, `PageImage.at`: the byte offset of the paint
operator, for a picture inside a form the offset of the form draw): the one painted last is the one clicked, the
other is reached beside it or with Alt+click. The page's text is always pressed first: it is what Edit PDF is for.
Found by `editor-page-picture.spec.ts` on the first full run: the panel had started to take the picture's clicks.

**Deleting page text.** A text of the page deleted in Select & Move used to be covered in the colour it stood on and
kept in the file; with a band that moves, the patch stayed behind. Its cover now carries the removal target and the
export takes the glyphs out (`edit.ts`); a text that cannot be removed is still covered and reported.

**Not offered, honestly.** Shapes inside form XObjects, patterns, annotations or Type 3 glyphs; paths used as clips;
pattern and shading fills; a fill covering 85 % of the page (a background); more than 1,500 shapes on a page (the
largest are kept). A shape partly cut by a clip stays cut where it is; moved wholly out of a clip it was inside, it is
written before that clip. A picture of a band (a scan) is a picture, not a shape. A copy (Duplicate) of a box-shaped
shape is a new rectangle drawn on top of the page, like any added object; other outlines are not copied.

**Tests.** `page-shapes.test.ts` (15: every change compared with a page written natively, pdf.js and PDFium, zero
changed pixels and the same text), `shape-objects.test.ts`, `selection.test.ts`, `pdf-face.test.ts`;
`tests/e2e/editor-page-shapes.spec.ts` (7, saved file re-read and re-rendered), `editor-click-open.spec.ts` (4, each
fails on the code before the fix), `editor-workspace.spec.ts` (layout). The owner's three files were replayed by
script (every shape of every page moved, recoloured, removed; the totals band recoloured, resized, deleted, moved with
its texts; text positions compared before and after): they hold client data and are not in the repository.
