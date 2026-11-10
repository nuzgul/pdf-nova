# Edit PDF precision: change one letter, nothing else (2026-11-10)

Owner master prompt "Perfect the Edit PDF engine: pixel-precise text editing without changing original formatting".
Goal: open a PDF, change one character, save, and nothing but that character changes visually. Earlier rounds
(docs/PDF_DOCUMENT_FIDELITY_AUDIT.md) had already made edits local to the changed line; this round measured what
was still wrong on a new corpus and changed the engine so an edit modifies the original glyphs **where they are**.

## How Edit Text works (audit)

1. **Read** — pdf.js renders and extracts text (`text-runs.ts`); our own content interpreter (`content-stream.ts`,
   `pdf-fonts.ts`, worker `scan-page.ts`) reads every show: font resource, code bytes, glyph positions, Tc/Tw/Tz/Ts,
   render mode, colour, CTM.
2. **Lines** — `paragraphs.ts` groups pdf.js items into paragraphs and lines; `alignGlyphs` matches every character of
   a line to its original glyph (code, font, size, advance), ligatures included (`TextSource`).
3. **Edit** — typing changes the text object; `local-edit.ts localLayout` decides, character by character, what is
   kept, what is new and where each glyph goes. The preview (`ObjectShape`, `PageStage`) and the export share it.
4. **Save** — `edit.ts exportEdits` (worker), `remove-text.ts`, pdf-lib save (metadata not touched).

## Root causes found (corpus run against the previous engine: 45 / 61 passed)

| Symptom (corpus cases)                                                                                                         | Root cause                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| A letter of another width moved the whole rest of the line (A2, A4, A8, D2, D4, F2, G2: 160–1,800 px outside the word at 2×)   | The layout moved everything after the change by the width difference.                                                   |
| Digits after an edit drifted though widths were equal (B5)                                                                     | A new letter's advance used the paragraph's _estimated_ tracking (inflated by positioned gaps), not the show's real Tc. |
| A clipped table cell spilled over its border (I3: 1,273 px)                                                                    | A changed line was removed and **written again at the end of the page**, outside its clipping path.                     |
| An edited line was drawn over a watermark / an image that covered it (Z1, Z5)                                                  | Same: drawing order lost.                                                                                               |
| Tagged PDF: the edited line left its marked content (Z3)                                                                       | Same: the rewritten line was outside its `BDC … EMC` (structure tree / accessibility).                                  |
| Rotated text and `/Rotate` pages: anti-aliasing changes along the whole line (H2, H4); a re-edit drifted by 2–7 px (C2)        | Rewritten lines are drawn through another matrix; rotated paragraphs were never edited locally.                         |
| Also lost by the rewrite (listed as limits before): per-glyph opacity, blend modes, pattern/ICC/Separation colours, soft masks | The rewrite only carries a device colour and one opacity.                                                               |

## What changed

- **In-place substitution** (`remove-text.ts substituteText`, `edit.ts substitutions`): a local edit now rewrites only
  the shows that hold the changed glyphs, in the page's own content stream (a NEW stream; shared streams untouched;
  a form drawn once gets a new copy). A replaced glyph's code is swapped for the new code **in the same show** (same
  font resource, size, Tc/Tw/Tz/Ts, render mode, colour, clip, graphics state, marked content); glyphs that move get a
  TJ number; every show still ends where it ended, so nothing after it moves. The page is interpreted again and every
  glyph must be exactly as planned (code and position, ±0.01 pt), else the page is restored and the old path is used.
  New letters must be glyphs of the font of the text they land in; a letter the subset lacks (look-alike face) still
  writes the line again (previous path, unchanged).
- **Width policy** (`local-edit.ts`): the rest of the edited word moves by the width difference; the next word gap
  absorbs it while the gap stays between 0.5× and 2× its width, so the rest of the line keeps its place. Beyond that
  (e.g. "i" → "m" before a narrow space) the rest of the line moves, as native typesetting would. Equal widths
  (digits, most accents) move nothing.
- **Real spacing**: each source font records the show's own Tc and Tw (`TextSource.fonts[].tc/tw`); new letters use
  them. A new letter's pair distance no longer double-counts kerning with the next kept letter.
- **Rotated text** (any angle, and `/Rotate` pages): glyphs are matched in the paragraph's upright frame
  (`text-runs.ts`, `turn`, `coverShift`), so rotated lines get local, in-place edits too.
- **Preview = export**: the preview covers and redraws only the glyphs that change or move (`cutBoxes`, `LocalLines`
  up to `to`); the page's own pixels show everywhere else.
- **Signed PDFs**: `isSignedPdf` (`client.ts`, a signature dictionary's `/ByteRange`) → a notice when the file opens
  and a line in the Export panel: saving invalidates the signature (6 languages).
- **Scanned pages**: a page with no text (an image, or only an invisible OCR layer) now says "This page has no
  editable text…" with Edit Text instead of doing nothing. OCR text is never offered as original text.
- **After-save check** (`verify-export.ts`): accepts an edited line interleaved with a superscript of another
  baseline (in place keeps it where it was); rotated local lines are checked on the page.

## Regression corpus (`tests/fixtures/precision/corpus.ts`, `src/features/editor/precision-corpus.test.ts`)

61 PDFs built in code: A single letters (Helvetica, Times, TrueType, Type0 subsets, CFF, Courier), B numbers (amounts,
invoice numbers, table cells, dates, positioned gaps), C bold (incl. bold label + regular value), D colours (RGB,
CMYK, grey, Separation spot colour, two colours on a line), E 5 / 7.5 / 36 pt, F typography (TJ kerning, ligatures,
custom `/Differences` encoding, °±€, Tc/Tw, Tz, outlined text), G French/Spanish/German/Italian accents, H slanted,
`/Rotate 90`, 90° and 30° text, I tables (borders, header fill, multiply highlight, clipped cell), J one letter on page
15 of 30 with outline, link, form field and metadata, K scanned pages (image only; invisible OCR layer), Z drawing
order and state (watermark over text, 50 % opacity, tagged PDF, form XObject, image over text, middle line of a
paragraph, swapped letters), S letters a subset lacks.

Each case: detect → lift → edit → export (the editor's own code), reopen, render with pdf.js at 2× and 4×, and
compare with (1) the original outside the region where a native reference differs from it, (2) a REFERENCE PDF that
draws the edited line natively under the width policy (worked out from the fonts' own metrics, not the editor's
code), (3) every other page, (4) text, font/size/colour, page sizes, annotations, outline, form field value, metadata,
marked content, (5) the app's after-save check, and (L) reopen the export, edit back, save: must render exactly as
the original. Pixel comparison is strict (any channel difference counts, no tolerance).

Run: `npx vitest run src/features/editor/precision-corpus.test.ts` → `tests/fixtures/precision/out/report.md`, `.json`
and one side-by-side PNG per case (original | export | diff in red).

**Result (2026-11-10):** previous engine 45 / 61 (`docs/edit-pdf-precision/report-before.md`), now **61 / 61**
(`report-after.md`): 0 changed pixels outside the edit and 0 against the reference at 2× and 4× in every edited case,
other pages 0, round trip 0, after-save check clean, tags kept. 59 / 59 edits are in place; the 2 look-alike cases
(S1, S2) write their line again (still 0 px outside; their 0 px against the reference is because the fixture fonts
are the same OFL faces as the look-alikes — with a real proprietary font the new letter will look close, not equal).

Before / after (original | export | diff), in `docs/edit-pdf-precision/`:

| Case                                   | Before                                                         | After                                                         |
| -------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| A2 wider letter: rest of line moved    | ![](edit-pdf-precision/A2-helvetica-wider-absorbed-before.png) | ![](edit-pdf-precision/A2-helvetica-wider-absorbed-after.png) |
| B5 positioned gaps: digits drifted     | ![](edit-pdf-precision/B5-phone-positioned-gaps-before.png)    | ![](edit-pdf-precision/B5-phone-positioned-gaps-after.png)    |
| I3 clipped cell: text spilled out      | ![](edit-pdf-precision/I3-cell-clipped-before.png)             | ![](edit-pdf-precision/I3-cell-clipped-after.png)             |
| Z1 watermark: line drawn over it       | ![](edit-pdf-precision/Z1-watermark-over-text-before.png)      | ![](edit-pdf-precision/Z1-watermark-over-text-after.png)      |
| Z5 image over text: line drawn over it | ![](edit-pdf-precision/Z5-image-over-text-before.png)          | ![](edit-pdf-precision/Z5-image-over-text-after.png)          |

Other checks run: full unit suite (1,539 passed), editor + document-session + redact e2e on a production build
(desktop Chromium: 59 passed, after updating `editor-styles.spec.ts` to the narrower redraw), new
`editor-notices.spec.ts` (signed PDF, scanned page: 2 passed).

## Supported / not supported

| Case                                                                                            | Result                                                                                      |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Letters/digits replaced, added or removed inside a line, in a font that has the new glyph       | In place: only the changed glyphs (and the rest of their word if the width differs) change. |
| Any upright or rotated angle, slanted, `/Rotate` pages, Tc/Tw/Tz/Ts, outlines, any colour space | In place.                                                                                   |
| Text in a form XObject drawn once                                                               | In place in a new copy of the form.                                                         |
| A letter the embedded subset lacks                                                              | Line written again; that letter in the font's look-alike face (Inspector says which).       |
| Line breaks added/removed, text grown past the next text on its row, restyled in the Inspector  | Paragraph laid out again (unchanged behaviour).                                             |
| Right-to-left text (Arabic), decomposed accents, direct font dictionaries                       | Paragraph laid out again; Arabic is shaped by the paragraph layout.                         |
| Text in nested forms or a form drawn twice; clipping text (Tr 4–7)                              | Covered, original kept underneath (labelled).                                               |
| Scanned pages / OCR layers                                                                      | Not offered as text; the page says so.                                                      |
| Digitally signed PDF                                                                            | Editable; warned that saving invalidates the signature.                                     |

## Remaining limits

- A wider letter before a narrow gap (e.g. "i" → "m" then a space) moves the rest of its line, like native text.
  A right-aligned value that grows (e.g. 950 → 1,050) grows to the right.
- Letters a subset lacks are close to, not identical with, the original font (look-alike face).
- The whole file is saved again by pdf-lib (not an incremental update): unchanged objects are kept, but byte offsets
  change, so any digital signature stops verifying (the editor warns).
- Arabic edits are re-laid out as a paragraph (shaping), not glyph by glyph.
- Renderers checked: pdf.js (the editor's) and our interpreter; PDFium/MuPDF and Firefox/Safari not run.
- The corpus fonts are OFL stand-ins for Arial/Calibri/Myriad (licensing); real proprietary subsets behave the same
  structurally but were not part of this run.

## Engine choice

Kept pdf.js (render, text) + our content interpreter + pdf-lib (save). The precision problem was in how changes were
written, not in the libraries: pdf-lib never needs to "draw" text for an in-place edit, only to store the rewritten
stream. PDFium/MuPDF were not needed for this (MuPDF's AGPL licence would also need a commercial licence).
