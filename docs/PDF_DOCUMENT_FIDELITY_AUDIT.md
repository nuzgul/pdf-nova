# PDF document fidelity audit (2026-11-03)

Owner P0: editing one word or number must change nothing else. Reported on his invoice: "DATE" became "DDATE",
"N°" lost its "°", spacing changed ("Tel : +216…", "E-mail :"), text and other elements moved slightly.

## Reproduction (owner's own invoice, locally only, not committed)

Downloads `numérisation30_edited (3).pdf` → `(4).pdf` (his 08:43 / 08:44 exports), and the same file edited again in
a local production build (Playwright, Chromium), rendered with pdf.js at 2× and compared pixel by pixel.

| Symptom                | What the file shows                                                                                                                                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Moved / resized text   | The header block ("N° Facture: 0198" + "DATE : 12 Mars 2026", one detected paragraph) was rewritten at **11.29 pt instead of 12** and both baselines moved (621.61 → 622.32, 600.11 → 602.09): the lift used overflow Auto, which shrinks a paragraph that measures wider than its box. |
| "°" left behind / lost | The "°" is a separate, smaller, raised glyph (8 pt, +5 pt): not part of the edited line's text, so the rewrite wrote "N Facture" and the original "°" stayed where it was.                                                                                                              |
| Spacing changed        | Every rewrite rebuilt each line from a plain string: gaps that were positions, not space glyphs, were dropped ("Tel : " → "Tel:"), and every glyph was re-spaced with font widths ("kamal .benarbia@gmail .com").                                                                       |
| "DDATE"                | The written text contained two "D" glyphs; detection reads that line as "DATE : 12 Mars 2026" (verified on (3)), so the extra "D" was in the edited text, not produced by detection or export. With the old rewrite any such slip also re-laid out the whole block.                     |

**Shared root cause:** a text edit replaced the **whole paragraph**: all its original glyphs were removed and the
text was laid out again from a string (wrap, fit, font widths). So editing one character moved, re-spaced, resized or
dropped everything else in that block.

## Fix: localized edits (src/lib/pdf/local-edit.ts)

- **Detection** (`scan-page.ts`, `text-runs.ts`): every glyph of a line is matched to its character
  (`alignGlyphs`): its position, its own font resource, code, size, horizontal scaling and advance. Lines that do not
  match one to one (ligatures, decomposed accents, fonts in forms, direct font dictionaries) are not edited locally.
- **Layout** (`localLayout`): the new text is cut into the original lines (`splitLines`, several fields of a block can
  change at once). Unchanged lines: untouched. A changed line: characters before the first change keep their glyph and
  place; new characters follow (reusing the paragraph's own glyph and pair spacing when it has them, so fonts with
  several glyphs per letter stay consistent); the rest of the line keeps its glyphs and spacing, moved by the
  difference in width. A line may grow right up to the next text on its rows or the page margin; beyond that, a
  restyle, a move or a line break, the paragraph layout is used (now never shrinking: overflow **Wrap** by default).
- **Export** (`edit.ts`): only the changed lines' original glyphs are removed (`remove-text.ts`, exact `cut` bounds,
  re-checked against every other glyph), then each changed line is written once, in reading order (`writeLine`):
  kept characters as their **original codes in their original font, size and scaling** at their original positions
  (pixel-identical), new characters in the text's font. One text object per line, so search and copy read it as
  one line. A paragraph opened and left unchanged writes nothing.
- **Preview** (`ObjectShape`, `PageStage`): draws only what changed, at the same positions; the cover hides only the
  changed span, so the page's own pixels show everywhere else (the raised "°" included). While typing, the whole
  paragraph is covered by the text box as before.
- **After-save check** (`verify-export.ts`): checks the written lines; unchanged text is OK.

## Invariants and how they are checked

| Invariant            | Check                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| No-op fidelity       | exact-export "F": unchanged text → page renders identically (0 changed pixels).                                                        |
| Unrelated objects    | exact-export "A", "C+D", e2e `editor-fidelity.spec.ts`: 0 changed pixels outside the edited digit (DATE line, "°", Tel line, logo).    |
| Position / structure | exact-export "A", "A2": the content-stream glyphs before/after differ only by the replaced digits, same codes and positions.           |
| Repeatability        | exact-export "B": three successive edits and saves of the DATE line; no duplicate or left-behind glyph, other lines' glyphs unchanged. |
| Longer text          | exact-export "K": "0198" → "0198-2026-A" grows right on its line at 12 pt, nothing else changes.                                       |
| Typography           | existing fidelity suite (Facture, split-first-letter, tracking) + `local-edit.test.ts` (glyph reuse, pair spacing, line cut).          |
| Text order           | e2e editor.spec (amount edit reads as one item), lifecycle "I" (reload).                                                               |

Owner's invoice after the fix (kamar→kamal, 0198→0199, 12→13 in one session): changed pixels only on the e-mail line
from the edited letter on, the "8"→"9" digit, and the date's digit plus "Mars 2026" (shifted by the width difference
of "2"/"3" in that font); the Tel line, "°", every other line and the logo: identical.

Independent renderer: tests render with pdf.js (the editor's renderer) and verify structure with pdf-lib's content
stream scan (independent of rendering). PDFium/MuPDF were not added (new dependency needs approval).

## Mixed weights on one line (owner's CV, 2026-11-03)

Report: on "Location: Tunisia" (bold label, regular value) editing turned the line into "LLocation: Tunisia", all bold
(same for "Availability:"). Causes: Calibri writes "ti" as one ligature glyph, so the line could not be matched glyph
by glyph and fell back to the paragraph layout in the label's font (bold, duplicated first letter over the cover); the
narrow space between the two fonts was dropped; new characters always took the text's first font; the typing box and
preview drew the whole line in that font. Fix:

- `local-edit.ts`: ligatures matched (one glyph, several characters; a change inside one rewrites it whole); a space
  glyph or a gap kept as it was; new characters take the font of the text they land in (its own glyph and pair
  distances when the paragraph has them, else the font's code; a character the subset lacks is written in a standard
  face of that weight and slant).
- `text-runs.ts`/`paragraphs.ts`: whitespace items kept as blanks, so the space between label and value stays.
- `edit.ts` writeLine: the changed line is one text object placed once; each run switches font and continues with a
  TJ move; ligatures written once.
- Preview (`ObjectShape` LocalLine, `fonts.ts` localCharCss): every rewritten character drawn in its source font and
  weight. While typing, the page keeps its own glyphs (cover cut to the changed spans) under a text box with
  invisible text, so what is typed shows in its real fonts; a paragraph that re-wraps is still typed over its cover.

Checks: fixture `cv-mixed-weight` (bold Calibri subset + regular Calibri, "ti" ligature); exact-export tests for a
replaced value, a longer value, value letters the subset lacks, and an edited label: label items bold, value items
regular, text reads as the original, value starts at its original x, second line untouched. E2E
`editor-fidelity.spec.ts`: the typed value is drawn at weight 400 while typing and after, the saved PDF keeps
Bold/regular fonts, and 0 changed pixels outside the value's span.

### Follow-up: each character's own size and face (same day)

Owner retest on his document (label Calibri Bold 12 pt, value Calibri 11.04 pt): "Locatioon: Tunisia" showed
"Tunisia" in Helvetica at 12 pt, and an "A" added to "Availability" looked smaller. Reproduced locally on the page
from his downloaded copy (not committed): the saved PDF was right, the preview was not — every rewritten character
was drawn at the text object's size, and a source font outside the paragraph's main style had no preview face; a
letter missing from the bold subset ("B") was written at the value's 11.04 pt. Now each source font carries its
own preview face, kept and reused glyphs are drawn at their own font's size and weight, and a new character takes
the size (and scaling) of the text it lands in, in the export too. Fixture `cv-mixed-weight` now has the owner's
sizes; tests cover his edits ("Locatioon", "AAvailabBility": label bold 12 pt, value regular 11.04 pt) and the
e2e checks the preview's face, weight and size per character.

### Follow-up: letters a subset lacks, in the font's look-alike (2026-11-04)

Owner approved: the "B" added to "Availability" was Helvetica-Bold. Each source font now carries its PDF name; when a
paragraph is read, the editor resolves and loads the library look-alike of every font in another style than the
paragraph's (`lift.ts` sourceChoices, the same resolver as for whole texts: Calibri Bold → Carlito Bold) and attaches
it to that font (`TextSource.fonts[].standIn`). A letter that font's subset lacks is measured, previewed and written
in it (`local-edit.ts` Face.standIn, `edit.ts`, `fonts.ts`); its bytes are copied for the export worker like the
text's own face. Checks: CV fixture cases assert no Helvetica/Arial item; owner page locally: the "B" is
Carlito-Bold 12 pt in the saved PDF and in the preview.

## Hard cases: outlines, colours per word, rises, letter spacing, slant, forms (2026-11-06)

Owner: "improve more the edit pdf tool, i want it perfect, will preserve the original style no matter what". A probe
edited 17 hard cases the editor's way and compared each export with a PDF that draws the edited text natively in
the original style (2× render). Found and fixed:

| Case                                                       | Before                                      | Now                                                                                                                                                                                                                    |
| ---------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Outlined text (Tr 1), fill + stroke (Tr 2, also fake bold) | written filled, outline lost (3,941 px off) | render mode, stroke colour (its own colour space) and line width kept (`TextOutline`), preview stroked too                                                                                                             |
| Two colours on one line ("Total" blue, "due" red)          | the whole line took one colour              | each source font entry carries its paint (`TextSource.fonts[].paint`); new letters take the paint of the text they land in                                                                                             |
| Superscript / subscript inside a line (Ts)                 | lowered onto the baseline                   | rise kept per glyph (`fonts[].rise`, Ts in the export, tspan y in the preview)                                                                                                                                         |
| Superscript above the line tolerance ("mc²")               | text after it slid onto it                  | the gap after the changed letters is measured from their last glyph's end (`glyphEnd`); preview cuts follow the glyphs, so the "²" stays visible                                                                       |
| Letter-spaced text (Tc)                                    | pdf.js reads "S p a c e d": wrong text      | spaces with no glyph and no gap are dropped (`trueSpaces`)                                                                                                                                                             |
| Slanted text (synthetic italic, sheared Tm)                | not editable at all                         | detected (slant ≤ 0.5), size measured across the baseline, written with the same slant, preview slanted, slanted cuts                                                                                                  |
| Text in a form XObject drawn once                          | covered, original kept underneath           | removed from a NEW copy of the form that only this page's (copied) resources point to; the old form is deleted when nothing else draws it. A form drawn twice under one name or nested is still covered (honest label) |
| Mixed Tz, Type3 font, CTM-scaled text, Tc+Tw               | already right                               | covered by the new test                                                                                                                                                                                                |

The app's after-save check had false alarms on the owner's invoice and CV (pdf.js names a Type0 font
"…-Identity-H" in one document and not the other; a locally edited line starting in another font/size was compared
with the paragraph's): it now compares each changed line with its first glyph's own font and size, and measures
slanted text across its baseline. Tests: `src/features/editor/style-fidelity.test.ts` (17 cases, 0 changed pixels
except 1 rotated case ≤ 40 anti-aliasing px), `tests/e2e/editor-styles.spec.ts` (browser: typing view paint and
saved PDF = reference, 0 px), remove-export (form drawn once removed, drawn twice covered, shared with page 2 kept
there). Owner PDFs locally: every paragraph on page 1 of the CV and invoice swapped two letters: 0 px changed
outside the edit, after-save check clean (a garbled scan-stamp line: 3 px, 2 px before).

## Remaining limitations

Update 2026-11-10 (docs/EDIT_PDF_PRECISION.md): local edits now change the glyphs **in place** in the page content
(clip, drawing order, opacity, colour spaces and tags kept), rotated lines are edited locally too, and the next word
gap absorbs a change of width. The points below about a line "written again" now apply only to lines with a letter
the font's subset lacks.

- A paragraph re-laid out as a whole (a line break added or removed, text grown past the next text on its row, or
  its style changed in the Inspector) is written in its main style: other colours, weights and sizes inside it take
  the main one (flagged as mixed style at lift). Edits inside the original lines keep every glyph's own style.
- (Fixed 2026-11-10: rotated lines get local, in-place edits.)
- Text in nested forms, or in a form the page draws twice under the same name, is covered, not removed.
- Lines that cannot be matched glyph by glyph (direct font dictionaries, decomposed accents) use the paragraph layout
  (no shrink, but the paragraph is re-laid out).
- Per-glyph opacity (ca) inside a line is not kept: a changed line takes the paragraph's.
- Outlines and fills in pattern/shading colour spaces are not reproduced (no device colour to write).
- A letter the subset of a font lacks (a "B" typed in a bold label whose subset never used "B") is written in the
  library look-alike of that font and weight (Carlito Bold for Calibri Bold, see below), else a standard face of that
  weight; a look-alike's own letters are close to, not identical with, the original font's.
- While typing, the caret follows the text box's own font metrics: on a mixed-weight line it can sit a fraction of
  a character off the drawn glyphs.
- New characters that the paragraph never uses are drawn with the text font's default glyph and widths.
- Scanned (raster) text editing is not part of this work.
- Not run: Firefox/Safari, PDFium/MuPDF renderers.

## Deployment

See docs/HANDOFF.md top entry.
