# Tool status

_Last audit: 2026-10-02 (Claude, live-server deployment + Gotenberg verification) · source of truth: `src/features/tools/registry/*.ts`_

| Icon | Meaning                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------- |
| ✅   | **Implemented and tested.** Real output verified by an automated test (the file is re-opened and checked). |
| 🟡   | **Working with a limitation.** Real output is tested, but a known gap matters to users (listed).           |
| ☁    | **Provider dependent.** Integration code exists; provider configuration and visitor access are required.   |
| 🔴   | **Not working yet.** Not implemented; the page shows an honest "not available yet" state and is noindex.   |

Local = runs in the browser (Web Worker / WASM), nothing uploaded. Cloud = the file is sent to `/api/*`.
Every local PDF output is re-opened by pdf-lib in the worker before download (`OUTPUT_INVALID` otherwise), and
every long task has progress and Cancel (the worker is terminated).

These statuses describe implementation, not a blanket production certification. Pro provider tools remain
unavailable when all visitors are Free; setting a key alone does not enable accounts or upgrades.
Cloud workspaces now forward cancellation to requests, but live provider cancellation and non-PDF outputs
remain unverified. OCR startup failure/cancellation recovery passes production browser tests.

## Cloud drives: open from / save to Google Drive, Dropbox, OneDrive + SharePoint — 2026-10-15

☁ **Provider dependent, not verified with real accounts.** "Or open from" under every tool's file picker, "Save to"
on every shared result card, Connect/Disconnect on `/account`. Browser ↔ drive only (nothing reaches our server),
tokens in tab memory only, provider code and SDKs load on first click. Each drive appears only when its public ids
are set (`GOOGLE_DRIVE_CLIENT_ID` + `GOOGLE_PICKER_API_KEY` + `GOOGLE_CLOUD_PROJECT_NUMBER`, `DROPBOX_APP_KEY`,
`MICROSOFT_DRIVE_CLIENT_ID`); none are set yet, so the live site shows nothing. Owner setup and limits:
`docs/CLOUD_DRIVES.md`.

| Drive                                  | Status | Import                                                  | Save                                                  | Tests                                                                                                                                                 |
| -------------------------------------- | ------ | ------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Google Drive                           | ☁      | Identity Services token (`drive.file`) + Google Picker  | Drive API multipart (≤ 5 MB) / resumable              | Unit (multipart, resumable, revoke); e2e with the GIS + Picker scripts and Drive API stubbed: import → Merge → save, uploaded bytes and token checked |
| Dropbox                                | ☁      | Chooser (direct links)                                  | PKCE token → `/2/files/upload`, sessions above 150 MB | Unit (header escaping, 64 MB session chunks, blocked pop-up); e2e with the Chooser, OAuth and upload stubbed; account Connect/Disconnect (revoke)     |
| OneDrive (personal, work) + SharePoint | ☁      | PKCE sign-in + File Picker v8 (iframe) + Graph download | Graph PUT (≤ 4 MB) / upload session (10 MiB chunks)   | Unit (refresh tokens per resource, 320 KiB-aligned chunks, no token on upload URL); e2e with sign-in, picker protocol and Graph stubbed               |

Unconfigured build: no buttons, CSP and `Cross-Origin-Opener-Policy: same-origin` unchanged (e2e). Not done: save
from the non-`ResultCard` outputs (AI, Compare, Extract images, PDF to CSV/Text, Read aloud, Translate, Form builder),
folder choice when saving.

## Four more local tools — 2026-10-14

Extract Images from PDF, PDF to CSV, Read PDF Aloud and the image option of Watermark PDF. All Free and in the
browser (nothing is uploaded); verified against a production build in Chrome. New workspaces are lazy chunks
(`npm run check:bundles`: 33 routes OK). Not built on purpose: Web page to PDF (a server-side URL fetch is an SSRF
risk) and cloud-drive import.

| Tool                        | Status | Library                                                                                               | Tests                                                                                                                                                                                                                                                                                                                                                                                             | Known limitation                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Extract Images from PDF     | ✅     | pdf-lib (scan, untouched JPEG bytes), pdf.js 6 (decoding, WASM for JPEG 2000 / JBIG2), own PNG writer | Unit `extract-images` (12: JPEG byte-identical, soft-mask alpha exact, CMYK, indexed, 1-bit, stencil, form XObject, dedupe, caps, cancel, encrypted fallback) and `png` (5, read back by a real decoder). E2e `extract-images.spec` (4, Chrome: ZIP and single download, JPEG bytes equal the embedded file, alpha / CMYK / indexed / 1-bit pixels, JPEG 2000 scan) and `local-tools.mobile.spec` | Plain RGB or grey JPEGs are saved unchanged; everything else becomes PNG (CMYK is converted to RGB the way pdf.js shows it). Inline images, vector art and pictures inside patterns or annotations are not extracted. Pictures over 80 MP are skipped and decoding stops at about 600 MB of output. Files encrypted without an open password fall back to all-PNG.                              |
| PDF to CSV                  | 🟡     | pdf.js text positions, own CSV writer                                                                 | Unit `csv` (9: RFC 4180 quoting round trip, BOM, semicolons, decimal comma, formula guard, tables split at vertical gaps). E2e `pdf-to-csv.spec` (4: tables listed, preview, downloaded bytes with BOM and quoting, ZIP names, per-page mode, scan → OCR) and `local-tools.mobile.spec`                                                                                                           | Same detection as PDF to Excel (columns from text alignment; no borders or merged cells) plus a gap rule (2.6 × font size) to separate stacked tables. A table that continues on the next page comes out as one table per page. Scans and receipt photos need OCR PDF first. Numbers are normalised by default (currency symbols and parentheses dropped; switch off to keep the printed text). |
| Read PDF Aloud              | 🟡     | pdf.js text, the browser's `speechSynthesis`                                                          | Unit `speech` (12: sentence splitting, hyphens, headings, list items, long-sentence chunking, player queue / pause / skip / speed / voice / cancel / error). E2e `read-aloud.spec` (6) with the speech engine **stubbed**: it asserts utterances, queueing, voice / speed / language, pause and resume, page jumps and highlighting. Real audio is not asserted                                   | Needs voices on the device (honest message when there are none). Voices marked online may send each sentence to the browser vendor. Pause cancels and re-reads the current sentence. Reading order is the PDF text order (multi-column pages can interleave). Scans need OCR.                                                                                                                   |
| Watermark PDF, image option | ✅     | pdf-lib                                                                                               | Unit `watermark-image` (8) and e2e `watermark-image.spec` (6) check **rendered pixels**: centre, corner, 90° rotation, tiling, opacity, PNG transparency, JPEG, pages with `/Rotate`                                                                                                                                                                                                              | PNG and JPG marks (other types are converted to PNG in the browser). Size is a share of the page width; the tile spacing is fixed at 1.5 × the mark.                                                                                                                                                                                                                                            |

## Edit Text release 2 — 2026-10-14 (branch `claude/edit-text-release-2`, not deployed)

- **S26 real removal (owner-approved):** saving a replaced paragraph now removes its original glyphs from the
  page's own content stream (`src/lib/pdf/remove-text.ts`). Shows partly inside are split (removed glyphs become TJ
  adjustments of their exact advance); `'`/`"` keep their line move and Tw/Tc; the page gets a new stream (shared
  streams untouched, the old one deleted when unused); every rewrite is re-interpreted and must keep every other
  glyph's code and position, else the page is restored. Fallback to the cover, labelled "Covered, original kept
  underneath" with the reason (Inspector, notice, post-save report): text in form XObjects, clipping text (Tr ≥ 4),
  vertical or unreadable fonts, fonts without /Widths, truncated pages. Tests: unit `remove-export.test` (7: every
  upright fixture paragraph removed — gone from pdf.js text, all other text present, 0 pixels changed outside the
  edit, verify-export clean, old text absent from every stream; TJ split; Tj/TJ/'/" pen positions; shared
  stream; clip and form fallbacks); e2e `editor-paragraphs.spec` (removal + labelled form fallback),
  `editor-practical.spec`. Preview still shows the cover until saved (no base re-render).
- **S21 overflow modes** ("When text is longer" in the Inspector): **Auto** (default for lifted text: keeps the
  original box, shrinks longer text to ≥ 60 % of its size, never narrows glyphs, past that it runs below the box),
  **Fit** (shrinks to ≥ 60 %, then narrows with Tz to ≥ 50 % to stay inside), **Expand** (no automatic wrapping; the
  box widens from its aligned edge), **Wrap** (fixed width, the box grows down; new text boxes). One pure
  `fitText()` (`editor-model.ts`) feeds the SVG preview, the PDF writer and the saved-PDF check; a size change
  scales the kept box. Fit/Auto boxes get height handles. Tests: unit `overflow.test` (7, exports reopened:
  pdf.js size and Tz equal the fitted values, verify-export clean); e2e `editor-paragraphs.spec` (Auto shrink,
  preview font-size = Inspector value = saved size, inside the original box; Wrap; undo).
- **S23 Arabic / right-to-left on save:** lines with RTL characters are cut into Unicode bidi runs in visual
  order (`src/lib/pdf/bidi.ts`, bidi-js 1.0.3 MIT, loaded only when RTL text is exported) and each run is shaped
  separately; Arabic fonts (Noto Naskh / Noto Sans Arabic in the library) are measured and embedded with
  `ccmp` off, so no dot marks without Unicode (pdf.js used to extract U+0005). Preview: SVG `direction="rtl"`
  anchored at the same left edge; textarea `dir="auto"`. Tests: unit `rtl-export.test` (3: the Arabic fixture's
  lines rewritten in the same font land on the original origins, < 2 % pixels differ in the box, 0 outside;
  extraction in reading order, no control characters; new mixed "الإجمالي: 1,250.00 EUR" matches a
  piece-by-piece visual-order reference < 1 % while a naive draw differs > 3 %), `font-library.test` Arabic
  ToUnicode (was an expected failure); e2e `editor-rtl.spec`. Not done: vocalised Arabic mark placement (GPOS
  offsets dropped by pdf-lib), word spacing/justify inside RTL lines, the saved-PDF check still skips RTL lines.
- **S22 rotated text:** text at any angle is now detected (mirrored or skewed text is still skipped), grouped
  per angle, offered with a rotated hit area, lifted with the rotation on the cover and the text (the box is
  shifted so turning about its own centre lands every glyph where the paragraph's frame put it), written at
  that angle and removed from the content like upright text. Tests: unit `rotated-export.test` (2: the rotated
  fixture's 90° and 30° lines rewritten in their own font at the original origin ±0.5 pt and angle ±0.05°,
  originals no longer extractable, verify-export checks them, 0 pixels changed outside the turned boxes); e2e
  `editor-rotated.spec` (30° text at 125 % zoom, saved angle/origin/size).
- **S14 exact-font preview (verified):** an EXACT replacement is previewed (SVG text and the typing textarea) in
  the face pdf.js loaded for the embedded font (CSS family = pdf.js loaded name; pdf.js adds Unicode entries
  to its cmap for glyphs with a unique Unicode). e2e `editor-exact-font.spec`: an unchanged lift of a Pacifico
  subset correlates 0.87 with the canvas render at 4×4-block level against 0.55 for Helvetica in the same place.
  Limit: glyphs pdf.js keeps only in its private-use range fall back to the next face in the preview (the
  export still writes the original codes).

## Live-server deployment, Gotenberg verified — 2026-10-02

- **Deployment kit:** `Dockerfile` (Next.js standalone, non-root, read-only), `compose.yml` (app +
  Gotenberg 8.37 on an internal network + Caddy HTTPS), `deploy/production.env.example`. Guide:
  [DEPLOY.md](./DEPLOY.md).
- **Verified through the Docker stack** (Caddy → app → Gotenberg, `docker compose up -d --build`):
  - Word, Excel, PowerPoint and HTML → PDF: output re-read for text and page count.
  - PDF → PDF/A: veraPDF **PASS PDF/A-2b**.
  - HTML: scripts did not run, and remote, private-network and `file://` resources were not loaded.
  - The converter cannot reach the internet.
  - Full browser suite: 118 passed / 3 skipped with `ANONYMOUS_PLAN=pro`, and 117 passed / 4 skipped
    with `free`. Skips: Translate ×2 (needs an AI key), PDF/A conversion on Free (Pro), plus one
    plan-dependent SEO check.
- **Fixed:**
  - Changing `.env` and rebuilding reused the cached site build. The plan and tool list stayed stale:
    PDF/A was offered on Free and then refused with 402. `BUILD_SETTINGS` now invalidates the cache.
  - `deploy/compose.gotenberg.yml` published a port on an internal network, which is unreachable.
  - Gotenberg receives a fixed file name instead of the user's.
- **Still provider-dependent (☁):** these tools work only on a deployment that runs the converter.
  PDF/A is Free since 2026-10-03 (owner's decision), so it works wherever Gotenberg runs. HTTPS for a real domain is untested
  (no public domain here).

## Dev-server sweep, editor moves, Office → PDF on any OS — 2026-10-01 (later)

- **Whole suite run against `next dev`** (what contributors run locally), not only production builds.
  It found four real bugs, now fixed: a photo picked on Scan to PDF before the page became interactive
  was lost (now picked up on mount, and Start camera stays disabled until it can work); files handed
  from the homepage to a tool were lost when React re-ran the effect (taken only by the run that uses
  them); results were listed twice in Files (one File object per result). Remaining dev-only artifact:
  the social-image test compares against the canonical origin, so set `NEXT_PUBLIC_SITE_URL` to the dev
  port when running it there.
- **Editor:** existing text can now also be dragged in **Select & Move** (mouse/pen; touch still
  scrolls; drawn objects stay on top; a double click edits). A text box being edited has a grip to move
  it without leaving the text. A single edited line grows along its line up to the page margin or the
  next text instead of wrapping at its old width; paragraphs keep their width. Tests: e2e
  `editor-paragraphs.spec` (4).
- **Word / Excel / PowerPoint → PDF** work with LibreOffice on Linux, macOS and Windows:
  `LIBREOFFICE_PATH=auto` finds a standard install; timeouts stop the process tree on Windows
  (`taskkill`) and the process group elsewhere; the child gets SystemRoot/TEMP on Windows and never app
  secrets. Verified on Linux through the UI on `next dev`; the Windows paths are unit-tested only.
  Unavailable tool pages list the exact setup steps in development. **HTML → PDF stays Gotenberg-only:**
  LibreOffice fetched a linked stylesheet and embedded server-local images even with the hardened profile.
- Repeated full runs on `next dev` then failed in a different tool each time (Split ranges, Create PDF
  content, Unlock): input typed or picked into server-rendered controls before hydration never reached
  state. **Tool workspaces now render in the browser only** (`ssr: false`, skeleton until interactive);
  heading, how-to and FAQ stay server-rendered. The qpdf worker no longer hangs when a WASM instance
  cannot be created (error surfaced), runs one command at a time, and is restarted after 2 minutes of
  silence. Final checks: unit **214** (with `LIBREOFFICE_PATH=auto`); browser **115 passed, 2 skipped**
  on both `next dev` and a production build (Translate needs an AI build); **30 bundle checks** pass.

## Office conversions on the device and Translate — 2026-10-01

**45 tools: 35 run in the browser, 10 need a provider, none unbuilt.** New in this round:

- **PDF to Excel — 🟡 Local.** Text runs → lines → cells; table regions are split into columns by
  x-interval, numbers become numeric cells (thousands separators, bracket negatives, currency, European
  format, percent; codes, dates and phone numbers stay text). Workbook written with fflate and re-opened
  before saving; "sheet per page" or "one sheet". Limits: merged cells, borders and colours are not copied;
  scans need OCR first (detected). Tests: unit `pdf-tables` (5), `xlsx` (3, incl. LibreOffice opens the
  workbook and reads the values); e2e `pdf-to-excel.spec` (3).
- **PDF to PowerPoint — 🟡 Local.** One slide per page. Each page is rendered with and without its text
  operators (pdf.js `operationsFilter`); the difference gives every run's colour and the text-free render
  becomes the slide background. Text returns as text boxes with original size, weight, italics (also
  synthetic slants), colour, rotation and position; lines sharing an edge and pitch become one box with a
  paragraph per line. "Exact look" keeps pages as pictures. PPTX written with fflate (no new dependency).
  Verified: OOXML schema validator and python-pptx open the output; LibreOffice round trip of a python-pptx
  deck (title slide, bullets + photo, native chart) compared side by side with the source. Limits: pictures,
  shapes and charts stay one background picture (not editable objects); embedded fonts are replaced by the
  closest Office font; slides take the first page's size; reading the render's operator list uses a pdf.js
  internal (`_intentStates`) — if it disappears the page is kept as a picture, and the e2e test fails.
  Tests: unit `pptx` (4, incl. LibreOffice opens the deck and places text), `slide-layout` (5);
  e2e `pdf-to-powerpoint.spec` (2: text lifted with colour/bold/rotation, background has no text but keeps
  the drawing, letterboxed portrait page, picture-only page reported; exact-look mode).
- **Translate PDF — ☁ (needs `ANTHROPIC_API_KEY`; Pro).** Paragraphs, headings and list items are rebuilt
  in the browser (the PDF→Word structure pass); only that text is sent in batches (≤ 12,000 characters, two
  at a time) to `POST /api/ai/translate`, which asks Claude for page-aligned JSON (structured outputs) and
  rejects incomplete answers. 45 target languages, automatic source detection, right-to-left output,
  side-by-side review, Word (headings/lists) and text export. A failed batch keeps finished pages and
  "Continue translating" sends only the rest. Tests: unit `translate` (5: validation, prompt, reply
  checking), `translate/markup` (3); e2e `translate.spec` (2, run in a build with an AI key and Pro visitor
  plan; the provider call is replaced at the network boundary). **Not run against the live API here.**
- **Edit PDF text (editor):** existing text is now edited **a paragraph at a time** (lines grouped by style,
  shared edge and even pitch; hyphenated breaks re-joined; list items and sentence-ending short lines start new
  paragraphs) in one re-wrapping box sized to keep the original line breaks. **Press and drag** moves existing
  text without editing it first (one undo step; Escape cancels). The cover now takes the page colour sampled
  around the text. Calibri/Cambria map to the metric-compatible Carlito/Caladea library fonts. Mixed styles in a
  paragraph are edited in its main style (disclosed). Original content still remains under the cover
  (disclosed; Redact removes it). Tests: unit `paragraphs` (4); e2e `editor-paragraphs.spec` (2).
- Homepage: every tool glides left → right under "Explore all 45 tools" (CSS only; pauses on hover/focus;
  still for reduced motion). e2e `home-marquee.spec` (2).
- Shared fixes (PDF to Word benefits too): pdf.js whitespace items no longer bridge column gaps; run size
  ignores slant/condensing; synthetic italics detected; `DejaVu` font names kept intact.

Checks: lint, typecheck, build pass. Unit **211** (203 passed + 8 LibreOffice integration tests that pass
with `LIBREOFFICE_PATH`). Browser suite **113 passed, 2 skipped** (Translate, which needs an AI-configured
build — both pass in that build). **30 bundle checks** pass (new: `/pdf-to-excel`, `/pdf-to-powerpoint`,
`/translate-pdf`).

## Local tool completion — 2026-10-01

Homepage update: the approved architectural design links to existing tool implementations. Its five
workflows are guided routes, not an automatic processing engine. Catalog filters retain unavailable
provider labels; the document preview is illustrative. No tool capability was promoted solely on the
basis of this visual update. See the latest homepage verification in [HANDOFF.md](./HANDOFF.md).
The user's follow-up restores the original marketing menu and pricing comparison, puts the catalog
before workflows and applies stronger card shadows while preserving the red geometric background.

Create PDF, text Compare, Form Builder and Scan to PDF now use the existing lazy workspace/worker
architecture. Compare and Form Builder are **Free** by explicit user decision. Self-hosted
LibreOffice/Gotenberg is the selected backend; AI configuration is deferred. Deployment instructions
are in [SELF_HOSTED_CONVERSION.md](./SELF_HOSTED_CONVERSION.md); no running backend is claimed here.

- Create: five starting layouts, page size, title/body, font library, headings, pagination and invoice
  line totals. Reopened report/invoice output and active-document handoff pass browser tests; blank,
  letter, resume and library-font embedding also have unit output tests. Layouts are deliberately
  simple; no saved-template repository, tax engine or complex-script shaping.
- Compare: original/revised extracted text, word differences, whitespace option and downloadable JSON.
  Actual changed words and report contents pass browser tests. Bounded diff memory and large-section
  fallback have unit tests. Page-number alignment only; no image, formatting or moved-page comparison.
- Form Builder: text, checkbox, dropdown and radio fields; defaults, required flags, options, direct
  move/resize, delete and history. Browser tests reopen all four types, verify widget coordinates and
  reuse the output in Fill PDF Form. Rotated/cropped-page mappings pass unit tests. Adds new fields;
  existing fields are preserved but not editable here. Latin-compatible values; no XFA or certificate
  signature fields. Radio labels must already exist on the source page.
- Scan: camera/photo input, edge crop, contrast, grayscale, rotation/reorder through Image to PDF.
  Simulated-camera capture/export and media-track cleanup pass browser tests. Physical phone cameras
  and perspective correction are not certified; perspective correction is not implemented.
- OCR: a supervisor worker makes initialization cancellable and surfaces model-loading failures.
  Image inputs decode one bitmap at a time. All six languages and recovery after startup failure and
  cancellation pass browser tests, including reopened searchable text layers.

Final checks: lint/typecheck/build pass; **174 unit tests passed, 6 provider skips**. Full production
browser suite: **97 passed, 2 provider skips**; two additional new-workspace mobile tests passed afterward
(**99 browser passes total**). All **27 bundle checks** pass. Imported-photo crop dimensions/grayscale
pixels, simulated-camera export, real AcroForms and generated report/invoice PDFs were reopened/verified.
Earlier dated sections below retain their historical test evidence.

## Document-session and editor extension audit — 2026-09-30

Latest verification: install, lint, typecheck and build passed; 169 unit tests passed (6 provider skips).
Browser suite plus targeted rerun: 91 passed, 2 LibreOffice skips. Four initial failures were resolved
by scoping the tool-search locator and rerunning document-loading waits with one worker; details are
in HANDOFF. Production lazy-bundle checks pass all 23 routes. This does not certify external providers.

| Capability             | Evidence/status                                                                                                                         | Limitations                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Active PDF recovery    | Browser tests restore the original after a dirty refresh, and saved output after tool changes                                           | IndexedDB can be unavailable/full; warning shown; expires on next app startup after 24h                       |
| Unsaved work           | Save & Continue, discard, cancel, dirty close and browser Back tested                                                                   | Working object history is not persisted across refresh; committed PDF is restored                             |
| Close Document         | Recovery record removed and absent after reload; in-flight editor export cancelled                                                      | Opt-in Signature Vault stays until signatures are explicitly deleted                                          |
| Font Library           | Lato/custom TTF browser exports reopened; all 65 bundled font styles embedded and reopened in unit tests                                | 18 added families; Latin subsets; arbitrary fonts, OTF files and complex-script shaping need broader coverage |
| Existing text font     | Original family shown; existing Times Bold Italic/color/baseline regression retained                                                    | Overlay replacement, not content-stream editing; original embedded subsets not reused                         |
| Select & Move          | Selection, multiple-object nudge/delete/undo and reopened text output tested                                                            | Current-page objects only; no persistent groups or group rotate/resize                                        |
| 150-page editing       | First/middle/final-page edits export and reopen; at most 10 thumbnail rows/12 total canvases asserted                                   | Simple generated PDF; not a universal memory guarantee for image-heavy scans                                  |
| Header & Footer        | Six-zone layout/range/first-page unit tests; logo left, text center, saved signature right and page-number footer exported and rendered | Long text can cover page content; user must choose suitable sizes/margins                                     |
| Shared Signature Vault | Existing Sign/Editor dialog and Header/Footer use one repository; saved image reused in output test                                     | Simple image signature, not certificate signing                                                               |

See `tests/e2e/document-session.spec.ts` and `src/lib/pdf/header-footer.test.ts`. These are tested
capabilities, not a blanket Production Ready designation. Existing audit sections below describe earlier
work and should be read together with these additions.

## Organize and optimize

| Tool                | Status | Local/Cloud | Library/Provider             | Tests                                   | Known limitation                                                                                     |
| ------------------- | ------ | ----------- | ---------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Merge PDF           | ✅     | Local       | pdf-lib (worker)             | e2e `merge.spec` (2)                    | Bookmarks of the source files are not carried over. Encrypted files are flagged, not merged.         |
| Split PDF           | ✅     | Local       | pdf-lib                      | e2e `split.spec` (2), unit `split-plan` | —                                                                                                    |
| Extract PDF Pages   | ✅     | Local       | pdf-lib                      | e2e `split.spec`                        | —                                                                                                    |
| Organize PDF        | ✅     | Local       | pdf-lib, pdf.js thumbnails   | e2e `organize.spec`                     | —                                                                                                    |
| Rotate PDF          | ✅     | Local       | pdf-lib                      | e2e `organize.spec` (shared workspace)  | —                                                                                                    |
| Delete PDF Pages    | ✅     | Local       | pdf-lib                      | e2e `organize.spec`                     | —                                                                                                    |
| Remove Blank Pages  | ✅     | Local       | pdf.js render + ink analysis | e2e `page-tools.spec`, unit `ink`       | Heuristic (ink threshold is adjustable); noisy scans may need a higher threshold.                    |
| Compress PDF        | 🟡     | Local       | pdf-lib + canvas re-encoding | e2e `compress.spec`, unit `compress`    | Shrinks images and removes unused objects. Text/vector-only PDFs shrink little (no font subsetting). |
| Crop PDF            | ✅     | Local       | pdf-lib (CropBox)            | e2e `page-tools.spec`                   | Content outside the crop is hidden, not deleted (use Redact to remove content).                      |
| Resize PDF Pages    | ✅     | Local       | pdf-lib                      | e2e `page-tools.spec`                   | —                                                                                                    |
| Remove PDF Metadata | ✅     | Local       | pdf-lib                      | e2e `page-tools.spec`                   | —                                                                                                    |

## Convert

| Tool              | Status | Local/Cloud | Library/Provider                                                            | Tests                                                                                                                   | Known limitation                                                                                                                                                                                                |
| ----------------- | ------ | ----------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF to Word       | 🟡     | Local       | pdf.js text + operator list, `docx`                                         | e2e `pdf-to-word.spec` (3): DOCX unzipped, headings/paragraphs/lists/bold/images/page breaks checked; opens in Writer   | Tables, text colour, multi-column layout and exact positions are not reproduced. Scans need OCR first (detected). A cloud "high fidelity" engine appears when a PDF→DOCX provider (CloudConvert) is configured. |
| Word to PDF       | ☁      | Cloud       | Gotenberg (`compose.yml`), LibreOffice (`LIBREOFFICE_PATH`) or CloudConvert | Integration `libreoffice.test` (6); e2e `word-to-pdf.spec` (2) — **with Gotenberg (Docker stack) and with LibreOffice** | Needs a server running Gotenberg or LibreOffice (not serverless; see DEPLOY.md). Free. Fonts missing on the server are substituted. CloudConvert path untested (no credentials).                                |
| Excel to PDF      | ☁      | Cloud       | same as Word to PDF                                                         | Integration `libreoffice.test`; e2e `server-convert.spec` (Gotenberg: cell values re-read)                              | As above.                                                                                                                                                                                                       |
| PowerPoint to PDF | ☁      | Cloud       | same as Word to PDF                                                         | Integration `libreoffice.test`; e2e `server-convert.spec` (Gotenberg: one page per slide, text re-read)                 | As above.                                                                                                                                                                                                       |
| HTML to PDF       | ☁      | Cloud       | Gotenberg or CloudConvert                                                   | e2e `server-convert.spec` (Gotenberg: text re-read; no scripts, remote or local resources)                              | Self-contained HTML only: remote images/stylesheets and JavaScript are blocked by design. LibreOffice path deliberately excluded (remote resources). CloudConvert path untested.                                |
| PDF to Excel      | 🟡     | Local       | pdf.js text positions, fflate (XLSX writer)                                 | Unit `pdf-tables` (5), `xlsx` (3, LibreOffice opens it); e2e `pdf-to-excel.spec` (3)                                    | Columns come from text alignment; merged cells, borders and colours are not copied. Scans need OCR first. Optional cloud engine with CloudConvert (Pro).                                                        |
| PDF to PowerPoint | 🟡     | Local       | pdf.js (two renders + operator filter), fflate (PPTX writer)                | Unit `pptx` (4), `slide-layout` (5); e2e `pdf-to-powerpoint.spec` (2); schema-validated, LibreOffice round trip         | Text is editable; pictures/shapes/charts stay one background picture. Fonts replaced by the closest Office font. Slides use the first page's size. Optional cloud engine with CloudConvert (Pro).               |
| PDF to PDF/A      | ☁      | Cloud       | Gotenberg                                                                   | e2e `server-convert.spec` (PDF/A-2b XMP + output intent); veraPDF **PASS 2b** on stack output                           | **Free** (since 2026-10-03). Fixed PDF/A-2b target; validate against your archive's rules.                                                                                                                      |
| PDF to JPG / PNG  | ✅     | Local       | pdf.js (with self-hosted WASM decoders)                                     | e2e `convert-stamp.spec` (2), `pdf-assets.spec`                                                                         | Capped at ~36 MP per page (browser canvas limit).                                                                                                                                                               |
| Image to PDF      | ✅     | Local       | pdf-lib                                                                     | e2e `convert-stamp.spec` (2): rotation, fit/fill                                                                        | JPG and PNG are embedded as-is (JPEG EXIF rotation applied); WebP/GIF/BMP are re-encoded to PNG (GIF: first frame).                                                                                             |
| PDF to Text       | ✅     | Local       | pdf.js                                                                      | e2e `page-tools.spec`, unit `text`                                                                                      | Scans have no text (links to OCR).                                                                                                                                                                              |
| OCR PDF           | ✅     | Local       | tesseract.js 7 (LSTM, WASM), self-hosted models                             | e2e `ocr.spec` (8): EN/FR/ES/DE/IT/AR recall ≥ 0.8 on screen **and** in the PDF text layer; mixed PDFs; JPX scans       | Up to 3 languages per run; ~2–6 s per page; handwriting not supported. First use downloads the language model (2–12 MB, then cached).                                                                           |
| Searchable PDF    | ✅     | Local       | same as OCR PDF                                                             | as above                                                                                                                | as above                                                                                                                                                                                                        |
| Scan to PDF       | 🟡     | Local       | Own scanner in a worker (`src/lib/scan`, pure TypeScript): page detection, four-corner flattening, shadow and colour-cast removal, 7 filters, manual corners, multi-page, optional OCR layer; pdf-lib | `scan.spec` + `scan.mobile.spec` read the exported PDF (A4 size, no desk in the corners, shadow evened, ink and stamp kept, no upload); engine units in `src/lib/scan`; photo corpus in `docs/scan-engine/RESULTS.md` | Round 2 (2026-11-22, `docs/scan-engine/RESULTS.md`): deep shadows divided out, a doubtful outline asks for a check, glare / black shadow / out-of-focus said on the page (`scan-quality.spec`). Still: a curled page is flattened with a straight outline (about 2 % corner error, asked to check); an upside-down table or receipt can stay upside down (Rotate button); cream or tinted paper becomes white under Auto (Enhanced colour keeps it); measured on generated photos, real phone photos still to be checked; HEIC only where the browser decodes it |

## Edit, sign, annotate

| Tool                        | Status | Local/Cloud  | Library/Provider                               | Tests                                                                                                          | Known limitation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ------ | ------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF Editor / Edit PDF       | 🟡     | Local        | pdf-lib (edits), pdf.js (render)               | e2e `editor.spec` (2), unit `edit.test` (rotated pages, links, isolation)                                      | Existing text is **removed from the page content on save** and replaced; text in form XObjects/clipping text is covered instead (labelled, original kept underneath). See the Edit Text release 2 entry. **Scanned pages** (live 2026-11-13): lines read by OCR on the device, changed words saved as pixels in the scan's look, old words kept in the picture underneath; e2e `editor-scan.spec` (6) and `editor-scan.mobile.spec` (1), unit `scan-look.test` (35). See docs/EDIT_PDF_PRECISION.md section 11. **Round of 2026-11-22** (sections 12 and 13, `docs/doc-engines/RESULTS.md`): an area of a scan cleared to its rebuilt paper, pictures of a scan moved / replaced / removed (`editor-scan-area.spec` 4, mobile 1, `editor-scan-more.spec` 2), images of a native PDF moved as the same XObject / replaced / removed in the page content (`page-images.test` 46, `page-image-export.test` 6, `editor-page-picture.spec` 2), text inside a picture on a page with real text (`editor-mixed-page.spec` 2), this computer's fonts for letters the subset lacks (Chromium desktop only, `editor-device-fonts.spec`), native text measured on real Chromium PDFs (318 of 319 edits in place, 1 with pixels changed outside its line). Cleared areas and scan edits are pixels over the scan: the content underneath stays in the file (not a redaction). |
| Whiteout                    | 🟡     | Local        | editor tool                                    | e2e `editor.spec` (used by text replace)                                                                       | Covers only — clearly labelled as not a redaction.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Add links                   | ✅     | Local        | editor tool (/Link annotations)                | e2e `editor.spec`, unit `edit.test` (URL/email/page; `javascript:` rejected)                                   | http/https/mailto/tel and internal pages only (by design).                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Annotate PDF                | 🟡     | Local        | editor tools                                   | e2e `editor.spec` (highlight + comment annotation)                                                             | Highlights/shapes/ink are drawn into the page (not editable annotation objects in other readers); comments are real /Text annotations.                                                                                                                                                                                                                                                                                                                                                                          |
| Sign PDF                    | 🟡     | Local        | editor + signature dialog                      | e2e `editor.spec` (draw, place, date, saved signature)                                                         | Simple electronic signature (image). Certificate-based (PAdES) signing needs `SIGNING_SERVICE_URL` — not implemented.                                                                                                                                                                                                                                                                                                                                                                                           |
| Add Page Numbers (+ header) | ✅     | Local        | pdf-lib                                        | e2e `convert-stamp.spec`                                                                                       | Original mode keeps standard fonts; Header & Footer adds independent zones and embeddable fonts (see audit).                                                                                                                                                                                                                                                                                                                                                                                                    |
| Watermark PDF               | ✅     | Local        | pdf-lib                                        | e2e `convert-stamp.spec`, `watermark-image.spec` (pixels)                                                      | Text or image (PNG/JPG) marks; see the 2026-10-14 section.                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Fill PDF Form               | 🟡     | Local        | pdf-lib AcroForm (worker), pdf.js live preview | Unit `pdf/forms.test` (5: every field type, read-only, rotated widgets, flatten, limits); e2e `forms.spec` (3) | Answers are written in Helvetica: Latin (Windows-1252) only — other scripts are refused with a message. XFA-only forms not supported (hybrid XFA is removed so AcroForm values show). Signature fields → Sign PDF.                                                                                                                                                                                                                                                                                              |
| PDF Form Builder            | 🟡     | Local / Free | pdf-lib AcroForms + shared PageStage           | `new-tools.test`, `new-tools.spec`: four field types, geometry, history, reopened and filled output            | Adds fields only; Latin-compatible values; no XFA or certificate signing.                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### Editor capability audit — 2026-09-30

These results apply to the existing browser editor, not an in-place PDF content editor.
`editor-practical.spec.ts` adds 17 production-browser scenarios; downloaded PDFs are reopened by
pdf.js/pdf-lib and checked for rendered pixels, text coordinates, font names, opacity, annotations
and image alpha. `editor.spec.ts` keeps four earlier editor/sign/annotation regressions.

| Capability                | Verified behavior                                                                                                                                                  | Remaining limits                                                                                                                                                                                                                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add Text                  | Font family, size, bold/italic, alignment, color, opacity, letter/line spacing; live inspector synchronization; export text and coordinates                        | Three standard PDF font families, Latin/WinAnsi only; no Arabic/CJK font embedding                                                                                                                                                                                                                        |
| Existing text replacement | Times Bold Italic, RGB color, exact size and baseline retained in a real replacement fixture; mixed-style runs kept separate                                       | Original removed from the page content on save (form XObject/clip text: covered, labelled). Exact font reuse when the subset has the characters; matched/closest fallback is disclosed. Complex paint, kerning, nonhorizontal text, paragraph alignment/reflow and colored backgrounds are not guaranteed |
| Highlight                 | Color, opacity, drag, resize, deletion, history and rendered export                                                                                                | Painted page content, not a native editable highlight annotation in other readers                                                                                                                                                                                                                         |
| Draw                      | Color, width, opacity, direct move/resize, history, delete and rendered export; animation-frame updates and bounded point data                                     | Delete removes a whole stroke; no point eraser or pressure-sensitive width                                                                                                                                                                                                                                |
| Rectangle / Ellipse       | Fill, transparent no-fill, stroke, width, opacity, drag/resize/rotation, history and rendered export                                                               | Paints onto the page; no object recovery on reopening in PDF NOW                                                                                                                                                                                                                                          |
| Line / Arrow              | Color, width, opacity, move and endpoint resizing, history and rendered export                                                                                     | Endpoint manipulation determines angle; no separate rotation field                                                                                                                                                                                                                                        |
| Image                     | PNG file picker, transparency, preview, direct drag, proportional sizing, rotation, opacity, duplicate/delete/history, PDF image alpha                             | No image drop onto the page or crop editor; image insertion retains the existing file-picker workflow                                                                                                                                                                                                     |
| Signature / Date          | Draw/place/saved-signature/date regressions, transformed signature opacity and rendered export                                                                     | Simple image signature, not certificate signing                                                                                                                                                                                                                                                           |
| Link / Comment            | Immediate default target/comment settings, property editing, movement, link resizing, deletion/history and actual PDF annotations                                  | Comment icon size is reader-controlled; links are rectangular areas                                                                                                                                                                                                                                       |
| Whiteout                  | Cover color, movement/resize/rotation, history and rendered export                                                                                                 | Visual cover only, never secure redaction                                                                                                                                                                                                                                                                 |
| Redact toolbar            | Exports current edits locally, hands the PDF to the existing Redact workspace, then verifies permanent redaction output                                            | Separate workspace; redacted pages rasterize and its documented preservation limits apply                                                                                                                                                                                                                 |
| Shared manipulation       | Direct dragging without changing tool, handle resizing, relevant rotation, keyboard nudges/delete/undo/redo, Esc cancellation; tested at multiple zooms            | Existing arbitrary PDF images/vectors are not imported as independently editable objects                                                                                                                                                                                                                  |
| Workspace                 | 244–252px inspector with its own scroll, narrow page rail, session-persistent desktop sidebar toggle, overflow arrows and subtle reduced-motion-aware toolbar peek | Manual zoom/fit-width remains; no forced auto-zoom when selecting objects                                                                                                                                                                                                                                 |

Desktop layout checks cover 1366×768, 1440×900, 1920×1080 and 2560×1440. Mobile text editing/export
and page overflow checks pass. Screenshot inspection covered 1366 and 1920 widths; this is not a new
side-by-side Stitch certification or Core Web Vitals measurement.

Crop, Watermark, Page Numbers, Redact, Compress and local conversion settings were already exposed
before processing and retained their layouts. OCR language/page-mode settings are now visible before
upload, and all six existing language/output tests pass. Provider-only conversion outputs remain
unverified without a configured, entitled provider; fixed-format routes do not invent extra formats.

## Security

| Tool        | Status | Local/Cloud | Library/Provider                                   | Tests                                                                                                                                                                                                                                                               | Known limitation                                                                                                                                                                                                                          |
| ----------- | ------ | ----------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Protect PDF | ✅     | Local       | qpdf 12 (WASM, dedicated worker)                   | Unit `qpdf/security.test` (6, real qpdf); e2e `security.spec` (reader must enter password; permissions checked with pdf.js); Word / Excel / PowerPoint (2026-12-24): `lib/office/encrypt` (Agile AES-256), unit `office/encrypt.test`, e2e "also locks a Word file", opened in real Excel and Word                                                                                                                                         | AES-256 only (by design). Permission restrictions are honoured by most apps but are not enforceable by encryption alone (stated in the UI).                                                                                               |
| Unlock PDF  | ✅     | Local       | qpdf 12 (WASM)                                     | Unit `qpdf/security.test`; e2e `security.spec` (wrong password, owner password required for restricted files, unencrypted input)                                                                                                                                    | Correct password only; lifting printing/copying/editing restrictions needs the owner password (no bypass, no cracking).                                                                                                                   |
| Repair PDF  | 🟡     | Local       | pdf-lib (sequential object parser), own diagnosis  | Unit `pdf/repair.test` (6: wrong offsets, cut-off classic + object-stream files, junk header, lost page list, unrecoverable); e2e `repair.spec` (2, output re-read by strict pdf-lib and pdf.js). Also beat native qpdf on 90–97 % truncations of a LibreOffice PDF | Missing content can’t be recreated. If the page list is lost, pages are recovered in file order and bookmarks/forms are dropped. Damaged content streams inside a page are not rewritten.                                                 |
| Redact PDF  | ✅     | Local       | pdf.js (render + text geometry), pdf-lib (rebuild) | Unit `redact/find.test` (6), `pdf/redact.test` (3); e2e `redact.spec` (2): text gone from redacted page and file bytes, pixels black under marks, untouched pages keep text, leftover-term warning                                                                  | Redacted pages become images (their other text is no longer selectable; OCR PDF can restore searchability). Search needs a text layer (draw boxes on scans). Bookmarks, attachments, forms and scripts are dropped from the whole output. |

## AI (need `GROQ_API_KEY` or `ANTHROPIC_API_KEY`; Pro accounts only — owner, 2026-10-16)

Engine: Claude when `ANTHROPIC_API_KEY` is set (`claude-sonnet-5-5` for Ask/Ask Across/Summarize/Study guide with
native page citations and refusal fallback, `claude-haiku-5-5` for Translate; `AI_MODEL` overrides), otherwise
Groq (`openai/gpt-oss-120b`, strict JSON output; page citations come back in the JSON and are kept only when the
cited page was sent; `GROQ_MODEL` overrides) — owner's choice while AI has no paying users
(`src/services/ai/provider.ts`). Groq's free plan limits tokens per minute: requests above the limit fail as "too
long", short limits are waited out up to twice, so only short documents work on that plan; Translate sends 6,000-
character batches. Pages show these tools when a key is set and accounts are on (or the visitor plan includes them); a
visitor without Pro sees "This tool is part of the PDF NOVA Pro plan" + See plans / Sign in before choosing a file,
and `/api/ai*` answers 402. Rebuild after setting a key (pages are pre-rendered). Unit `requests.test` (Claude
parameters) and `groq.test` (request, citations, limits, engine choice).

| Tool            | Status | Local/Cloud      | Library/Provider                   | Tests                                                                                                                        | Known limitation                                                                        |
| --------------- | ------ | ---------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Ask PDF         | ☁      | Text sent to API | Groq or Claude, per-page citations | Unit `ai`, `requests`; e2e `ai.spec` (question, citation → quoted source, follow-up with history; Free visitor notice + 402) | Scans need OCR first (only extracted text is sent).                                     |
| Ask Across PDFs | ☁      | Text sent to API | Groq or Claude                     | e2e `ai.spec` (two documents sent, citation names the document)                                                              | Up to 5 PDFs.                                                                           |
| Summarize PDF   | ☁      | Text sent to API | Groq or Claude                     | e2e `ai.spec` (result, citation, `.md` download)                                                                             | Long documents are rejected rather than silently truncated.                             |
| AI Study Guide  | ☁      | Text sent to API | Groq or Claude                     | e2e `ai.spec` (as Summarize)                                                                                                 | —                                                                                       |
| Translate PDF   | ☁      | Text sent to API | Groq or Claude, structured JSON    | Unit `translate` (5), `markup` (3), `requests`; e2e `translate.spec` (2) with the provider replaced at the network boundary  | Layout, pictures and tables are not recreated (Word/text export). Scans need OCR first. |

## Other requested tools

| Tool                       | Status | Notes                                                                                             |
| -------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| Compare PDF                | 🟡     | Local / Free; tested word differences and JSON report. Text only, aligned by page number.         |
| Create PDF (templates)     | 🟡     | Local; 48 designs (5 Free + 7 Pro per letter/resume/report/invoice) with sample text in en/fr/es/de/it (ar: English), gallery thumbnails, covers, two columns, tables, meters, callouts, logo/photo, tax/discount invoices; every design rendered and bounds-checked in unit tests. Pro download gated client-side only (`create.templates-pro`). |
| Resume, Invoice & Report Maker | 🟡 | Local; the Create PDF studio (workspace `create`) opened on the Resume, Invoice and Report tabs only: 36 of the 48 designs, same engine, samples and Pro gate. |
| Extract images             | 🔴     | The PDF to Word image extractor (`lib/convert/pdf-to-docx.ts`) can be reused.                     |
| Tables / receipts to CSV   | 🔴     | Not started.                                                                                      |
| Read aloud                 | 🔴     | Not started (Web Speech API would keep it local).                                                 |
| Web page to PDF            | 🔴     | Needs a sandboxed server renderer (SSRF-safe); not started.                                       |
| Cloud drives (import/save) | ☁      | Built 2026-10-15: see the section at the top and `docs/CLOUD_DRIVES.md`. Needs the owner's keys.  |

## Earlier test inventory — 2026-09-30

- `npm test -- --maxWorkers=2`: **165 passed, 6 skipped**. LibreOffice is not installed/configured here;
  skipped integration tests are not a claim about live provider output.
- `npm run test:e2e -- --workers=2`: **80 passed, 2 skipped** across desktop and mobile Chromium against
  a production build (82 total). The two Word-to-PDF tests require LibreOffice. All 21 desktop editor,
  signature and annotation scenarios passed, plus the mobile editor output test.
- Final inspector numeric-precision fix: rebuilt and reran the Add Text output scenario successfully,
  including the `1.25` default line-spacing value.
- Typecheck, lint, production build and `git diff --check` passed. All 23 production bundle checks passed;
  initial `/edit-pdf` JS is 634 KB raw and does not include the lazy PDF engines. No new field CWV claim.
