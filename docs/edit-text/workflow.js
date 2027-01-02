export const meta = {
  name: 'edit-text-implement',
  description: 'Implement the Edit Text fidelity plan (S1-S26) for the PDF NOVA website: parallel foundations, sequential integration, adversarial review, fixes, final verification',
  phases: [
    { title: 'Foundations', detail: '4 parallel teams in separate git worktrees: test harness+fixtures, PDF font/content-stream core, font library, inspector controls' },
    { title: 'Merge', detail: 'merge the 4 branches into the main branch, keep it green' },
    { title: 'Integrate', detail: 'sequential: detection, export+FontResolver+exact fonts, inspector/picker/upload, layout+rotation+Arabic, real text removal, verification+docs+e2e matrix' },
    { title: 'Review', detail: '3 independent reviewers with different lenses' },
    { title: 'Fix', detail: 'apply confirmed review findings' },
    { title: 'Verify', detail: 'full checks, build, e2e matrix, exported PDFs reopened, final report data' },
  ],
}

const MAIN = 'C:\\Users\\NazGouL\\dev\\pdf-nova'
const PLAN = 'C:\\Users\\NazGouL\\AppData\\Local\\Temp\\claude\\F--claude\\eb89bcec-8fcb-45f2-adc5-f2d8bff2a1c6\\scratchpad\\edit-text-plan.json'

const REQS = `OWNER REQUIREMENTS (Edit PDF -> Edit Text; priority: edited existing text must look as close as possible to the original):
1 audit A(real edit) vs B(overlay) - done: current = B overlay; 2 detect original style (font resource, BaseFont, subset, family, weight, italic, size, color, Tc, Tw,
line spacing, matrix, baseline, rotation, alignment, bbox; normalize "ABCDEE+Arial-BoldMT" -> Arial Bold, "BCDFEE+Calibri-Light" -> Calibri Light; never default everything to
Inter/Roboto/Arial); 3 auto-populate Inspector with the ACTUAL values (Font, Style, Size e.g. 10.5 pt, Color e.g. #1A1A1A); 4 replacement inherits style automatically;
5 font-resolution layer (PdfTextStyle, PdfFontDescriptor, FontResolver, FontRegistry, WebFontLoader): reuse embedded font if legally/technically possible, full font if subset lacks
glyphs, PDF NOVA library, metric-compatible fallback, subtle "Closest available font: X" when fallback; 6 expanded licensed font library (Arial/Helvetica/Times/Georgia/Courier/
Verdana/Tahoma/Trebuchet/Calibri/Cambria compatibles; Inter Roboto Open Sans Lato Montserrat Poppins Nunito Source Sans 3 Noto Sans Work Sans; Noto Serif Source Serif Merriweather
Libre Baskerville Lora Playfair Display; Roboto Mono Source Code Pro Noto Sans Mono; Noto Sans Arabic Noto Naskh Arabic), only suitable licences, lazy-loaded only (preview,
selection, or required by current PDF); 7 searchable font picker: Search fonts..., Recently used, Document fonts, PDF NOVA fonts, each name previewed in its own font, check mark
on current; 8 DOCUMENT FONTS section first; 9 custom font upload TTF/OTF/WOFF/WOFF2, validated, never trust malformed files, usable in the session/document; 10 real weights
Light/Regular/Medium/Semibold/Bold/ExtraBold, detect closest weight, no CSS-faked bold when the face exists; 11 exact size incl. decimals (never round 10.5 to 12), [-] 11 pt [+]
plus direct input; 12 color: recent, document, theme, full picker (palette, hue/saturation, HEX, RGB, opacity), direct HEX input; 13 detect original color RGB/CMYK/gray,
preserve closest exported value; 14 document color palette; 15 EyeDropper API when available, hidden otherwise; 16 every control live, ONE source of truth selected object /
Inspector / canvas / export; 17 preserve box geometry; overflow modes Auto/Fit/Expand/Wrap, default minimizes layout change, never move surrounding content; 18 Arabic/RTL/mixed:
direction, alignment, font, shaping, glyph order; 19 rotated/transformed text keeps its transform; 20 Select & Move: select, edit, drag, resize, delete, correct under zoom;
21 undo/redo for every formatting/content/move/resize; 22 exported PDF reopened and verified (text, family, weight, size, color, location, validity); 23 tests with 10 PDF types
(Arial-like regular, Arial bold, Times/serif, Calibri-like, custom embedded/subset, Arabic, colored, different sizes, italic, rotated): select -> edit several chars -> export ->
reopen -> compare styling; 24 visual regression before/after image diff of the region; 25 performance: no font loading at startup, lazy loading, caching, document-font detection,
heavy parsing isolated (worker); 26 status EXACT/MATCHED/FALLBACK tracked, indicator only on fallback, never claim "same font" falsely; 27 keep the existing UI (large canvas,
compact inspector, collapsible sidebar, toolbar, Select & Move, navigation) - no redesign.
OWNER DECISION (approved): where technically safe, the ORIGINAL glyphs must really be removed from the PDF content (so search/copy show the new text), falling back to the
cover/overlay method only where removal is unsafe, and the UI must say which happened. Update the AGENTS.md "visual overlay" rule accordingly.`

const COMMON = `
PROJECT: PDF NOVA website (Next.js 16 App Router, React 19, TypeScript, Tailwind v4, pdf.js 6 (pdfjs-dist legacy build), pdf-lib + @pdf-lib/fontkit). It is LIVE at
https://mwt-services.fr/pdf-nova; you only change code - you NEVER deploy, NEVER push, NEVER ssh anywhere.
FIRST read CLAUDE.md and AGENTS.md in the repository root (project rules: no fake features/status, keep lazy loading and workers, keep the Stitch design, honest docs,
never log document contents). Next.js 16 differs from your training data: check node_modules/next/dist/docs before using Next APIs.
THE PLAN: ${PLAN} (JSON). plan.plan[] = ordered steps S1..S26 (read your steps' FULL text: step, files, dependsOn, verification), plan.gaps[] per requirement,
plan.technicalLimits[], plan.fontSourcing, reads[] = detailed subsystem reports with path:line evidence of the current code. The step texts are guidance: if the real code
differs, follow the code and report the deviation.
${REQS}
ENVIRONMENT (Windows 11): Git Bash and PowerShell available. Use: npm run typecheck (runs next typegen + tsc), npm run lint, npx vitest run <paths> --maxWorkers=2
(more workers time out on this PC), npx prettier --write <changed files>. Git Bash rewrites env values starting with "/" into Windows paths - set
MSYS2_ENV_CONV_EXCL='*' for such env vars or use PowerShell. Playwright e2e (only where your task says): build first from PowerShell (npm run build), then
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'; npx playwright test <spec> --project=desktop --workers=2.
Do NOT run "npm run dev" (it rewrites AGENTS.md). Never touch the F: drive (failing disk). Python 3.12 + pip are available.
QUALITY BAR: real functionality, no mockups; every non-trivial function gets unit tests; anything about exported PDFs must be proven by exporting, REOPENING the bytes
(pdf.js / pdf-lib) and checking font name/size/colour/position (and pixels where useful). Treat PDFs and font files as hostile input (bounds, depth limits, timeouts,
no unbounded loops, validate magic bytes). Keep the main thread responsive (heavy parsing in workers). No new heavy dependencies unless clearly needed; any new dependency
must be MIT/Apache/OFL/BSD and justified.
GIT: commit your work (small logical commits are fine) with messages ending in a blank line and "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>".
Never commit node_modules (it is a junction in worktrees), build output, secrets or .env files.
`

const RESULT = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    stepsDone: { type: 'array', items: { type: 'string' } },
    filesChanged: { type: 'array', items: { type: 'string' } },
    tests: { type: 'array', items: { type: 'object', properties: { command: { type: 'string' }, result: { type: 'string' } }, required: ['command', 'result'] } },
    commits: { type: 'array', items: { type: 'string' } },
    deviations: { type: 'array', items: { type: 'string' } },
    openIssues: { type: 'array', items: { type: 'string' } },
  },
  required: ['summary', 'stepsDone', 'filesChanged', 'tests', 'commits', 'deviations', 'openIssues'],
}

const WAVE1 = [
  { key: 'harness', prompt: `YOUR WORKTREE: C:\\Users\\NazGouL\\dev\\wt\\harness (branch et/harness). Work ONLY there.
YOUR STEPS: S1 (test harness) and S2 (fixture generator).
OWNERSHIP (only these files, to avoid merge conflicts): tests/support/**, tests/fixtures/edit-text/**, tests/fixtures/fonts/**, tests/e2e/editor-practical.spec.ts
(only to import the moved helpers), package.json (only to declare @napi-rs/canvas as an explicit devDependency at the installed version - check node_modules), vitest
config (only if needed to include tests/** unit tests).
DELIVER: tests/support/pdf-inspect.ts with inspectPdf(bytes, page) -> items {str, fontName (normalized, subset prefix removed), rawFontName, size (effective pt, decimals kept),
angle, origin, fillHex, bold/italic hints} using pdf.js in Node, renderPage(bytes, page, scale) -> RGBA (via @napi-rs/canvas), changedPixels(a,b,tol), diffOutside(before,
after, box, tol) and cropDiff(before, after, box) helpers. Fixture generator tests/fixtures/edit-text/make-fixtures.ts that builds, IN CODE, the owner's 10 PDF types plus the
plan's extra cases: (1) Arial-like regular, (2) Arial bold, (3) Times/serif, (4) Calibri-like, (5) custom embedded SUBSET font with a subset-prefixed BaseFont such as
"ABCDEF+Arial-BoldMT" or "BCDFEE+Calibri-Light" (embed OFL metric-compatible glyph data, e.g. Arimo/Carlito from public/fonts/library or downloaded OFL TTFs, but the BaseFont
name must carry the prefixed proprietary-style name so name normalization is tested), simple TrueType WinAnsi with Widths+FontFile2+ToUnicode and a Type0 Identity-H case,
(6) Arabic text with an embedded Arabic font (download Noto Naskh Arabic or Noto Sans Arabic TTF from github.com/google/fonts ofl/, keep its OFL.txt next to it), (7) coloured
text in RGB, CMYK (k) and gray (g), (8) sizes 9, 10.5, 11, 14, 24, (9) italic, (10) rotated text (90 and 30 degrees) - also character spacing (Tc), word spacing (Tw) and
horizontal scaling (Tz) cases and a multi-line paragraph. Raw content-stream operators may be written with pdf-lib's pushOperators / PDFOperator. Each fixture must have a
known expected style table (exported JSON next to it) that later tests compare against. Add unit tests proving every fixture opens in pdf.js and inspectPdf returns the expected
style for each run. Keep generated binary fixtures small (commit them OR generate on the fly in tests; prefer on-the-fly + cached in tests/fixtures/edit-text/out (gitignored)).` },
  { key: 'pdfcore', prompt: `YOUR WORKTREE: C:\\Users\\NazGouL\\dev\\wt\\pdfcore (branch et/pdfcore). Work ONLY there.
YOUR STEPS: S3 (font-name parsing), S4 (content-stream tokenizer + text-state interpreter), S5 (font descriptors), S9 (model fields, types only).
OWNERSHIP: src/lib/pdf/font-names.ts (+ .test.ts), src/lib/pdf/content-stream.ts (+ .test.ts), src/lib/pdf/pdf-fonts.ts (+ .test.ts), src/lib/pdf/editor-model.ts
(ADD optional fields/types only - weight, wordSpacing, hScale, fill {space, comps}, pdfFont descriptor reference, fontStatus 'exact'|'matched'|'fallback', fontLabel,
overflow, dir, rotation if missing, coverId, removal info; keep everything backward compatible), src/features/editor/tool-defaults.ts (types only if needed).
Do NOT integrate into text-runs/EditorWorkspace/edit.ts yet (wave 2 does that) - only build and test the pure libraries.
REQUIREMENTS: parseFontName handles subset prefixes, '-' and ',' separators, MT/PS/PSMT suffixes, CamelCase, weight words Thin..Black, Light, Demi, Semibold, Bd, It, Oblique,
numeric weights, Condensed/Narrow width words, and returns {subsetTag, family, weight (100-900), italic, stretch?, display e.g. "Arial Bold", "Calibri Light"}; test against at
least 40 real-world names (ArialMT, Arial-BoldMT, Arial-BoldItalicMT, TimesNewRomanPSMT, TimesNewRomanPS-BoldItalicMT, Calibri, Calibri-Light, Calibri-Bold, Cambria-Italic,
HelveticaNeue-Medium, Helvetica-Oblique, Georgia-BoldItalic, Verdana, Tahoma-Bold, SegoeUI-Semibold, Roboto-Medium, OpenSans-SemiBold, Montserrat-ExtraBold,
NotoNaskhArabic-Bold, ArialNarrow-Bold, Garamond, ABCDEF+..., BCDFEE+Calibri-Light, CIDFont+F1, etc.). The content-stream tokenizer must be robust and bounded: numbers,
names (#xx escapes), literal strings (escapes, nesting, octal), hex strings, arrays, dicts, operators, comments, inline images BI/ID/EI skipped safely; the interpreter tracks
q/Q (bounded stack), cm, BT/ET, Tf, Tc, Tw, Tz, TL, Ts, Tr, Tm, Td, TD, T*, Tj, TJ, ', ", g/G, rg/RG, k/K, cs/sc/scn (space-aware: DeviceGray/RGB/CMYK, other->'other'),
gs (ca alpha if resolvable via a callback) and Do (report form XObject names, optional recursion via callback with depth limit), and emits text shows with: operator index range,
byte offsets in the stream, font resource name, size, Tc, Tw, Tz, TL, rise, render mode, full text-space -> device matrix, fill {space, comps, hex}, alpha, and raw string
bytes per show (and per TJ element) so later steps can map glyph codes and REMOVE or rewrite specific shows. Fuzz-test with random/garbage input (must never throw uncaught,
never loop forever, bounded time/memory). pdf-fonts.ts reads a font dict via pdf-lib and returns a PdfFontDescriptor {resourceName, ref, baseFont (parsed), subtype, encoding
kind, firstChar/widths or W array (CID), ToUnicode map + inverse (bfchar/bfrange, bounded), embedded kind (FontFile/FontFile2/FontFile3 + Subtype), isSubset, flags, ascent,
descent, capHeight, reusable (simple WinAnsi/MacRoman/Differences with usable ToUnicode or encoding, or Type0 Identity-H with ToUnicode), glyph coverage (which unicode chars the
subset can encode)} - test with PDFs you build in the test (pdf-lib + embedded OFL fonts from public/fonts/library or node_modules) and with hand-made dicts.` },
  { key: 'fonts', prompt: `YOUR WORKTREE: C:\\Users\\NazGouL\\dev\\wt\\fonts (branch et/fonts). Work ONLY there.
YOUR STEP: S11 (font library / FontRegistry data) using plan.fontSourcing as the guide.
OWNERSHIP: scripts/fonts/** (new build script), public/fonts/library/** (new font files + LICENSE files + manifest.json), src/features/editor/font-library.ts (registry
metadata; KEEP the existing exports and signatures working - add new exports such as FONT_REGISTRY with {name, category: 'document'|'sans'|'serif'|'mono'|'arabic'|
'display'|'script', weights[], italicWeights[], scripts[], compatibleWith[] (metric-compatible proprietary names), similarTo[] (closest-design proprietary names),
license}, closestWeight(), and let libraryFont accept a numeric weight while still accepting the old bold boolean), src/lib/pdf/header-footer.test.ts (only if it enumerates
fonts), docs/FONTS.md (new: list, licences, sources, sizes).
DELIVER: the families in the owner's list (req 6) that have suitable OPEN licences, plus metric-compatible stand-ins: Arimo (Arial/Helvetica), Tinos (Times New Roman/Times),
Cousine (Courier New), Carlito (Calibri), Caladea (Cambria), Gelasio (Georgia); for Verdana/Tahoma/Trebuchet there is no OFL metric clone: map them as similarTo the closest
design and mark them FALLBACK-only. Weights 300-800 where the family has them, italics where available. Build static instances (fontTools.varLib.instancer) from variable fonts
because pdf-lib subsetting ignores variations; subset Latin + Latin-1 + Latin Extended-A/B + common punctuation (Arabic families: Arabic + Basic Latin + digits + punctuation
in ONE file); keep GSUB/GPOS/kern; WOFF 1.0 output (the format pdf-lib embedding is proven with) - also keep the format choice documented. Respect Reserved Font Names (do not
modify/rename RFN fonts in ways the OFL forbids - follow plan.fontSourcing). Install tools with: python -m pip install --user fonttools brotli (NOT a repo dependency).
Download sources only from github.com/google/fonts (raw) or the families' official GitHub releases; pin each URL + SHA-256 in the script; keep each family's OFL.txt/LICENSE.
Lazy loading: nothing new may load at app startup; previews/selection load single faces on demand (keep the existing loader pattern). Report the total bytes added and the
per-face sizes. TEST: a unit test that, for EVERY face in the registry, loads the file, embeds it with pdf-lib + fontkit (subset: true), draws a sample (Latin; Arabic sample for
Arabic families), saves, reopens with pdf.js and checks the text and font name - extend the existing header-footer.test.ts pattern or add a new test file. Keep the existing
18 families working.` },
  { key: 'controls', prompt: `YOUR WORKTREE: C:\\Users\\NazGouL\\dev\\wt\\controls (branch et/controls). Work ONLY there.
YOUR STEPS: S18 (number/size fields), S19 (history coalescing), S20 (colour popover).
OWNERSHIP: src/features/editor/Inspector.tsx (only the field components and their use), src/features/editor/useHistory.ts (+ test), src/features/editor/color.ts (new, + test),
src/features/editor/EditorWorkspace.tsx (ONLY the minimal plumbing for history merge keys / colour recents; do not refactor), any small new component file under
src/features/editor/ for the colour popover.
DELIVER: NumberField with a local draft string committed on blur/Enter/± (no clamp-per-keystroke bug), step='any', size field [-] value pt [+] stepping 0.5 with up to 2
decimals and direct input (never rounds 10.5 -> 11/12). useHistory: set(next, mergeKey) - consecutive changes with the same key within 800 ms replace the present entry, no
history entry when nothing changed; every formatting change (font, weight, size, colour, italic, alignment, spacing, opacity) and content/move/resize stays undoable. ColorField
popover opened from the existing swatch: HSV square + hue + opacity sliders, HEX and RGB inputs (validated), sections Recent (session), Document colours (prop: array of hex,
empty for now - wave 2 wires the document palette), Theme swatches (use the design tokens), EyeDropper button ONLY when 'EyeDropper' in window (hidden otherwise), keyboard
accessible, closes on Escape/outside click, no layout jump, compact and consistent with the existing Inspector styling (design tokens from src/styles/tokens.css; no redesign).
color.ts: hex<->rgb<->hsv, cmyk->rgb and rgb->cmyk, gray, alpha, contrast-safe formatting; unit tests. Live update: changing a control must update the selected object
immediately (one source of truth). Add focused component/unit tests; e2e will run after the merge.` },
]

phase('Foundations')
const wave1 = await parallel(WAVE1.map((w) => () =>
  agent(`${COMMON}\n${w.prompt}`, { label: `foundation:${w.key}`, phase: 'Foundations', schema: RESULT }).then((r) => (r ? { key: w.key, ...r } : null))
))
const w1ok = wave1.filter(Boolean)
const w1missing = WAVE1.map((w) => w.key).filter((k) => !w1ok.some((r) => r.key === k))
if (w1missing.length) log(`Foundation teams without result: ${w1missing.join(', ')}`)

phase('Merge')
const merge = await agent(`${COMMON}
YOUR DIRECTORY: ${MAIN} (branch claude/inspiring-galileo-9g9wm8). TASK: merge the foundation branches et/harness, et/pdfcore, et/fonts and et/controls (worktrees under
C:\\Users\\NazGouL\\dev\\wt\\*) into claude/inspiring-galileo-9g9wm8 with normal merges (no rebase of the main branch, no force). Resolve conflicts carefully (keep both sides'
intent). Then make the tree green: npm run typecheck, npm run lint, npx vitest run --maxWorkers=2 (all unit tests). Fix integration breakages minimally. Commit.
Do NOT remove the worktrees. Report what each team delivered (from their reports below) and any gaps they left.
Team reports (JSON): ${JSON.stringify(w1ok, null, 1)}
${w1missing.length ? `Teams with no report: ${w1missing.join(', ')} - check their branches for partial work and report.` : ''}`,
  { label: 'merge:wave1', phase: 'Merge', schema: RESULT })

const WAVE2 = [
  { key: 'detect', prompt: `YOUR STEPS: S6 (worker task scanPageText + releaseDoc), S7 (join scan data into detection), S8 (paragraph upgrades incl. justify, RTL ordering,
weight/sourceFont in sameStyle, ascent/descent-based boxes). Use the merged libraries (font-names, content-stream, pdf-fonts). Detection must populate the NEW model fields
(weight, exact fill space/comps, Tc/Tw/Tz, rotation, sourceFont, descriptor reference, document fonts list per document, document colour palette). Fix the existing gaps:
missing .catch, one-page cache (use a bounded LRU), duplicate operator-list evaluation (drop getOperatorList when the scan succeeds), colour matching that fails for RTL/merged
Tj. Heavy work in the existing engine worker. Tests: unit tests + run detection against the harness fixtures and assert the expected style tables (font family/weight/
italic/size incl. 10.5/colour incl. CMYK and gray/spacing/rotation).` },
  { key: 'export', prompt: `YOUR STEPS: S10 (own text writer showLine replacing pdf-lib drawText: Tf, Tm, Tc, Tw/TJ, Tz, rotation, colour written in the ORIGINAL space g/rg/k
until the user changes it), S12 (FontResolver: EXACT reuse of the PDF's own embedded font when reusable and the subset covers every character of the new text; MATCHED
via metric-compatible library fonts (Arimo/Tinos/Cousine/Carlito/Caladea/Gelasio) or uploaded full fonts; FALLBACK closest design with label "Closest available font: X";
recompute when the text changes), S13 (EXACT export path: register the original font dict in the page resources and encode through inverse ToUnicode/encoding), S14 (EXACT
preview using pdf.js fontExtraProperties + toFontChar so the canvas shows the real font). Status fontStatus must be honest. Tests: export each harness fixture after editing
a few characters (characters that ARE in the subset -> EXACT; characters that are NOT -> MATCHED/FALLBACK), REOPEN and assert font name family/weight/size/colour space +
value/position (baseline within 0.5 pt), plus pixel comparison outside the edited box (diffOutside == 0 within tolerance).` },
  { key: 'ui', prompt: `YOUR STEPS: S15 (Inspector auto-population with the detected values: font display name e.g. "Arial Bold (original)" or "Carlito - Calibri compatible",
weight select listing only existing faces, size with decimals, colour = detected colour, spacing fields where relevant; subtle fallback indicator ONLY when fontStatus is
fallback), S16 (font picker inside the existing FontLibrary disclosure: Search fonts..., Recently used, DOCUMENT FONTS first (from the detection's document font list), Uploaded,
PDF standard, PDF NOVA fonts; each row previewed in its own face, lazily (IntersectionObserver), check mark on the current font), S17 (custom upload TTF/OTF/WOFF/WOFF2 with
magic-byte + fontkit validation, size limits, fsType licensing rule, session use, visible in the picker and to the FontResolver), plus wire the document colour palette and
recent colours into the ColorField from the foundations. One source of truth: Inspector reads/writes the selected object only; export reads the same object. Tests: unit +
e2e (Playwright) for: select existing text -> Inspector shows detected font/weight/size/colour; change font/weight/size/colour -> canvas updates and export reflects it;
undo/redo each change; font picker search + document fonts first; upload a WOFF2 and a malformed file (rejected).` },
  { key: 'layout', prompt: `YOUR STEPS: S21 (overflow modes Auto/Fit/Expand/Wrap: default Auto keeps the original box when the text fits and minimizes layout change; never moves
surrounding content), S22 (rotated/transformed text: detect any angle, rotated hit rect, preserve the transform on export, correct coordinates under zoom; Select & Move:
select, edit, drag, resize, delete), S23 (Arabic/RTL and mixed text: bidi visual runs (lazy-load a small MIT bidi library only when RTL text is present), shaping through
fontkit per run, direction and right alignment preserved, Arabic font fallback Noto Naskh/Noto Sans Arabic when the original is unavailable; textarea dir=auto). Tests: unit +
export/reopen of the Arabic and rotated fixtures (text order, font, position, angle) + pixel diff outside the box.` },
  { key: 'removal', prompt: `YOUR STEP: S26 (APPROVED by the owner): really remove the ORIGINAL glyphs of an edited paragraph from the page content where safe, so search/copy show
only the new text. Use the content-stream interpreter: rewrite page-level Tj/TJ shows whose glyph origins fall inside the lifted paragraph; when a show also contains
neighbouring glyphs, split it and compensate positions (TJ adjustments) so neighbours do not move by even 0.01 pt; leave everything else byte-identical. NOT eligible (fall back
to today's cover method and mark the object removal:'covered' with a reason shown subtly in the UI): text inside form XObjects shared with other pages, Type3 fonts, clipping
render modes (Tr 4-7), patterns, encrypted/odd encodings, anything the verifier cannot prove. After removal: reopen and verify that (a) the edited paragraph's old text is NOT
extractable any more, (b) all other text on the page is still extractable with the same positions (within 0.01 pt), (c) rendered pixels outside the edited box are unchanged.
Update AGENTS.md's overlay rule to describe the new behaviour (removal where safe, cover fallback otherwise) and the FAQ/UI copy. Tests on the harness fixtures incl. multi-run
lines, TJ with kerning, Identity-H, CMYK, rotated, Arabic; plus a malformed-content fuzz test (never corrupts the page: on any doubt -> cover fallback).` },
  { key: 'verify', prompt: `YOUR STEPS: S24 (runtime export verification after every save: reopen edited pages with the already-loaded pdf.js and check each edited object's text,
font family, size, colour and position; on mismatch show an honest notice and never claim success), S25 (docs + honesty pass: docs/TOOL_STATUS.md, docs/HANDOFF.md,
docs/FONTS.md, FAQ copy in src/features/tools/registry/edit.ts, font error messages), the e2e MATRIX spec tests/e2e/editor-text-matrix.spec.ts covering the owner's 10 PDF
types (select existing text -> edit several characters -> export -> reopen -> compare original vs modified styling: family, weight, italic, size, colour, position; and the
old text is gone where removal applied) with visual regression (render before/after, crop around the edit, diffOutside within tolerance; save the PNG diffs under
test-results for review), a 100+ page PDF editor-load performance check (editor opens and first page interactive within a budget you measure and report; fonts are not
fetched at startup - assert via network requests), and run ALL editor e2e specs (editor*.spec.ts, document-session, page-tools) plus all unit tests. Report exact numbers.` },
]

phase('Integrate')
const wave2 = []
for (const w of WAVE2) {
  const r = await agent(`${COMMON}
YOUR DIRECTORY: ${MAIN} (branch claude/inspiring-galileo-9g9wm8) - the foundations are merged there. Previous integration steps' reports (JSON, read them; build on their work,
do not redo it): ${JSON.stringify(wave2.map((x) => ({ key: x.key, summary: x.summary, filesChanged: x.filesChanged, deviations: x.deviations, openIssues: x.openIssues })), null, 1)}
Merge report: ${JSON.stringify({ summary: merge && merge.summary, openIssues: merge && merge.openIssues })}
${w.prompt}
Leave the tree green (npm run typecheck, npm run lint, all unit tests) and commit before you finish.`,
    { label: `integrate:${w.key}`, phase: 'Integrate', schema: RESULT })
  if (r) wave2.push({ key: w.key, ...r })
  else log(`Integration step ${w.key} returned nothing - continuing`)
}

phase('Review')
const FINDINGS = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low'] },
          file: { type: 'string' },
          line: { type: 'integer' },
          problem: { type: 'string' },
          evidence: { type: 'string', description: 'how you proved it (test you ran, input, output)' },
          fix: { type: 'string' },
        },
        required: ['severity', 'file', 'line', 'problem', 'evidence', 'fix'],
      },
    },
    summary: { type: 'string' },
  },
  required: ['findings', 'summary'],
}
const LENSES = [
  { key: 'pdf-correctness', prompt: `LENS: exported-PDF correctness and the real text removal. Try to break it: edit text in each harness fixture and odd PDFs you build
(multiple content streams, shared form XObjects, inline images, TJ kerning, Type0, CMYK, rotated, Arabic, very long text, empty text, deleting a paragraph, undo after export),
export, reopen with pdf.js AND pdf-lib, run qpdf --check if available (node_modules qpdf wasm exists), and prove whether the file stays valid, neighbours stay put, the old text is
really gone where claimed, and fontStatus EXACT is only claimed when the embedded font really renders the new text.` },
  { key: 'ui-state', prompt: `LENS: UI behaviour and one source of truth. Using Playwright against a production build, verify every Inspector control (font, weight, size incl.
decimals, colour picker HEX/RGB/HSV/opacity/recent/document/theme/eyedropper visibility, italic, alignment, char spacing, line spacing, overflow mode) updates the selected
object, the canvas and the export identically; undo/redo for each; Select & Move drag/resize/delete under zoom 50%/100%/200%; font picker search, document fonts first, lazy
previews; no UI redesign (compare with the previous layout); keyboard and accessibility basics.` },
  { key: 'security-perf', prompt: `LENS: security and performance. Hostile inputs: malformed/huge font uploads (TTF/OTF/WOFF/WOFF2 with bad tables, zip-bomb-like WOFF2,
fsType restrictions), malicious PDFs for the content-stream interpreter (deep q nesting, huge strings, recursive XObjects, millions of operators) - must stay bounded and never
hang the tab; no font/PDF data or file names logged; no new network endpoints. Performance: bundle impact (npm run check:bundles against npm start if feasible, or inspect
.next output) - no font files or heavy libs in initial JS of non-editor routes; editor startup not slowed; 100+ page document stays responsive.` },
]
const reviews = await parallel(LENSES.map((l) => () =>
  agent(`${COMMON}
YOUR DIRECTORY: ${MAIN} (read-only review: do NOT commit; you may build and run tests; temporary files only under test-results/ or the scratchpad).
You are an adversarial reviewer of the Edit Text work just implemented (reports: ${JSON.stringify(wave2.map((x) => ({ key: x.key, summary: x.summary, openIssues: x.openIssues })))}).
${l.prompt}
Report only findings you PROVED (evidence), with severity and a concrete fix.`, { label: `review:${l.key}`, phase: 'Review', schema: FINDINGS }).then((r) => (r ? { key: l.key, ...r } : null))
))
const allFindings = reviews.filter(Boolean).flatMap((r) => r.findings.map((f) => ({ lens: r.key, ...f })))
log(`Review findings: ${allFindings.length} (critical ${allFindings.filter((f) => f.severity === 'critical').length}, high ${allFindings.filter((f) => f.severity === 'high').length})`)

phase('Fix')
let fix = null
if (allFindings.length) {
  fix = await agent(`${COMMON}
YOUR DIRECTORY: ${MAIN} (branch claude/inspiring-galileo-9g9wm8). Fix the review findings below. For each: reproduce first, then fix the root cause, add a regression test,
and mark it fixed / not reproducible / deferred (with reason). Critical and high MUST be fixed. Leave the tree green and commit.
Findings (JSON): ${JSON.stringify(allFindings, null, 1)}`, { label: 'fix:review', phase: 'Fix', schema: RESULT })
}

phase('Verify')
const FINAL = {
  type: 'object',
  properties: {
    checks: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, result: { type: 'string' } }, required: ['name', 'result'] } },
    report: {
      type: 'object',
      properties: {
        architecture: { type: 'string' }, fontDetection: { type: 'string' }, embeddedSubset: { type: 'string' }, familiesAdded: { type: 'string' },
        customFonts: { type: 'string' }, weightSizeStyle: { type: 'string' }, colorDetection: { type: 'string' }, paletteAndPicker: { type: 'string' },
        arabicRtl: { type: 'string' }, exportTests: { type: 'string' }, fallbackCases: { type: 'string' }, engineLimits: { type: 'string' },
      },
      required: ['architecture', 'fontDetection', 'embeddedSubset', 'familiesAdded', 'customFonts', 'weightSizeStyle', 'colorDetection', 'paletteAndPicker', 'arabicRtl', 'exportTests', 'fallbackCases', 'engineLimits'],
    },
    readyToDeploy: { type: 'boolean' },
    blockers: { type: 'array', items: { type: 'string' } },
  },
  required: ['checks', 'report', 'readyToDeploy', 'blockers'],
}
const final = await agent(`${COMMON}
YOUR DIRECTORY: ${MAIN}. FINAL VERIFICATION (do not add features; you may fix trivial breakages and commit). Run and report exact results: npm run typecheck, npm run lint,
all unit tests, npm audit --omit=dev (report only), npm run build (PowerShell), then Playwright: tests/e2e/editor-text-matrix.spec.ts and every editor*.spec.ts,
document-session, page-tools, seo, api, and base-path with NEXT_PUBLIC_BASE_PATH=/pdf-nova build if time allows (a root build is enough for the editor specs). Open a few exported
PDFs from the matrix run yourself (pdf.js) and confirm font/size/colour/position and old-text removal. Then fill the owner's final report fields concisely and honestly
(numbers, statuses; say what still falls back and why). readyToDeploy=true only if all checks pass.
Context - integration reports: ${JSON.stringify(wave2.map((x) => ({ key: x.key, summary: x.summary, openIssues: x.openIssues })))}
Fix report: ${JSON.stringify(fix && { summary: fix.summary, openIssues: fix.openIssues, deviations: fix.deviations })}`,
  { label: 'verify:final', phase: 'Verify', schema: FINAL })

return { wave1: w1ok, merge, wave2, findings: allFindings, fix, final }
