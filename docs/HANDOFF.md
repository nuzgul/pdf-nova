# Handoff — PDF NOW web

_Last updated: 2026-09-29 · branch `claude/inspiring-galileo-9g9wm8`_

Read this first, then [ARCHITECTURE.md](./ARCHITECTURE.md). Working conventions for Claude Code are in
[`/CLAUDE.md`](../CLAUDE.md). Tool-by-tool status with tests and limitations: [TOOL_STATUS.md](./TOOL_STATUS.md).
Provider setup: [BACKEND_REQUIRED.md](./BACKEND_REQUIRED.md).

## 1. Where things stand

**45 tools: 29 work in the browser, 11 need a provider, 5 not built.** Every working tool is covered by an
end-to-end test that checks the real output file.

| Area                                | State                                                                                                                                                                                                         |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site, SEO, design system, app pages | ✅ Done (earlier phases)                                                                                                                                                                                      |
| Organize / optimize                 | ✅ Merge, split, extract, organize, rotate, delete, remove blank pages, crop, resize, metadata. 🟡 Compress (images only)                                                                                     |
| Convert                             | ✅ PDF→JPG/PNG, image→PDF, PDF→text, **OCR / searchable PDF (6 languages, local)**. 🟡 **PDF→Word (local)**. ☁ Word/Excel/PowerPoint→PDF (**tested with LibreOffice**), HTML→PDF, PDF→Excel/PowerPoint, PDF/A |
| Edit / sign / forms                 | 🟡 **Edit PDF, Annotate, Sign** (one editor), **Fill PDF Form**. ✅ Page numbers + header. 🟡 Watermark (text only)                                                                                           |
| Security                            | ✅ **Protect, Unlock (qpdf WASM), Redact (true removal, verified)**. 🟡 **Repair (local)**                                                                                                                    |
| AI                                  | ☁ Ask PDF, Ask across PDFs, Summarize, Study guide (need `ANTHROPIC_API_KEY`; not run against the live API here)                                                                                              |
| Not built                           | 🔴 Compare, Translate, Scan to PDF (camera), Create PDF (templates), Form builder, Extract images, Tables→CSV, Read aloud, Web→PDF, cloud storage                                                             |

What changed in this round (all local-first, every output re-opened and verified before download, Cancel on every
long task):

- **Reliability fixes:** worker cancel; output validation on every PDF task; pdf.js WASM decoders, CMaps and
  standard fonts are now self-hosted — **JPEG 2000 scans used to render blank** in every preview, PDF→JPG and
  OCR (reproduced by a test first; JBIG2 uses the same WASM loading path but was not separately tested).
- **New/rebuilt tools:** Edit PDF / Annotate / Sign (object editor), OCR (tesseract.js, incl. Arabic text-layer
  order fix), PDF→Word (structure reconstruction + images), LibreOffice provider for Office→PDF (SSRF-hardened,
  process-group timeouts), Protect/Unlock (AES-256; unlock needs the correct password and never lifts restrictions
  without the owner password), Redact (flattened pages, leftover-text check), Fill PDF Form (live preview of the real
  filled file), Repair (diagnosis + rebuild, recovers truncations native qpdf can't).
- **Server-side protect/unlock removed** from `/api/process` (it offered to strip restrictions without a password).

### Routes

| Route                                                                    | Type                    | Notes                                                                             |
| ------------------------------------------------------------------------ | ----------------------- | --------------------------------------------------------------------------------- |
| `/`                                                                      | static                  | Homepage (Stitch homepage)                                                        |
| `/tools`                                                                 | static                  | Directory, grid + list views, client-side filter without shipping tool data as JS |
| `/[tool]` × 45                                                           | static                  | One template; working workspace or honest unavailable state                       |
| `/pricing`                                                               | static                  | Free / Pro / Enterprise from `plans.ts`; billing not open                         |
| `/privacy`                                                               | static                  | Plain-language privacy page (needs legal review)                                  |
| `/dashboard`, `/files`, `/settings`                                      | static + client islands | `noindex`; local session data only                                                |
| `/api/convert`, `/api/process/[op]`, `/api/ai`, `/api/health`            | dynamic (Node)          | `503 NOT_CONFIGURED` without providers; `/api/process` = server OCR/repair only   |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, OG images, icons | static                  | Sitemap lists working tools only                                                  |

## 2. Verification (latest run)

| Check                                 | Result                                                                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`, `npm run lint`   | Clean                                                                                                                  |
| `npm test` (Vitest)                   | 116 passed + 6 LibreOffice integration tests (run with `LIBREOFFICE_PATH=/usr/bin/soffice`: all 6 pass)                |
| `npm run test:e2e` (desktop + mobile) | **57 passed** on a production build with `LIBREOFFICE_PATH` set (Word→PDF specs skip without it)                       |
| `npm run check:bundles`               | OK: no pdf-lib, pdf.js, docx, tesseract or qpdf code in any route's initial JS; each tool loads only its own workspace |
| Lighthouse (earlier run)              | `/`: Perf 96 · A11y 100 · BP 100 · SEO 100 (mobile preset). Not re-run this round.                                     |

Not verified: Gotenberg, CloudConvert and the Anthropic API against real accounts (no credentials here); the AI UI
was exercised with a mocked `/api/ai`.

## 3. Stitch screens

Verification levels: **Compared** = rendered side by side with the Stitch reference and adjusted.
**Structured** = built from the screen's layout and tokens and reviewed against `screen.png`, but not
pixel-compared. **Adapted** = layout kept, invented data replaced with real or honest content. **Functional UI** =
works and follows the design system, layout not compared.

## 3. Stitch screens (36)

Verification levels: **Compared** = rendered side by side with the Stitch reference and adjusted.
**Structured** = built from the screen's layout and tokens and reviewed against `screen.png`, but not
pixel-compared. **Adapted** = layout kept, invented data replaced with real or honest content.

| Screen                                    | Route(s)                                              | Level                                                                                       |
| ----------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| modern_responsive_web_homepage            | `/`                                                   | Compared (1440 px); false claims replaced                                                   |
| all_tools_directory_grid_view             | `/tools`                                              | Structured                                                                                  |
| all_tools_directory_list_view             | `/tools` (list toggle)                                | Structured                                                                                  |
| pricing_subscription_plans                | `/pricing`                                            | Adapted (monthly toggle hidden until monthly prices exist)                                  |
| logged_in_home_dashboard                  | `/dashboard`                                          | Adapted (no user/quota/sync data; real tab memory, tool counts, cloud status, recent tools) |
| files_cloud_storage_explorer              | `/files`                                              | Adapted (session files in memory; cloud storage "not set up")                               |
| settings_security_enclave                 | `/settings`                                           | Adapted (working privacy switches, real diagnostics and service status)                     |
| merge_collate_studio                      | `/merge-pdf`                                          | Compared                                                                                    |
| watermark_legal_stamp_studio              | `/watermark-pdf`                                      | Compared                                                                                    |
| split_range_extraction_studio             | `/split-pdf`, `/extract-pdf-pages`                    | Structured                                                                                  |
| organize_page_manager_studio              | `/organize-pdf`, `/rotate-pdf`, `/delete-pdf-pages`   | Structured                                                                                  |
| compress_multi_tier_optimization_engine   | `/compress-pdf`                                       | Structured                                                                                  |
| pdf_to_image_high_res_raster_studio       | `/pdf-to-jpg`, `/pdf-to-png`                          | Structured                                                                                  |
| page_numbers_header_footer_studio         | `/add-page-numbers`                                   | Structured                                                                                  |
| precision_crop_margin_studio              | `/crop-pdf`, `/resize-pdf`                            | Structured                                                                                  |
| remove_blank_pages_quality_triage_studio  | `/remove-blank-pages`                                 | Structured                                                                                  |
| ai_ask_pdf_workspace                      | `/ask-pdf`, `/ask-multiple-pdfs`                      | Functional UI, **not compared** (visible only with AI configured)                           |
| ai_study_summary_copilot                  | `/summarize-pdf`, `/pdf-study-guide`                  | Functional UI, **not compared**                                                             |
| ocr_text_extraction_studio                | `/ocr-pdf`, `/searchable-pdf`                         | Functional UI (local), **not compared**                                                     |
| protect_permissions_enclave               | `/protect-pdf`                                        | Adapted (local); invented FIPS/hardware-key claims omitted; **not pixel-compared**          |
| unlock_pdf_password_decryption_enclave    | `/unlock-pdf`                                         | Adapted (local); "probe known dictionaries" (cracking) deliberately **not built**           |
| repair_reconstruct_studio                 | `/repair-pdf`                                         | Functional UI (local), **not compared**                                                     |
| office_to_pdf_conversion_pipeline         | `/word-to-pdf`, `/excel-to-pdf`, `/powerpoint-to-pdf` | Functional UI, **not compared**                                                             |
| convert_export_matrix_hub                 | —                                                     | **Remaining**: a `/convert` hub page                                                        |
| desktop_pdf_editor_workspace              | `/pdf-editor`, `/annotate-pdf`                        | Functional UI, **not compared**                                                             |
| edit_pdf_typography_studio                | `/edit-pdf`                                           | Functional UI (shared editor), **not compared**                                             |
| esign_cryptographic_notary_studio         | `/sign-pdf`                                           | Functional UI (simple signatures only), **not compared**                                    |
| form_builder_interactive_acroforms_studio | `/fill-pdf-form` (builder: remaining)                 | Fill: functional UI, **not compared**. Builder: **Remaining**                               |
| redact_sanitize_privacy_studio            | `/redact-pdf`                                         | Adapted; compliance badges/telemetry omitted; **not pixel-compared**                        |
| compare_pdfs_diff_studio                  | `/compare-pdf`                                        | **Remaining**                                                                               |
| translate_multilingual_dual_pane_studio   | `/translate-pdf`                                      | **Remaining**                                                                               |
| high_speed_scanner_capture_review_studio  | `/scan-to-pdf`                                        | **Remaining**                                                                               |
| hardware_scanner_capture_enclave          | `/scan-to-pdf`                                        | **Remaining**                                                                               |
| create_pdf_template_gallery               | `/create-pdf`                                         | **Remaining**                                                                               |
| create_pdf_template_studio                | `/create-pdf`                                         | **Remaining**                                                                               |
| batch_processing_conversion_pipeline      | — (`/batch`)                                          | **Remaining**                                                                               |

## 4. Key decisions (made)

- **One dynamic `[tool]` route** driven by the registry, which gives consistent SEO and one template to maintain.
- **Local-first:** anything pdf-lib/pdf.js can do runs in a Web Worker; cloud only where a server is required.
- **Honest availability:** tools are indexable only if they work in the deployment; the rest show a truthful state
  and `noindex`.
- **AI sends text, not files:** pages are extracted in the browser; one content block per page gives exact page
  citations; server-side refusal fallback enabled; long input rejected rather than truncated.
- **No mock data from Stitch:** dashboard/files/settings, pricing and homepage were adapted (see §3).
- **Session files in memory only** (no IndexedDB): nothing persists on disk without an explicit feature for it.
- Inline SVG icons, self-hosted Inter, Tailwind v4 tokens with v3-equivalent shadows.
- **Local-first for sensitive tools:** OCR, Protect/Unlock, Redact, Forms, Repair and PDF→Word run in the browser;
  the server path is optional (Office→PDF needs one).
- **Redaction = flatten redacted pages** (true removal) rather than content-stream surgery; verified by extracting
  text from the output.

## 5. Decisions to confirm (product/legal)

1. **Brand name:** the Stitch screens say "PDF NOW"; the repo is `pdf-nova`. `siteConfig.name = 'PDF NOW'`.
2. **Free vs Pro:** on-device OCR, PDF→Word and redaction were made **free** (`ocr.local`, `convert.word-local`,
   `redact.local`) because they cost nothing to run and can't be gated without accounts; the pricing page says so.
   Server features (CloudConvert "high fidelity" PDF→Word, AI) stay Pro. Change in `plans.ts` if this is wrong.
3. **Prices and tiers:** Pro $9/mo (annual), Enterprise $24/seat (min 5) from Stitch. Monthly prices undefined.
4. **Pricing FAQ policy answers** (refunds, cancellation) in `features/pricing/matrix.ts`.
5. **Privacy page and upload wording** need legal review (`/privacy`, `UploadNotice`, AI notice naming Anthropic).
6. **Providers:** LibreOffice on your own server/container (tested) vs Gotenberg vs CloudConvert (DPA needed).
   LibreOffice/Gotenberg must run **without outbound network** (see BACKEND_REQUIRED §1).
7. `SALES_CONTACT_EMAIL` for Enterprise.

## 6. Environment variables

All optional for local tools. Full list with comments: [`.env.example`](../.env.example).

`NEXT_PUBLIC_SITE_URL` (set in production) · `NEXT_PUBLIC_TWITTER_HANDLE` · `GOTENBERG_URL` · **`LIBREOFFICE_PATH`**
(new: `soffice` on the app server, Office→PDF) · `CLOUDCONVERT_API_KEY` · `PROCESSING_SERVICE_URL` /
`PROCESSING_SERVICE_TOKEN` (server OCR/repair only) · `SIGNING_SERVICE_URL` · `ANTHROPIC_API_KEY` · `AI_MODEL` ·
`TEMP_STORAGE_TTL_MINUTES` · `ANONYMOUS_PLAN` · `SALES_CONTACT_EMAIL` · `DATABASE_URL` · `AUTH_SECRET` ·
`STRIPE_SECRET_KEY` · `STRIPE_WEBHOOK_SECRET` (not wired).

Libraries added this round: `tesseract.js` 7 + `@tesseract.js-data/*` (OCR models), `docx` 9 (PDF→Word),
`@neslinesli93/qpdf-wasm` (qpdf 12), OFL signature fonts in `public/fonts/signature`. `npm run dev`/`build` copy
WASM/model assets to `public/vendor` (git-ignored).

## 7. Local commands

```bash
npm install
npm run dev                                   # :3000
npm run typecheck && npm run lint && npm test # fast checks
npm run build && npm run test:e2e             # Playwright on :3100 (desktop + mobile projects)
npm start & npm run check:bundles             # bundle-splitting check against :3000
npm run design:render && npm run design:compare -- /merge-pdf merge_collate
```

In sandboxes without Playwright's bundled browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chromium`.

Word→PDF locally: install LibreOffice **with** `libreoffice-writer libreoffice-calc libreoffice-impress` (the `-core`
package can't open documents), then `LIBREOFFICE_PATH=/usr/bin/soffice npm run build && LIBREOFFICE_PATH=/usr/bin/soffice npm run test:e2e`.

## 8. Blockers and known gaps

- **Latin-only text writing:** added text (editor, page numbers, watermark, form answers) uses the standard PDF
  fonts, so Arabic/CJK/Cyrillic are refused with a message. Fix: embed a Unicode font with `@pdf-lib/fontkit` (and a
  shaping step for Arabic).
- **Compress** only recompresses images; no font subsetting or content-stream optimisation.
- **PDF→Word** has no tables, colours or columns locally; CloudConvert adds a high-fidelity option (untested).
- **No provider credentials** here: Gotenberg, CloudConvert and AI are untested against real services.
- **No accounts, DB, billing or rate limiting** on `/api/*` (add rate limiting before enabling AI publicly).
- **Uploads capped at 100 MB** per request (in-memory). LibreOffice conversions run at most 2 at once per server.
- **Stitch comparison:** only the homepage, merge and watermark screens were compared side by side.

## 9. Next task (exact)

**Build Compare PDF (local) — Stitch `compare_pdfs_diff_studio` → `/compare-pdf`.**

1. `npm run design:render`, then look at `design/stitch/pdf_now_compare_pdfs_diff_studio/screen.png`.
2. Text diff: extract page text for both PDFs (`lib/pdf/render.ts` `extractPageTexts`), align pages, run a
   word-level diff (Myers; write it in `lib/compare/diff.ts` with unit tests), and map changed words back to boxes
   with `lib/redact/find.ts` geometry (`buildPageText` + `matchBoxes`) to highlight them on both page renders.
3. Visual diff option: render both pages at the same scale and highlight differing pixels (for scans/images).
4. Summary: pages added/removed, words inserted/deleted per page, "no differences" state; downloadable report
   (Markdown or PDF with highlights).
5. Registry: `compare-pdf` → `live`, `processing: 'local'`, new workspace; e2e with two generated PDFs (one changed
   word, one extra page). Update TOOL_STATUS and this file.

After that: Unicode font embedding (fontkit) for editor/stamps/forms → image watermark → Extract images (reuse the
PDF→Word image extractor) → Scan to PDF (camera capture + deskew + OCR).
