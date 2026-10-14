RELEASE 2 STATUS (2026-10-14, branch claude/edit-text-release-2; details and tests in docs/TOOL_STATUS.md):
- S26 DONE: originals are removed from the page content on save (src/lib/pdf/remove-text.ts); form XObject /
  clip / unreadable-font text falls back to the cover, labelled "Covered, original kept underneath". The
  verdict below describes release 1 and is kept as history.
- S21 DONE (overflow Auto/Fit/Expand/Wrap, pure fitText), S23 DONE (bidi visual runs, ccmp off for Arabic),
  S22 DONE (any angle), S14 VERIFIED (preview in pdf.js's face of the embedded font). S12/S13 were release 1.
- Open: vocalised Arabic mark offsets, justify/word spacing in RTL lines, saved-PDF check of RTL lines,
  mirrored/skewed text, preview of private-use-only glyphs.

VERDICT (release 1): B: the editor only overlays new text; it never edits the original. Nothing parses, rewrites or deletes the original Tj/TJ operators or fonts. Evidence:
- Export wraps the original /Contents untouched in q..Q (src/lib/pdf/edit.ts:73-85).
- It then appends an opaque rectangle (edit.ts:321-323) and new text drawn with pdf-lib drawText (edit.ts:112-147, 234-235). doc.save then rewrites the whole file (edit.ts:387).
- Lifting a paragraph creates two unlinked objects: a WhiteoutObject cover and a TextObject (src/features/editor/EditorWorkspace.tsx:493-503). The model comment says "Visual cover only - the content underneath stays in the file" (src/lib/pdf/editor-model.ts:91).
- The UI notice (EditorWorkspace.tsx:535-536) and an e2e assertion (tests/e2e/editor-practical.spec.ts:247-248) confirm the original text stays extractable.
- The original embedded font is never reused. The replacement is either a standard-14 font, which is referenced by name and not embedded (edit.ts:164-171), or a bundled or uploaded WOFF/TTF that is subset-embedded (edit.ts:170-189).
- AGENTS.md makes overlay a project rule: "Existing-text replacement is a visual overlay, not content-stream editing".
- Some UI copy is out of date. The FAQ at src/features/tools/registry/edit.ts:47 says "a line", "covered with white" and "a matching standard font". The code actually edits paragraphs, uses a sampled background colour and may use library fonts.

Recommended target: mixed.
- Keep the overlay model, so surrounding content is never moved and the AGENTS.md rule holds.
- Make the replacement font exact by reusing the PDF's own font resource (/F1) whenever the embedded subset has every glyph the new text needs. That gives an EXACT status without editing the content stream.
- Removing the original glyphs from the content stream would be the real "A" part. It is optional (step S26), contradicts AGENTS.md and needs the owner's explicit sign-off.

ARCH: How Edit Text works today, end to end (repo C:\Users\NazGouL\dev\pdf-nova, HEAD 233e0a7):

(1) OPEN AND RENDER
- openPdf calls pdf.js 6.3.289 getDocument in its own 'pdfjs' worker, with a WeakMap cache per Blob (src/lib/pdf/render.ts:17-26, 50-71).
- No fontExtraProperties is passed, so pdf.js clears font bytes after binding them (node_modules/pdfjs-dist/legacy/build/pdf.mjs:23251-23253).
- The page canvas is drawn in PageStage.tsx:248-275.

(2) DETECT, on the main thread, current page only
- An effect calls pageTextRuns only when the tool is 'edit-text' or 'select' (EditorWorkspace.tsx:279-287). The result goes into a single-page cache slot, runs (EditorWorkspace.tsx:231). There is no .catch.
- text-runs.ts:35-126:
  - Calls getTextContent (:40) and then a second, full getOperatorList (:42). The operator list uses its own OPLIST cache key, so the page content is evaluated about 3 times.
  - The operator loop (:47-59) tracks only save, restore, setFont (the pdf.js loadedName 'g_d0_fN', not the /F1 resource), setCharSpacing (raw Tc, unscaled), setFillRGBColor (an sRGB hex that pdf.js already converted from g, k, sc or scn) and showText.
  - Items are kept only if horizontal (:66-67). Size is |d| (:68).
  - sourceFont is commonObjs.name with the subset prefix kept (:70-71).
  - Colour comes from a whitespace-stripped substring match (:73-86). It falls back to #000000 (:97). This fails for RTL text and merged Tj operators.
  - The family is mapped to Helvetica, Times or Courier by regex (:23-28). Bold and italic come from a name regex (:104-105).
  - The warning text (:99-103) skips the subset-prefix strip (:87).
- paragraphs.ts:
  - Lines are built at :75-130; the main style is the segment with the most characters (:104).
  - Blocks are formed at :148-189.
  - The box is a heuristic: y = baseline - 0.92*size (:204) and h = pitch + 1.18*size (:211).
  - lineHeight = pitch/size, multi-line paragraphs only (:215).
  - Alignment can only be left, center or right (:141-146).

(3) HIT AND LIFT
- One SVG rect is drawn per paragraph (PageStage.tsx:430-475). Runs that are already covered are hidden (:237-242).
- The cover colour is the most common colour in a pixel ring around the box on the rendered canvas (backgroundAround, PageStage.tsx:168-201).
- onPickRun / onLiftRun (EditorWorkspace.tsx:539-559) call libraryMatch (:507-517). It matches only names that start with a library family, plus calibri→Carlito and cambria→Caladea. Arial does not map to Arimo.
- Library 

GAPS:
 1 [done] Record the decision (overlay plus exact font reuse; content-stream removal optional, S26) in docs/TOOL_STATUS.md and docs/HANDOFF.md. Fix the FAQ at src/features/tools/registry/edit.ts:46-47. Fix the 'built-in PDF fonts' messages 
 2 [partial] S3: new src/lib/pdf/font-names.ts parseFontName(). 'ABCDEE+Arial-BoldMT' gives {subsetTag:'ABCDEE', family:'Arial', weight:700, italic:false, display:'Arial Bold'}. 'BCDFEE+Calibri-Light' gives Calibri/300 'Calibri Light'. Absorb 
 3 [partial] S16: the Inspector shows the resolved display name (for example 'Arial Bold (original)' or 'Carlito, Calibri-compatible'), the detected weight in a weight select, size with up to 2 decimals, and word spacing and horizontal scale o
 4 [partial] S13/S14: liftedObjects calls FontResolver and stores {pdfFont | embeddedFont, weight, italic, fontStatus}. It also inherits wordSpacing, hScale, rotation (S23), fill colour space (S21) and opacity.
 5 [missing] S10: types PdfTextStyle and PdfFontDescriptor in editor-model.ts.
S12: FontRegistry, by extending font-library.ts with families, weights, scripts and compatibleWith/similarTo. WebFontLoader stays the existing libraryFont/prepare (
 6 [partial] S12: add the families with 300-800 weights where available, as static instances subset to Latin + Latin-Ext (Arabic + Latin for the Arabic fonts). Use the build script under scripts/fonts/ (see fontSourcing). Files are lazy-loaded
 7 [partial] S17: extend FontLibrary.tsx inside the same disclosure panel. Groups: Recently used (in memory, plus localStorage wrapped in try/catch), Document fonts, Uploaded (this session), PDF standard, PDF NOVA fonts. The selected row gets 
 8 [missing] S17: the Document fonts group is listed first. Its source is the S7 scan of page /Resources/Font (resource dicts only; content streams are not read).
 9 [partial] S18: font-validation.ts accepts the 'wOFF' and 'wOF2' magics. It decodes them with fontkit (WOFF2Font exists in @pdf-lib/fontkit, fontkit.es.js:36111) and applies the same OS/2 fsType rules to the decoded tables. Set accept='.ttf,
 10 [partial] S10: add weight:number (100-900) and keep bold derived (weight >= 600) for compatibility.
S12: closestWeight() uses the CSS font-matching rule.
S16: a weight select listing only the faces that exist.
Preview: SVG <g> and the texta
 11 [partial] S19: a SizeField inside the existing row with [−] value pt [+]. It uses a local draft string, commits on blur, Enter or a button press, has step='any', shows 2 decimals, and the buttons step by 0.5. Apply the same draft fix to Num
 12 [missing] S21: a ColorField popover from the same swatch button. It has an HSV square, hue and opacity sliders, HEX and RGB fields, and sections Recent (session), Document (S14 palette) and Theme (a fixed token set). Opacity writes the obje
 13 [partial] S7/S8: the scan records fill {space:'gray'|'rgb'|'cmyk'|'other', comps, hex}. S10 adds TextObject.fill?. S11: the writer emits g, rg or k with the original components until the user changes the colour; a user-picked colour is writ
 14 [missing] S21: a documentPalette() helper collects distinct fill colours from the runs and scans of visited pages, at most 12 sorted by frequency.
 15 [missing] S21: if 'EyeDropper' in window, show an eyedropper button in the popover (Chromium desktop only). Otherwise hide it, so there is no fake control.
 16 [partial] S11: measure without kerning, to match Tj output.
S10: coverId links the cover and the text.
S20: functional updates by id after async font loads.
The textarea gets the same font CSS plus font-synthesis:none. Its wrapping can stil
 17 [partial] S22: TextObject.overflow 'auto'|'fit'|'expand'|'wrap'.
- fit: pure fitText() in editor-model.ts shrinks the size (down to 60%), then the hScale.
- expand: current single-line growth.
- wrap: current wrap.
- auto: expand up to the 
 18 [missing] S24:
- Add Noto Sans Arabic and Noto Naskh Arabic (Arabic + Latin + digits in one file).
- Lazy-import bidi-js (MIT) only when RTL characters are present.
- Split each line into visual runs; lay out each run with its own pdf-lib e
 19 [missing] S23:
- text-runs keeps items with any angle, using runGeometry for size and angle.
- paragraphs group per angle bucket in a local, un-rotated frame.
- PageStage draws a rotated hit rect.
- liftedObjects sets rotation on both the c
 20 [partial] S10: coverId, plus a 'Restore original' action that deletes both objects.
S23: rotated runs.
point() scales by svg.getBoundingClientRect().width / pageSize.w.
Keep the e2e zoom test and extend it to lifted rotated text.
 21 [partial] S20: add set(next, mergeKey) to the useHistory reducer. Consecutive sets with the same key (objectId:field) within 800 ms replace present instead of pushing a new step. update() skips the change when the normalized object is shall
 22 [partial] S1: a shared test helper inspectPdf(bytes, page) returning items with normalized font, size, colour, origin and pixels.
S25: a runtime post-export check in the main thread. pdf.js reopens only the edited pages and checks that each
 23 [missing] S2: tests/fixtures/edit-text/make-fixtures.ts builds the fixtures in code with pdf-lib and raw operators:
1. standard-14;
2. simple TrueType WinAnsi subset ('ABCDEF+LiberationSans-Bold', with hand-built Widths and FontFile2);
3. T
 24 [partial] S1: move render/diff into tests/support/pdf-inspect.ts and add @napi-rs/canvas (1.0.9, already installed) as an explicit devDependency.
New assertion diffOutside(before, after, box, tol): zero changed pixels outside the edited cov
 25 [partial] S8:
- When the worker scan succeeds, drop getOperatorList; the scan supplies style data. The old loop stays only as a fallback for files over 60 MB or a failed scan.
- Cache runs per page (LRU of 8).
- Add .catch that shows a noti
 26 [partial] S10: TextObject.fontStatus 'exact'|'matched'|'fallback'.
S13: the resolver sets it, and it is recomputed when the text changes (new characters can turn EXACT into a fallback).
S16: the Inspector shows the subtle 'Closest available
 27 [done] Every plan step extends an existing control in place: FontLibrary disclosure, ColorField swatch, NumberField and Segmented. No new panels or layout changes. Add a design:compare screenshot of the inspector before and after the S16

LIMITS:
 - Overlay model (B): unless S26 is approved and the run is eligible, the original glyphs stay in the file and can still be extracted, searched and copied. The opaque cover hides any background art, rules or watermark under it. Annotations, form widgets and FreeText are drawn above page content, so the
 - Exact font reuse is limited to glyphs already in the embedded subset. A PDF holds no full font, so a new character the subset lacks forces MATCHED or FALLBACK. Reuse is only safe for simple fonts (WinAnsi, MacRoman, Differences with a usable ToUnicode or encoding) and Type0 Identity-H. Type3 fonts, 
 - The only sources of a full original font are a user upload or the Local Font Access API (window.queryLocalFonts). Local Font Access is Chromium desktop only, asks for permission and is bound by the font's fsType. Licensing is the user's: keep the existing permission checkbox and fsType checks (font-
 - No OFL metric-compatible clones exist for Verdana, Tahoma, Trebuchet MS, Segoe UI or Helvetica Neue. They can only be FALLBACK with closest-design fonts. Metric-compatible pairs do exist: Arial/Helvetica to Arimo, Times to Tinos, Courier to Cousine, Calibri to Carlito, Cambria to Caladea, Georgia to
 - pdf.js gives up some data. Fill colour is only an sRGB hex (pdf.worker.mjs:41488-41573), the font resource name is replaced by loadedName (41390-41394) and bold/italic are set only for non-embedded fonts (33173-33199). Exact colour space, components and resource names need our own content-stream sca
 - pdf-lib drawText has no Tc, Tw, Tz, TJ, kerning, GPOS or vertical-writing options. All of that needs our own operator writer (beginText, setFontAndSize, setCharacterSpacing, setCharacterSqueeze, TJ through PDFOperator). Tw applies only to single-byte code 32, so it is ignored for pdf-lib's Identity-
 - fontkit 1.1.1 (through pdf-lib) has no bidi algorithm and picks one script for the whole string (fontkit.es.js:24443-24465, 29754-29757). GPOS mark offsets are dropped because pdf-lib writes only advances. Mitigation: bidi-js visual runs with one encodeText per run. Vocalised Arabic (harakat) placem
 - Variable fonts: pdf-lib/fontkit subsetting ignores fvar/gvar, so only static weight instances can be embedded correctly. WOFF2 decoding exists in fontkit (fontkit.es.js:36111-36150) but no test proves pdf-lib embedding with it. Keep WOFF 1.0 until a round-trip test passes.
 - Previewing exact fonts needs pdf.js font bytes and toFontChar, which are kept only with getDocument({fontExtraProperties:true}) (pdf.mjs:23251-23253; EXPORT_DATA_EXTRA_PROPERTIES at pdf.worker.mjs:32319). That costs more memory per open document. Fonts with disableFontFace or Type3 cannot be preview
 - Engine-worker scan cost: pdf-lib PDFDocument.load parses the whole file. For very large files (over about 60 MB) skip the scan: detection falls back to the pdf.js path and EXACT reuse is unavailable. Page content is evaluated once more by pdf.js getTextContent; the separate OPLIST evaluation can be 
 - Detection heuristics stay heuristics: paragraph grouping, justify and alignment inference, super/subscript line splitting, mixed-style paragraphs flattened to the main style, and the 0.92/1.18 em box replaced by font ascent/descent. pdf.js extraction normalizes NFKC, applies its own bidi and strips 
 - doc.save is a full rewrite (edit.ts:387). Digital signatures are invalidated and earlier incremental revisions are lost. pdf-lib has no incremental-update writer.
 - Content-stream removal (S26, optional) can only target page-level shows that use eligible fonts. Text inside form XObjects shared with other pages, patterns, Type3 glyph procs, clipping text modes (Tr 4-7) and shows that also contain neighbouring text all need TJ splitting with width compensation, o
 - Browser APIs: EyeDropper and queryLocalFonts are Chromium only. Hide the controls when the API is unavailable, never fake them.

PLAN:
 1. S1 Test harness: move render(), changedPixels and the commonObjs font map out of tests/e2e/editor-practical.spec.ts:46-80 into tests/support/pdf-inspect.ts. It exposes inspectPdf(bytes, page) → items {str, fontName (normalized), size, angle, origin, fillHex} p | files: tests/support/pdf-inspect.ts, tests/e2e/editor-practical.spec.ts, package.json
 2. S2 Fixture generator: tests/fixtures/edit-text/make-fixtures.ts builds 13 PDFs in code: standard-14; simple TrueType WinAnsi subset with prefix (hand-built Widths, FontFile2, ToUnicode); Type0 Identity-H TrueType; CFF/OTF; CMYK k; gray g; '1 Tf' with a scaled  | files: tests/fixtures/edit-text/make-fixtures.ts, tests/fixtures/fonts/*, tests/fixtures/edit-text/fixtures.test.ts
 3. S3 Font-name parsing: new src/lib/pdf/font-names.ts parseFontName(raw) → {subsetTag, family, weight, italic, display}. It handles the subset prefix; '-' and ',' style separators; MT/PS/PSMT suffixes; CamelCase family names; Thin..Black, Demi, Bd, It and numeri | files: src/lib/pdf/font-names.ts, src/lib/pdf/font-names.test.ts, src/lib/convert/pdf-structure.ts, src/features/editor/text-runs.ts
 4. S4 Content-stream tokenizer and text-state interpreter (pure): src/lib/pdf/content-stream.ts tokenizes numbers, names, literal strings (escapes and nesting), hex strings, arrays, dicts, operators, and skips BI/ID/EI. interpretText() follows q/Q, cm, BT/ET, Tf, | files: src/lib/pdf/content-stream.ts, src/lib/pdf/content-stream.test.ts
 5. S5 Font descriptors: src/lib/pdf/pdf-fonts.ts reads a font dict with pdf-lib and returns PdfFontDescriptor {resourceName, ref, baseFont (parsed by S3), subtype, encoding kind, widths(code), ToUnicode map and inverse (bfchar/bfrange parser), embedded kind (Font | files: src/lib/pdf/pdf-fonts.ts, src/lib/pdf/pdf-fonts.test.ts
 6. S6 Worker task scanPageText: add it to src/lib/pdf/tasks.ts and pdf.worker.ts. It caches one pdf-lib PDFDocument per document token, and a releaseDoc task is called from the 'pdf-nova-document-closed' handler. It returns {fonts: PdfFontDescriptor without bytes | files: src/lib/pdf/tasks.ts, src/lib/pdf/pdf.worker.ts, src/lib/pdf/scan-page.ts, src/lib/pdf/scan-page.test.ts, src/lib/files/document-session.ts
 7. S7 Join scan data into detection: text-runs.ts calls scanPageText in parallel with getTextContent. It matches each item to the show with the same normalized font name and an origin within 0.5 pt. It takes colour (hex plus space and components), alpha, Tc/Tw sc | files: src/features/editor/text-runs.ts, src/features/editor/paragraphs.ts, src/features/editor/EditorWorkspace.tsx
 8. S8 Paragraph upgrades: TextAlign adds 'justify' (all lines except the last share the left and right edges within 0.6·size, or Tw > 0). sameStyle also compares sourceFont and weight. RTL lines (pdf.js item.dir) join segments by x descending and default to right | files: src/features/editor/paragraphs.ts, src/features/editor/paragraphs.test.ts, src/lib/pdf/editor-model.ts
 9. S9 Model fields (types only, all optional for backward compatibility): weight, wordSpacing, hScale, fill {space, comps}, pdfFont {descriptorId, resourceName, objectRef, widths, toUnicodeInverse}, fontStatus 'exact'|'matched'|'fallback', fontLabel, overflow, di | files: src/lib/pdf/editor-model.ts, src/features/editor/tool-defaults.ts
 10. S10 Export text writer: replace drawText (edit.ts:112-147) with showLine(), which emits q, BT, Tf (pdf-lib font key from page.node.newFontDictionary), Tm, Tc, Tz, colour as g/rg/k from fill or hex, then Tj, or TJ with word gaps when wordSpacing ≠ 0, then ET an | files: src/lib/pdf/edit.ts, src/features/editor/fonts.ts, src/lib/pdf/edit.test.ts
 11. S11 Font registry: extend font-library.ts with entries {name, category, weights[], italicWeights[], scripts[], compatibleWith[] (Arimo: Arial/Helvetica/LiberationSans; Tinos: Times New Roman/Times; Cousine: Courier New/Courier; Carlito: Calibri; Caladea: Cambr | files: src/features/editor/font-library.ts, public/fonts/library/**, public/fonts/library/manifest.json, scripts/fonts/build-library.py, src/lib/pdf/header-footer.test.ts
 12. S12 FontResolver: new src/features/editor/font-resolver.ts resolve(segmentStyle, descriptor, text, uploads) returns {source:'pdf'|'upload'|'local'|'library'|'standard', status, label, weight, italic}.
- EXACT when descriptor.reusable and inverse ToUnicode plus | files: src/features/editor/font-resolver.ts, src/features/editor/font-resolver.test.ts, src/features/editor/EditorWorkspace.tsx
 13. S13 EXACT export path: in edit.ts textFont, an o.pdfFont branch finds the original font dict by objectRef in the loaded output document and registers it in the page resources under a fresh key when it lives in an XObject. It encodes the text through the invers | files: src/lib/pdf/edit.ts, src/features/editor/fonts.ts, src/lib/pdf/edit.test.ts, tests/e2e/editor-exact-font.spec.ts
 14. S14 EXACT preview: render.ts passes fontExtraProperties:true. A helper converts text to codes through the inverse ToUnicode, then to pdf.js toFontChar, then to a string. ObjectShape TextLines and the PageStage textarea use font-family = the pdf.js loadedName f | files: src/lib/pdf/render.ts, src/features/editor/ObjectShape.tsx, src/features/editor/PageStage.tsx, src/features/editor/fonts.ts
 15. S15 Inspector population and weight: the FontLibrary trigger label shows the resolved display name (for example 'Arial Bold (original)' or 'Carlito, Calibri-compatible'). Add a weight select with only the available faces. Show word spacing and scale fields onl | files: src/features/editor/Inspector.tsx, src/features/editor/FontLibrary.tsx, src/features/editor/EditorWorkspace.tsx
 16. S16 Font picker groups: Recently used (in memory, plus localStorage in try/catch), Document fonts (from scan descriptors, listed first), Uploaded, PDF standard, PDF NOVA fonts. A single search filters all groups. Each row previews in its own face, lazily throu | files: src/features/editor/FontLibrary.tsx, src/features/editor/Inspector.tsx
 17. S17 Upload WOFF/WOFF2: font-validation.ts accepts the wOFF and wOF2 magics. It decodes with fontkit and applies the existing OS/2 fsType rules to the decoded tables. Set accept='.ttf,.otf,.woff,.woff2'. Uploads are listed in the picker and seen by the resolver | files: src/lib/pdf/font-validation.ts, src/features/editor/font-library.ts, src/features/editor/FontLibrary.tsx, src/lib/pdf/header-footer.test.ts, tests/e2e/document-session.spec.ts
 18. S18 Number and size fields: NumberField keeps a local draft string and commits on blur, Enter or the ± buttons, with step='any'. Size gets [−] value pt [+] buttons (0.5 steps) and shows 2 decimals. This removes the clamp-per-keystroke bug at Inspector.tsx:62-6 | files: src/features/editor/Inspector.tsx
 19. S19 History coalescing: the useHistory reducer gets set(next, mergeKey). The same key within 800 ms replaces present. update() skips the change when the normalized object is shallow-equal. Inspector fields pass the key `${id}:${field}`. Colour drag uses previe | files: src/features/editor/useHistory.ts, src/features/editor/useHistory.test.ts, src/features/editor/EditorWorkspace.tsx, src/features/editor/Inspector.tsx
 20. S20 Colour popover: ColorField opens a popover with an HSV square, hue and opacity sliders, HEX and RGB fields, Recent (session), Document palette (distinct run colours, at most 12), Theme swatches, and an EyeDropper button only when 'EyeDropper' in window. Ch | files: src/features/editor/Inspector.tsx, src/features/editor/color.ts, src/features/editor/color.test.ts
 21. S21 Overflow modes: TextObject.overflow uses a pure fitText() in editor-model.ts (shrinks size to at least 60%, then hScale), used by normalize (EditorWorkspace.tsx:178-190), ObjectShape and edit.ts. Add a compact Segmented 'Auto/Fit/Expand/Wrap' control and a | files: src/lib/pdf/editor-model.ts, src/features/editor/EditorWorkspace.tsx, src/features/editor/ObjectShape.tsx, src/features/editor/Inspector.tsx, src/lib/pdf/edit.ts
 22. S22 Rotated text: text-runs keeps items of any angle using runGeometry (pdf-structure.ts:227-235). Paragraphs group by angle bucket in a local frame (S8). PageStage draws a rotated hit rect. liftedObjects sets rotation on the cover and the text. Mirrored and v | files: src/features/editor/text-runs.ts, src/features/editor/paragraphs.ts, src/features/editor/PageStage.tsx, src/features/editor/EditorWorkspace.tsx
 23. S23 Arabic/RTL: add the Noto Sans Arabic and Noto Naskh Arabic faces (S11). Lazy-import bidi-js only when RTL characters are present. showLine splits each line into visual runs and encodes each run separately. Add TextObject.dir, and dir/direction on the texta | files: src/lib/pdf/edit.ts, src/lib/pdf/bidi.ts, src/features/editor/ObjectShape.tsx, src/features/editor/PageStage.tsx, src/features/editor/Inspector.tsx, package.json, src/lib/pdf/edit.test.ts
 24. S24 Runtime export verification: after the worker export, the main thread reopens the output with the already-loaded pdf.js, on edited pages only. For each text object it checks the text is found within 1 pt of the expected baseline and that font family, size  | files: src/features/editor/EditorWorkspace.tsx, src/features/editor/verify-export.ts, src/features/editor/verify-export.test.ts
 25. S25 Docs and honesty pass: TOOL_STATUS.md, HANDOFF.md and the FAQ copy (registry/edit.ts:46-47, 66-71) describe exact reuse, MATCHED/FALLBACK and overlay accurately. Fix the font error messages (Inspector.tsx:411, EditorWorkspace.tsx:702, edit.ts:181-183, 207) | files: docs/TOOL_STATUS.md, docs/HANDOFF.md, src/features/tools/registry/edit.ts, tests/e2e/editor-text-matrix.spec.ts
 26. S26 (optional, needs the owner's sign-off because it changes the AGENTS.md overlay rule) Remove the original glyphs: using the S4 interpreter in the export worker, rewrite page-level Tj/TJ shows whose glyph origins fall inside the lifted paragraph. Removed gly | files: src/lib/pdf/remove-text.ts, src/lib/pdf/remove-text.test.ts, src/lib/pdf/edit.ts, AGENTS.md

FONTS: Current state: public/fonts/library holds 18 families as 65 Fontsource v5.3.0 'latin' WOFF 1.0 files, about 1.8 MB in total and 15-25 KB per face. Every family carries an OFL 1.1 LICENSE (Arimo, Tinos, Cousine and Roboto Mono were relicensed from Apache to OFL). Only 400 and 700 exist, and nothing covers Latin Extended-A or Arabic.

Families to add, all SIL OFL 1.1, from github.com/google/fonts ofl/<family> or the upstream releases:
- Inter (rsms/inter): 300-800, roman and italic.
- Roboto (OFL since v3): 300-800, roman and italic.
- Poppins: 300-800, roman and italic.
- Source Sans 3: 300-800, roman and italic. Reserved Font Name 'Source'.
- Work Sans: 300-800, roman and italic.
- Source Serif 4: 300-800, roman and italic. Reserved Font Name 'Source'.
- Lora: 400-700, roman and italic.
- Playfair Display: 400-800, roman and italic.
- Noto Sans Mono: 300-800, roman.
- Noto Sans Arabic: 300-800.
- Noto Naskh Arabic: 400-700.
- Gelasio: 400-700, roman and italic. It is metric-compatible with Georgia.
- Extra weights for existing families: Open Sans, Montserrat, Nunito, Noto Sans, Noto Serif, Merriweather and Source Code Pro to 300-800; Arimo to 400-700 (4 weights); Lato adds 300 and 900 (Lato has no 500, 600 or 800, so closest-weight matching applies).

Metric-compatible mapping:
- Arial and Helvetica: Arimo.
- Times New Roman and Times: Tinos.
- Courier New and Courier: Cousine (600/1000 advance).
- Calibri: Carlito.
- Cambria: Caladea.
- Georgia: Gelasio.
- Verdana, Tahoma and Trebuchet MS: no OFL metric-compatible font exists. They map to closest-design FALLBACK (Noto Sans or Source Sans 3) with the 'Closest available font' label.

Build: an offline, reproducible script, scripts/fonts/build-library.py, using Python fonttools (not a repo dependency). It pins each upstream URL and its SHA-256.
- Non-RFN families: create static instances from the variable TTFs with fontTools.varLib.instancer (pdf-lib subsetting ignores variations). Then run pyftsubset with Latin + Latin-1 + Latin Extended-A/B + punctuation, € and ™, plus Greek and Cyrillic where the family has them. Keep the GSUB, GPOS and kern tables, and use --flavor=woff because WOFF 1.0 is the format proven by header-footer.test.ts. The Arabic families get Arabic + Basic Latin + digits + punctuation in ONE file, because Fontsource's 'arabic' subset has no digits or space.
- RFN families (Source *, Lato, Merriweather, Dancing Script, and any other whose LICENSE declares an RFN): do not subset or instance 
