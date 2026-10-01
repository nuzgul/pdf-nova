# Tool status

_Last audit: 2026-10-01 · source of truth: `src/features/tools/registry/*.ts`_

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

| Tool              | Status | Local/Cloud | Library/Provider                                            | Tests                                                                                                                 | Known limitation                                                                                                                                                                                                |
| ----------------- | ------ | ----------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PDF to Word       | 🟡     | Local       | pdf.js text + operator list, `docx`                         | e2e `pdf-to-word.spec` (3): DOCX unzipped, headings/paragraphs/lists/bold/images/page breaks checked; opens in Writer | Tables, text colour, multi-column layout and exact positions are not reproduced. Scans need OCR first (detected). A cloud "high fidelity" engine appears when a PDF→DOCX provider (CloudConvert) is configured. |
| Word to PDF       | ☁      | Cloud       | LibreOffice (`LIBREOFFICE_PATH`), Gotenberg or CloudConvert | Integration `libreoffice.test` (6), e2e `word-to-pdf.spec` (2) — **with LibreOffice**                                 | Needs a server with LibreOffice (not serverless). Fonts missing on the server are substituted. Gotenberg/CloudConvert paths untested (no credentials).                                                          |
| Excel to PDF      | ☁      | Cloud       | same as Word to PDF                                         | Integration `libreoffice.test` (xlsx → PDF text checked)                                                              | As above.                                                                                                                                                                                                       |
| PowerPoint to PDF | ☁      | Cloud       | same as Word to PDF                                         | Integration `libreoffice.test` (pptx → PDF text checked)                                                              | As above.                                                                                                                                                                                                       |
| HTML to PDF       | ☁      | Cloud       | Gotenberg or CloudConvert                                   | API contract only                                                                                                     | Not tested against a real provider. LibreOffice path deliberately excluded (remote resources).                                                                                                                  |
| PDF to Excel      | ☁      | Cloud       | CloudConvert                                                | API contract only                                                                                                     | Not tested against the real provider.                                                                                                                                                                           |
| PDF to PowerPoint | ☁      | Cloud       | CloudConvert                                                | API contract only                                                                                                     | Not tested against the real provider.                                                                                                                                                                           |
| PDF to PDF/A      | ☁      | Cloud       | Gotenberg                                                   | API contract only                                                                                                     | Not tested against the real provider.                                                                                                                                                                           |
| PDF to JPG / PNG  | ✅     | Local       | pdf.js (with self-hosted WASM decoders)                     | e2e `convert-stamp.spec` (2), `pdf-assets.spec`                                                                       | Capped at ~36 MP per page (browser canvas limit).                                                                                                                                                               |
| Image to PDF      | ✅     | Local       | pdf-lib                                                     | e2e `convert-stamp.spec` (2): rotation, fit/fill                                                                      | JPG and PNG are embedded as-is (JPEG EXIF rotation applied); WebP/GIF/BMP are re-encoded to PNG (GIF: first frame).                                                                                             |
| PDF to Text       | ✅     | Local       | pdf.js                                                      | e2e `page-tools.spec`, unit `text`                                                                                    | Scans have no text (links to OCR).                                                                                                                                                                              |
| OCR PDF           | ✅     | Local       | tesseract.js 7 (LSTM, WASM), self-hosted models             | e2e `ocr.spec` (8): EN/FR/ES/DE/IT/AR recall ≥ 0.8 on screen **and** in the PDF text layer; mixed PDFs; JPX scans     | Up to 3 languages per run; ~2–6 s per page; handwriting not supported. First use downloads the language model (2–12 MB, then cached).                                                                           |
| Searchable PDF    | ✅     | Local       | same as OCR PDF                                             | as above                                                                                                              | as above                                                                                                                                                                                                        |
| Scan to PDF       | 🟡     | Local       | Camera/canvas + pdf-lib                                     | `new-tools.spec`: imported photo and simulated camera output                                                          | Manual crop only; no perspective correction; physical-device camera coverage remains.                                                                                                                           |

## Edit, sign, annotate

| Tool                        | Status | Local/Cloud  | Library/Provider                               | Tests                                                                                                          | Known limitation                                                                                                                                                                                                   |
| --------------------------- | ------ | ------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PDF Editor / Edit PDF       | 🟡     | Local        | pdf-lib (edits), pdf.js (render)               | e2e `editor.spec` (2), unit `edit.test` (rotated pages, links, isolation)                                      | Existing text is **replaced by covering it** (white-out + new text); the original stays in the file underneath. Added text uses standard fonts (Latin/WinAnsi only, no Arabic/CJK). No reflow of paragraphs.       |
| Whiteout                    | 🟡     | Local        | editor tool                                    | e2e `editor.spec` (used by text replace)                                                                       | Covers only — clearly labelled as not a redaction.                                                                                                                                                                 |
| Add links                   | ✅     | Local        | editor tool (/Link annotations)                | e2e `editor.spec`, unit `edit.test` (URL/email/page; `javascript:` rejected)                                   | http/https/mailto/tel and internal pages only (by design).                                                                                                                                                         |
| Annotate PDF                | 🟡     | Local        | editor tools                                   | e2e `editor.spec` (highlight + comment annotation)                                                             | Highlights/shapes/ink are drawn into the page (not editable annotation objects in other readers); comments are real /Text annotations.                                                                             |
| Sign PDF                    | 🟡     | Local        | editor + signature dialog                      | e2e `editor.spec` (draw, place, date, saved signature)                                                         | Simple electronic signature (image). Certificate-based (PAdES) signing needs `SIGNING_SERVICE_URL` — not implemented.                                                                                              |
| Add Page Numbers (+ header) | ✅     | Local        | pdf-lib                                        | e2e `convert-stamp.spec`                                                                                       | Original mode keeps standard fonts; Header & Footer adds independent zones and embeddable fonts (see audit).                                                                                                       |
| Watermark PDF               | 🟡     | Local        | pdf-lib                                        | e2e `convert-stamp.spec`                                                                                       | Text watermark only (no image watermark yet).                                                                                                                                                                      |
| Fill PDF Form               | 🟡     | Local        | pdf-lib AcroForm (worker), pdf.js live preview | Unit `pdf/forms.test` (5: every field type, read-only, rotated widgets, flatten, limits); e2e `forms.spec` (3) | Answers are written in Helvetica: Latin (Windows-1252) only — other scripts are refused with a message. XFA-only forms not supported (hybrid XFA is removed so AcroForm values show). Signature fields → Sign PDF. |
| PDF Form Builder            | 🟡     | Local / Free | pdf-lib AcroForms + shared PageStage           | `new-tools.test`, `new-tools.spec`: four field types, geometry, history, reopened and filled output            | Adds fields only; Latin-compatible values; no XFA or certificate signing.                                                                                                                                          |

### Editor capability audit — 2026-09-30

These results apply to the existing browser editor, not an in-place PDF content editor.
`editor-practical.spec.ts` adds 17 production-browser scenarios; downloaded PDFs are reopened by
pdf.js/pdf-lib and checked for rendered pixels, text coordinates, font names, opacity, annotations
and image alpha. `editor.spec.ts` keeps four earlier editor/sign/annotation regressions.

| Capability                | Verified behavior                                                                                                                                                  | Remaining limits                                                                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add Text                  | Font family, size, bold/italic, alignment, color, opacity, letter/line spacing; live inspector synchronization; export text and coordinates                        | Three standard PDF font families, Latin/WinAnsi only; no Arabic/CJK font embedding                                                                                                                                                                               |
| Existing text replacement | Times Bold Italic, RGB color, exact size and baseline retained in a real replacement fixture; mixed-style runs kept separate                                       | White cover + new text; original remains extractable. Custom embedded font reuse is not implemented; named family/style fallback is disclosed. Complex paint, kerning, nonhorizontal text, paragraph alignment/reflow and colored backgrounds are not guaranteed |
| Highlight                 | Color, opacity, drag, resize, deletion, history and rendered export                                                                                                | Painted page content, not a native editable highlight annotation in other readers                                                                                                                                                                                |
| Draw                      | Color, width, opacity, direct move/resize, history, delete and rendered export; animation-frame updates and bounded point data                                     | Delete removes a whole stroke; no point eraser or pressure-sensitive width                                                                                                                                                                                       |
| Rectangle / Ellipse       | Fill, transparent no-fill, stroke, width, opacity, drag/resize/rotation, history and rendered export                                                               | Paints onto the page; no object recovery on reopening in PDF NOW                                                                                                                                                                                                 |
| Line / Arrow              | Color, width, opacity, move and endpoint resizing, history and rendered export                                                                                     | Endpoint manipulation determines angle; no separate rotation field                                                                                                                                                                                               |
| Image                     | PNG file picker, transparency, preview, direct drag, proportional sizing, rotation, opacity, duplicate/delete/history, PDF image alpha                             | No image drop onto the page or crop editor; image insertion retains the existing file-picker workflow                                                                                                                                                            |
| Signature / Date          | Draw/place/saved-signature/date regressions, transformed signature opacity and rendered export                                                                     | Simple image signature, not certificate signing                                                                                                                                                                                                                  |
| Link / Comment            | Immediate default target/comment settings, property editing, movement, link resizing, deletion/history and actual PDF annotations                                  | Comment icon size is reader-controlled; links are rectangular areas                                                                                                                                                                                              |
| Whiteout                  | Cover color, movement/resize/rotation, history and rendered export                                                                                                 | Visual cover only, never secure redaction                                                                                                                                                                                                                        |
| Redact toolbar            | Exports current edits locally, hands the PDF to the existing Redact workspace, then verifies permanent redaction output                                            | Separate workspace; redacted pages rasterize and its documented preservation limits apply                                                                                                                                                                        |
| Shared manipulation       | Direct dragging without changing tool, handle resizing, relevant rotation, keyboard nudges/delete/undo/redo, Esc cancellation; tested at multiple zooms            | Existing arbitrary PDF images/vectors are not imported as independently editable objects                                                                                                                                                                         |
| Workspace                 | 244–252px inspector with its own scroll, narrow page rail, session-persistent desktop sidebar toggle, overflow arrows and subtle reduced-motion-aware toolbar peek | Manual zoom/fit-width remains; no forced auto-zoom when selecting objects                                                                                                                                                                                        |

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
| Protect PDF | ✅     | Local       | qpdf 12 (WASM, dedicated worker)                   | Unit `qpdf/security.test` (6, real qpdf); e2e `security.spec` (reader must enter password; permissions checked with pdf.js)                                                                                                                                         | AES-256 only (by design). Permission restrictions are honoured by most apps but are not enforceable by encryption alone (stated in the UI).                                                                                               |
| Unlock PDF  | ✅     | Local       | qpdf 12 (WASM)                                     | Unit `qpdf/security.test`; e2e `security.spec` (wrong password, owner password required for restricted files, unencrypted input)                                                                                                                                    | Correct password only; lifting printing/copying/editing restrictions needs the owner password (no bypass, no cracking).                                                                                                                   |
| Repair PDF  | 🟡     | Local       | pdf-lib (sequential object parser), own diagnosis  | Unit `pdf/repair.test` (6: wrong offsets, cut-off classic + object-stream files, junk header, lost page list, unrecoverable); e2e `repair.spec` (2, output re-read by strict pdf-lib and pdf.js). Also beat native qpdf on 90–97 % truncations of a LibreOffice PDF | Missing content can’t be recreated. If the page list is lost, pages are recovered in file order and bookmarks/forms are dropped. Damaged content streams inside a page are not rewritten.                                                 |
| Redact PDF  | ✅     | Local       | pdf.js (render + text geometry), pdf-lib (rebuild) | Unit `redact/find.test` (6), `pdf/redact.test` (3); e2e `redact.spec` (2): text gone from redacted page and file bytes, pixels black under marks, untouched pages keep text, leftover-term warning                                                                  | Redacted pages become images (their other text is no longer selectable; OCR PDF can restore searchability). Search needs a text layer (draw boxes on scans). Bookmarks, attachments, forms and scripts are dropped from the whole output. |

## AI (need `ANTHROPIC_API_KEY`; Pro)

| Tool            | Status | Local/Cloud      | Library/Provider                  | Tests                                    | Known limitation                                                                       |
| --------------- | ------ | ---------------- | --------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------- |
| Ask PDF         | ☁      | Text sent to API | Anthropic API, per-page citations | API contract; UI with a mocked `/api/ai` | Not run against the live API here. Scans need OCR first (only extracted text is sent). |
| Ask Across PDFs | ☁      | Text sent to API | Anthropic API                     | as above                                 | Up to 5 PDFs.                                                                          |
| Summarize PDF   | ☁      | Text sent to API | Anthropic API                     | as above                                 | Long documents are rejected rather than silently truncated.                            |
| AI Study Guide  | ☁      | Text sent to API | Anthropic API                     | as above                                 | —                                                                                      |
| Translate PDF   | 🔴     | —                | —                                 | —                                        | Not built.                                                                             |

## Other requested tools

| Tool                       | Status | Notes                                                                                             |
| -------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| Compare PDF                | 🟡     | Local / Free; tested word differences and JSON report. Text only, aligned by page number.         |
| Create PDF (templates)     | 🟡     | Local; five basic layouts, pagination, invoice totals, font embedding and reopened output tested. |
| Extract images             | 🔴     | The PDF to Word image extractor (`lib/convert/pdf-to-docx.ts`) can be reused.                     |
| Tables / receipts to CSV   | 🔴     | Not started.                                                                                      |
| Read aloud                 | 🔴     | Not started (Web Speech API would keep it local).                                                 |
| Web page to PDF            | 🔴     | Needs a sandboxed server renderer (SSRF-safe); not started.                                       |
| Cloud storage integrations | 🔴     | Not started. The Files page shows "not set up" honestly; no OAuth code exists.                    |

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
