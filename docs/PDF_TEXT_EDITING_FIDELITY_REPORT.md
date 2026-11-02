# PDF text editing — font fidelity report (2026-11-02)

Owner report: on https://pdf-nova.com/edit-pdf, the bold sans heading "Facture" became "2Y F Facture" in a
Times-like **serif** bold as soon as new characters were typed. P0.

## Pipeline (unchanged architecture)

| Step | Library / module |
| --- | --- |
| Render | pdf.js (`src/lib/pdf/render.ts`) |
| Text detection | pdf.js text items + a worker scan of the content stream (`scan-page.ts`, `pdf-fonts.ts`): BaseFont, FontDescriptor, FontFile/2/3, subsets, encodings, ToUnicode, widths, Tc/Tw/Tz/Tr, colour space, CTM |
| Style snapshot | `TextRun` → `TextObject` (`text-runs.ts`, `lift.ts`): font ref, glyph table, size, weight, slant, fill (original space), opacity, Tc/Tw/Tz, rotation, baseline, ascent/descent, removal target |
| Font resolution | `font-resolver.ts`: EXACT (the PDF's own font resource) → MATCHED (same font from another file, metric-compatible OFL family) → FALLBACK (closest, disclosed) |
| Export | pdf-lib (`edit.ts`): writes with the original font resource's own codes, or an embedded OFL/uploaded face, or a standard font; original glyphs removed from the content stream where safe (`remove-text.ts`) |
| Check after export | pdf.js re-read of the saved file (`verify-export.ts`) |

pdf-lib + pdf.js are adequate: the defect was in font classification and in all-or-nothing font switching, not in
the libraries.

## Root cause

1. **Serif flag trusted over the font's name.** `standardFamily()` turned any font whose FontDescriptor has the
   Serif flag (bit 2) into `Times` unless the name contained "sans". Generators often set that flag on sans fonts.
   For a font named `…+Helvetica-Bold` the resolver then chose the *standard font of the same name* but labelled and
   exported it with the run's family — **Times-Bold**. Unknown sans families (Gilroy, Proxima Nova, Arial Narrow…)
   and opaque names (`F7`) fell back to Noto Serif. Reproduced: the new fixture fails on the old code with
   `expected 'Times' to be 'Helvetica'`, and the old export renders exactly the owner's screenshot
   (`docs/fidelity/facture-before-fix.png`).
2. **All-or-nothing font switch.** A subset font holds only the glyphs the document used. Typing one character it
   lacks ("2", "Y") moved the *whole* text to a stand-in face, so even the unchanged "Facture" changed shape.
3. **Preview without a generic fallback.** A library face still loading rendered in the browser's default serif.

## Fix

- `standardFamily()` (font-resolver.ts): evidence order is now name → the embedded font program's own class → Serif
  flag / pdf.js generic. Explicit serif and sans name lists (Roboto Serif stays serif, Avenir Roman stays sans).
- `sfntStyle()` (pdf-fonts.ts) also reads OS/2 panose (bSerifStyle) and sFamilyClass; descriptors carry
  `programSerif` when the program is TrueType/OpenType and the name is opaque or the Serif flag is set.
- **Mixed text** (`mixesPdfFont`, `ownGlyphPieces` in editor-model.ts): while a replaced text keeps its original
  formatting (the default; picking a font or toggling bold/italic is a deliberate override), characters the PDF's own
  font has are written with **its original glyphs and codes**; only the missing ones use the matched/closest face.
  Measuring (fonts.ts), preview (`<tspan>` per piece, ObjectShape.tsx), export (`mixedWriter`, Tf switch inside one
  BT in edit.ts) and the post-export check (verify-export.ts) split the text identically. Right-to-left and combining
  text keep the single stand-in face (they need shaping the original codes cannot express).
- Inspector says it plainly: "Original glyphs kept; characters the original font lacks (2 Y) use Arimo Bold." (6
  languages).
- Preview CSS ends with the category's system fonts (`…, Helvetica, Arial, "Liberation Sans", sans-serif`).

## Font resolution strategy (as now implemented)

1. EXACT — the original font resource when it has every character (subset prefix stripped for naming only).
2. Mixed — original glyphs for what it has + 3/4 for the rest.
3. MATCHED — same family from another file: standard 14 of that name, an uploaded font of that family, or a
   metric-compatible OFL family (Arial/Helvetica → Arimo, Times → Tinos, Calibri → Carlito, Cambria → Caladea,
   Georgia → Gelasio…).
4. FALLBACK — a similar OFL family, else the category (now correctly sans/serif/mono), disclosed in the Inspector.
   Users can still pick any library font or upload a TTF/OTF (existing Font Library) and pick the document's own
   font again to restore it.

No font is redistributed beyond the document's own embedded fonts and the SIL OFL library.

## Tests

- New fixture `facture-serif-flag` (tests/fixtures/edit-text): bold sans subsets containing only "Facture",
  Serif flag set, named `Helvetica-Bold`, `Gilroy-Bold`, and opaque `F7`.
- `exact-export.test.ts` › "the owner's Facture bug": detect → lift → type "2Y F Facture" → export → reopen with pdf.js:
  never a serif face, bold, same size and baseline, "F"/"Facture" written in the original font; "Facture 2Y" export
  leaves the original "Facture" pixels unchanged (< 1 % changed at 2×) and nothing outside the edit changes.
- `font-resolver.test.ts` › standardFamily evidence order; `pdf-fonts.test.ts` › OS/2 serif class.
- e2e `editor-facture.spec.ts` (production build, real browser): the preview keeps pdf.js's face for "Facture", a
  sans stand-in for " 2Y", the Inspector note, and the "Facture" area stays visually identical (block correlation > 0.9).
- Results: unit 1242 passed / 8 skipped; all 34 editor e2e specs passed (desktop); typecheck, lint, i18n:check, knip.

## Before / after

`docs/fidelity/facture-original.png`, `facture-before-fix.png` (old code: Times-Bold), `facture-after-fix.png`
(rendered by pdf.js from the exported PDF).

## Known limitations (honest)

- **Scanned / image text is not editable as text.** Invisible OCR text (Tr 3) is skipped; there is no raster
  "erase pixels + rebuild background + matched glyphs" workflow yet. Text in images must still be covered (whiteout)
  and retyped. This is a separate feature, not part of this fix.
- Characters missing from a subset are drawn in the closest available face; their shapes come from a different
  design unless a metric-compatible family exists. Subset programs do not contain the missing glyphs, so they cannot
  be recovered from the file.
- A CFF (FontFile3) font with an opaque name and a wrong Serif flag has no OS/2 table to correct it: still serif.
- Mixed rendering is left-to-right only; RTL/combining text uses one stand-in face.
- The fix is verified on generated fixtures reproducing the screenshot; the owner's own PDF was not available.

## Follow-up 2026-11-02 evening: "Maintenan?e" on clicking a text (P0)

Owner report (invoice, "Maintenance Site Web"): just clicking the text to edit it showed a broken glyph in place of
"c"; the "M" was not part of the edited text.

Root causes (reproduced on the owner's own file, locally only):
1. **The preview drew Unicode text with pdf.js's face.** pdf.js puts every glyph of an embedded font at a
   private-use code (`toFontChar`, 0xE000 + code) and draws the page with those codes. The Unicode entries its face
   also carries are not reliable: in the owner's CFF CID font "c" pointed at another glyph (off by one); in fixtures,
   Calibri Light (Identity-H) "t", several Type1 and TrueType entries are wrong too. The typing box and the SVG preview
   used that face with Unicode text. Before `e43aed0` this text fell back to a stand-in (its font lacks "M"), so
   the bug only showed after mixed text started using the original font.
2. **Line grouping sorted by exact baseline first.** "M" (another font, Tz 94 %) and "aintenance Site Web" are on the
   same baseline but differ by float noise, so "M" was sorted after the line and became its own paragraph.

Fix:
- `features/editor/pdf-face.ts`: builds a browser face from pdf.js's own font program (`fontExtraProperties: true`
  in `openPdf` keeps `data` + `toFontChar`) with a new cmap ((3,1) format 4 + (3,10) format 12) mapping each
  character of the font's glyph table to the glyph pdf.js draws for its code. Registered once per pdf.js font as
  `nova-<loadedName>`; `PdfFontRef.face` replaces `pdfjsFont`. Preview, mixed `<tspan>`s and the typing box use it;
  no face (Type3, unreadable program) → the stand-in face, never pdf.js's raw face.
- `paragraphs.ts`: pieces are clustered into rows by baseline (line tolerance 0.3 × size), then ordered by x.
Tests: `pdf-face.test.ts` (every glyph of custom-subset maps to pdf.js's drawn glyph; asserts pdf.js's own "t" is
wrong), `paragraphs.test.ts` (float-noise baseline), e2e `editor-facture.spec.ts` › "opening a text for editing keeps
its own glyphs…" (face loaded by Chrome, typing box + preview use it, pixels unchanged). Owner's invoice checked
locally in a production build: typing box, preview and exported PDF all show "Maintenance Site Web" in the original
font (not committed: it is the owner's document).

## Follow-up 2: the first letter's own font and the original spacing (2026-11-02, owner: "Yes, do it")

After the fix above, the invoice's "M" (alone in another Arial-Bold subset) was drawn in the Arimo Bold stand-in, and
edited text came out ~8 % longer than the original line.

- **Other fonts of the line** (`paragraphs.ts` → `TextObject.otherFonts`): pieces of a line in the main style
  (family, weight, bold, italic) but another font resource are kept. Characters go to the first of the PDF's own
  fonts that has them (`ownFonts`, `ownGlyphPieces` now returns a font index), the stand-in only for what none has.
  A text the own fonts cover together is EXACT. Preview (`<tspan>` per font face), measuring, export (Tf switch
  per piece, `mixedWriter(owns, standIn?)`) and the after-save check (`expectedFonts`) split alike. A bold word in
  another font is not used for a regular text.
- **Tw in two-byte fonts**: Tw only moves single-byte code 32, so it is 0 for Identity-H fonts (it added ~2 pt).
- **Tracking** (`trackingOf`, text-runs.ts): the extra advance per character a piece was laid out with beyond its
  own glyph widths, Tc, Tw and Tz (kerning, or words placed one by one as in converted scans). Kept as letter
  spacing on lift, so the edited line keeps the original's length. Ignored below a quarter of the size in all and
  above a tenth of the size per character (a gap, not tracking).
Owner's invoice (locally): words of the re-written line end at 145.3 / 168.7 / 196.0 pt vs 145.0 / 169.3 / 196.0
in the original; "Maintenance Site Mobile" keeps that spacing; every "M" is written with the original *Arial-Bold.
Tests: fixture `split-first-letter`; exact-export (each "M" in its own subset, unchanged text pixel-identical),
paragraphs (other fonts, not a bold word), coversText, trackingOf; e2e editor-facture (3 tests); editor e2e 36/36.
Known limit: the other font's own Tz (the invoice's "M" is at 94.5 %) is not kept; the piece uses the text's Tz.

## Deployment

See docs/HANDOFF.md top entry for the deploy tag and live checks.
