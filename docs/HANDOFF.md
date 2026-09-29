# Handoff — PDF NOW web

_Last updated: 2026-09-29 · branch `claude/inspiring-galileo-9g9wm8`_

Read this first, then [ARCHITECTURE.md](./ARCHITECTURE.md). Working conventions for Claude Code are in
[`/CLAUDE.md`](../CLAUDE.md).

## 1. Where things stand

| Phase (from the brief)                                                 | State                                                                                                                                                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Architecture, design system, nav/footer, SEO, homepage              | ✅ Done                                                                                                                                                                                          |
| 2. Tools directory, tool template, Files, Dashboard, Pricing, Settings | ✅ Done. Files, Dashboard and Settings are honest account-free versions (see §3).                                                                                                                |
| 3. High-value tools                                                    | ✅ 17 local tools live (merge, split, extract, organize, rotate, delete, compress, crop, resize, remove blank pages, page numbers, watermark, PDF→JPG/PNG, image→PDF, PDF→text, remove metadata) |
| 4. Advanced tools                                                      | 🟡 Cloud tools ready for providers: Office conversion, PDF/A, OCR, protect, unlock, repair. Not started: editor, sign, forms, redact, compare, scanner.                                          |
| 5. AI                                                                  | 🟡 Ask PDF, Ask across PDFs, Summarize, Study guide: API + UI + page citations done; needs `ANTHROPIC_API_KEY` and accounts or `ANONYMOUS_PLAN=pro`. Translate is planned.                       |
| 6. Templates, batch, accounts                                          | ⬜ Not started (integration points exist: `resolveSubject`, `EntitlementService`, temp store)                                                                                                    |

Tool-by-tool status: [TOOL_STATUS.md](./TOOL_STATUS.md). Provider setup: [BACKEND_REQUIRED.md](./BACKEND_REQUIRED.md).

### Routes

| Route                                                                    | Type                    | Notes                                                                             |
| ------------------------------------------------------------------------ | ----------------------- | --------------------------------------------------------------------------------- |
| `/`                                                                      | static                  | Homepage (Stitch homepage)                                                        |
| `/tools`                                                                 | static                  | Directory, grid + list views, client-side filter without shipping tool data as JS |
| `/[tool]` × 44                                                           | static                  | One template; working workspace or honest unavailable state                       |
| `/pricing`                                                               | static                  | Free / Pro / Enterprise from `plans.ts`; billing not open                         |
| `/privacy`                                                               | static                  | Plain-language privacy page (needs legal review)                                  |
| `/dashboard`, `/files`, `/settings`                                      | static + client islands | `noindex`; local session data only                                                |
| `/api/convert`, `/api/process/[op]`, `/api/ai`, `/api/health`            | dynamic (Node)          | Return `503 NOT_CONFIGURED` without providers                                     |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, OG images, icons | static                  | Sitemap = 21 URLs today                                                           |

## 2. Verification (latest run)

| Check                                    | Result                                                                                                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`, `npm run lint`      | Clean (0 warnings)                                                                                                                                                                                   |
| `npm test` (Vitest)                      | 72 passed                                                                                                                                                                                            |
| `npm run test:e2e -- --project=desktop`  | 24 passed. Every live tool runs end to end in Chromium, and outputs are checked with pdf-lib.                                                                                                        |
| `npm run test:e2e -- --project=mobile`   | 3 passed: no horizontal scroll on 9 key pages, nav drawer works, Split works on Pixel 7                                                                                                              |
| `npm run check:bundles`                  | OK. pdf-lib, pdf.js and fflate are never in initial chunks; each tool route loads only its own workspace.                                                                                            |
| Lighthouse 12, mobile preset (simulated) | `/`: Perf 96 · A11y 100 · BP 100 · SEO 100 · LCP 2.7 s · CLS 0 · TBT 70 ms. `/merge-pdf`: 94/100/100/100, LCP 2.9 s. `/tools`: 93/100/100/100, LCP 2.9 s.                                            |
| Lighthouse, DevTools-applied throttling  | `/`: LCP 2.1 s · TBT 300 ms · CLS 0. `/merge-pdf`: LCP 1.9 s · TBT 260 ms. The simulated LCP above counts async framework JS as an LCP dependency; the observed unthrottled LCP equals FCP (222 ms). |

Not verified: cloud tools against **real** providers (no credentials in this environment). The AI UI was exercised
with a mocked `/api/ai` on a dev server, and the error paths with dummy credentials.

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
| ocr_text_extraction_studio                | `/ocr-pdf`                                            | Functional UI, **not compared**                                                             |
| protect_permissions_enclave               | `/protect-pdf`                                        | Functional UI, **not compared**                                                             |
| unlock_pdf_password_decryption_enclave    | `/unlock-pdf`                                         | Functional UI, **not compared**                                                             |
| repair_reconstruct_studio                 | `/repair-pdf`                                         | Functional UI, **not compared**                                                             |
| office_to_pdf_conversion_pipeline         | `/word-to-pdf`, `/excel-to-pdf`, `/powerpoint-to-pdf` | Functional UI, **not compared**                                                             |
| convert_export_matrix_hub                 | —                                                     | **Remaining**: a `/convert` hub page                                                        |
| desktop_pdf_editor_workspace              | `/pdf-editor`, `/annotate-pdf`                        | **Remaining**                                                                               |
| edit_pdf_typography_studio                | `/edit-pdf`                                           | **Remaining**                                                                               |
| esign_cryptographic_notary_studio         | `/sign-pdf`                                           | **Remaining** (next task)                                                                   |
| form_builder_interactive_acroforms_studio | `/fill-pdf-form`, `/pdf-form-builder`                 | **Remaining**                                                                               |
| redact_sanitize_privacy_studio            | `/redact-pdf`                                         | **Remaining**                                                                               |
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

## 5. Decisions to confirm (product/legal)

1. **Brand name:** the Stitch screens say "PDF NOW"; the repo is `pdf-nova`. `siteConfig.name = 'PDF NOW'`.
2. **Prices and tiers:** Pro $9/mo (annual), Enterprise $24/seat (min 5) from Stitch, and which features are Free vs
   Pro (`src/lib/entitlements/plans.ts`). Monthly prices are not defined, so the toggle is hidden.
3. **Pricing FAQ policy answers** (refunds, cancellation) in `features/pricing/matrix.ts`.
4. **Privacy page and upload wording** need legal review (`/privacy`, `UploadNotice`, AI notice naming Anthropic).
   Do not add "not used for AI training" claims without confirming the contract.
5. **Providers:** Gotenberg (self-hosted) vs CloudConvert (hosted, DPA needed), and who runs the processing worker.
6. `SALES_CONTACT_EMAIL` for Enterprise.

## 6. Environment variables

All optional for local tools. Full list with comments: [`.env.example`](../.env.example). Details:
[BACKEND_REQUIRED.md](./BACKEND_REQUIRED.md).

`NEXT_PUBLIC_SITE_URL` (set in production: canonical URLs, sitemap, OG) · `NEXT_PUBLIC_TWITTER_HANDLE` ·
`GOTENBERG_URL` · `CLOUDCONVERT_API_KEY` · `PROCESSING_SERVICE_URL` · `PROCESSING_SERVICE_TOKEN` ·
`SIGNING_SERVICE_URL` · `ANTHROPIC_API_KEY` · `AI_MODEL` · `TEMP_STORAGE_TTL_MINUTES` · `ANONYMOUS_PLAN` ·
`SALES_CONTACT_EMAIL` · `DATABASE_URL` · `AUTH_SECRET` · `STRIPE_SECRET_KEY` · `STRIPE_WEBHOOK_SECRET` ·
`S3_*` · `NEXT_PUBLIC_ANALYTICS_DOMAIN` (not wired).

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

## 8. Blockers and known gaps

- **Stitch MCP** returned 403 in the cloud session; the design was taken from the exported zip in `design/stitch/`.
  If a screen changes in Stitch, re-export it.
- **No provider credentials** here, so cloud and AI tools are untested against real services. The first real run
  should use a staging deploy with `ANONYMOUS_PLAN=pro`.
- **No accounts, DB or billing.** Pro-only cloud tools return `402 UPGRADE_REQUIRED` for everyone in production
  until auth exists (or `ANONYMOUS_PLAN` is changed).
- **No rate limiting** on `/api/*`. Add it before enabling AI publicly.
- **Uploads capped at 100 MB** per request (in-memory). Larger plan limits need presigned uploads plus async jobs.
- **TBT 260–300 ms** under 4× CPU throttling (hydration of the app shell and finder). Next perf step: trim
  client components in shared layouts, and consider per-icon modules so the shared icon chunk (~8 KB gz) shrinks.
- AI answers are returned when complete (server streams internally); streaming to the browser is a UX improvement.
- The sidebar links "Unlock PDF" (Stitch nav), which is unavailable without the processing worker. The page is
  honest about it.

## 9. Next task (exact)

**Build Sign PDF (local) — Stitch `esign_cryptographic_notary_studio` → `/sign-pdf`.**

1. Compare the Stitch screen first: `npm run design:render`, then open
   `design/stitch/pdf_now_esign_cryptographic_notary_studio/screen.png`.
2. `src/features/sign/SignWorkspace.tsx`: three signature sources (draw on a canvas with pointer events, typed
   name in a script-style font from `/public` loaded only in this chunk, or an uploaded PNG/JPG). Place, resize and
   drag it on a real page preview (reuse `StampPreview`, `PageThumbnail`). Multiple placements, optional date stamp.
3. Add a `sign` task to `src/lib/pdf/tasks.ts` + `ops.ts` (`embedPng`, `drawImage` at visual coordinates via
   `geometry.ts` so rotated pages work), with a unit test.
4. Register `sign: dynamic(...)` in `ToolWorkspace.tsx`, set `sign-pdf` to `status: 'live'` with
   `workspace: 'sign'`, and make the registry copy/FAQs describe it as a visual (non-certified) signature. Certified
   PAdES signing stays `SIGNING_SERVICE_URL` work.
5. E2E: draw a signature, place it on page 2, download, and assert with pdf-lib that page 2 gained an image XObject
   and the page count is unchanged. Then `npm run check:bundles` (add a marker) and update TOOL_STATUS + this file.

After that: Fill PDF Form (pdf-lib AcroForm, local) → Compare PDF (text diff, local) → PDF Editor.
