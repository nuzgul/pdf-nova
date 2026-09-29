# Tool status

Source of truth: `src/features/tools/registry/*.ts` (`status`, `processing`, `backend`, `workspace`).
This file is a snapshot — regenerate it when statuses change.

**Legend**

| Status            | Meaning                                                                                                                                                                                                                                            |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Live**          | Works end-to-end in this deployment. Indexable, listed in `sitemap.xml`.                                                                                                                                                                           |
| **Needs backend** | UI, API route and provider code exist. Works as soon as the provider in [BACKEND_REQUIRED.md](./BACKEND_REQUIRED.md) is configured (and the site rebuilt). Until then the page shows an honest "not available yet" state and is `noindex, follow`. |
| **Planned**       | Designed in Stitch, not implemented. Page renders SEO content + "coming soon", `noindex, follow`.                                                                                                                                                  |

Processing: **local** = runs in the browser (Web Worker / pdf.js), nothing uploaded · **cloud** = file or text sent to `/api/*`.

Totals: **17 live**, **16 needs backend**, **11 planned** (44 tools).

## Live (17) — all local

| Tool                | Route                  | Stitch screen                                        | Tests                                      |
| ------------------- | ---------------------- | ---------------------------------------------------- | ------------------------------------------ |
| Merge PDF           | `/merge-pdf`           | merge_collate_studio (compared side by side)         | e2e `merge.spec.ts`                        |
| Split PDF           | `/split-pdf`           | split_range_extraction_studio                        | e2e `split.spec.ts`, unit `split-plan`     |
| Extract PDF Pages   | `/extract-pdf-pages`   | split_range_extraction_studio                        | e2e `split.spec.ts`                        |
| Organize PDF        | `/organize-pdf`        | organize_page_manager_studio                         | e2e `organize.spec.ts`                     |
| Rotate PDF          | `/rotate-pdf`          | organize_page_manager_studio                         | e2e `organize.spec.ts` (shared workspace)  |
| Delete PDF Pages    | `/delete-pdf-pages`    | organize_page_manager_studio                         | e2e `organize.spec.ts`                     |
| Remove Blank Pages  | `/remove-blank-pages`  | remove_blank_pages_quality_triage_studio             | e2e `page-tools.spec.ts`, unit `ink`       |
| Compress PDF        | `/compress-pdf`        | compress_multi_tier_optimization_engine              | e2e `compress.spec.ts`, unit `compress`    |
| Crop PDF            | `/crop-pdf`            | precision_crop_margin_studio                         | e2e `page-tools.spec.ts`                   |
| Resize PDF Pages    | `/resize-pdf`          | precision_crop_margin_studio (shared)                | e2e `page-tools.spec.ts`                   |
| Add Page Numbers    | `/add-page-numbers`    | page_numbers_header_footer_studio                    | e2e `convert-stamp.spec.ts`                |
| Watermark PDF       | `/watermark-pdf`       | watermark_legal_stamp_studio (compared side by side) | e2e `convert-stamp.spec.ts`                |
| PDF to JPG          | `/pdf-to-jpg`          | pdf_to_image_high_res_raster_studio                  | e2e `convert-stamp.spec.ts`                |
| PDF to PNG          | `/pdf-to-png`          | pdf_to_image_high_res_raster_studio                  | e2e `convert-stamp.spec.ts`                |
| Image to PDF        | `/image-to-pdf`        | — (no dedicated screen; studio pattern)              | e2e `convert-stamp.spec.ts`, unit `images` |
| PDF to Text         | `/pdf-to-text`         | — (studio pattern)                                   | e2e `page-tools.spec.ts`, unit `text`      |
| Remove PDF Metadata | `/remove-pdf-metadata` | — (studio pattern)                                   | e2e `page-tools.spec.ts`                   |

## Needs backend (16)

| Tool              | Route                | Provider                      | Workspace           | Plan feature              |
| ----------------- | -------------------- | ----------------------------- | ------------------- | ------------------------- |
| Word to PDF       | `/word-to-pdf`       | Gotenberg **or** CloudConvert | `cloud-convert`     | `convert.to-pdf` (Free)   |
| Excel to PDF      | `/excel-to-pdf`      | Gotenberg or CloudConvert     | `cloud-convert`     | `convert.to-pdf` (Free)   |
| PowerPoint to PDF | `/powerpoint-to-pdf` | Gotenberg or CloudConvert     | `cloud-convert`     | `convert.to-pdf` (Free)   |
| HTML to PDF       | `/html-to-pdf`       | Gotenberg or CloudConvert     | `cloud-convert`     | `convert.to-pdf` (Free)   |
| PDF to Word       | `/pdf-to-word`       | CloudConvert only             | `cloud-convert`     | `convert.from-pdf` (Pro)  |
| PDF to Excel      | `/pdf-to-excel`      | CloudConvert only             | `cloud-convert`     | `convert.from-pdf` (Pro)  |
| PDF to PowerPoint | `/pdf-to-powerpoint` | CloudConvert only             | `cloud-convert`     | `convert.from-pdf` (Pro)  |
| PDF to PDF/A      | `/pdf-to-pdfa`       | Gotenberg only                | `cloud-convert`     | `convert.pdfa` (Pro)      |
| OCR PDF           | `/ocr-pdf`           | Processing worker             | `cloud-process`     | `ocr` (Pro)               |
| Protect PDF       | `/protect-pdf`       | Processing worker             | `cloud-process`     | `security.protect` (Free) |
| Unlock PDF        | `/unlock-pdf`        | Processing worker             | `cloud-process`     | `security.protect` (Free) |
| Repair PDF        | `/repair-pdf`        | Processing worker             | `cloud-process`     | `repair` (Free)           |
| Ask PDF           | `/ask-pdf`           | Anthropic API                 | `ai`                | `ai.chat` (Pro)           |
| Ask Across PDFs   | `/ask-multiple-pdfs` | Anthropic API                 | `ai` (up to 5 PDFs) | `ai.multi-document` (Pro) |
| Summarize PDF     | `/summarize-pdf`     | Anthropic API                 | `ai`                | `ai.summarize` (Pro)      |
| AI Study Guide    | `/pdf-study-guide`   | Anthropic API                 | `ai`                | `ai.study` (Pro)          |

Pro-only tools also need accounts, or `ANONYMOUS_PLAN=pro` on a staging site. Without either, the API
answers `402 UPGRADE_REQUIRED` and the workspace shows a plan notice.

The cloud workspaces were exercised against a dev server with dummy credentials and a mocked `/api/ai`
(AI chat, citations, source viewer, and the processing error states). They have **not** been run against real
providers, and their layouts have **not** been compared with the Stitch screens.

## Planned (11)

| Tool             | Route               | Stitch screen                                                              | Notes                                                                                     |
| ---------------- | ------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| PDF Editor       | `/pdf-editor`       | desktop_pdf_editor_workspace                                               | Biggest remaining screen: page canvas, text/shape/image tools                             |
| Edit PDF Text    | `/edit-pdf`         | edit_pdf_typography_studio                                                 | True text editing needs font subsetting; hybrid                                           |
| Annotate PDF     | `/annotate-pdf`     | desktop_pdf_editor_workspace                                               | Can be local (pdf-lib annotations)                                                        |
| Fill PDF Form    | `/fill-pdf-form`    | form_builder_interactive_acroforms_studio                                  | Local with pdf-lib AcroForm API                                                           |
| PDF Form Builder | `/pdf-form-builder` | form_builder_interactive_acroforms_studio                                  | Local                                                                                     |
| Sign PDF         | `/sign-pdf`         | esign_cryptographic_notary_studio                                          | Simple (drawn) signature can be local; certified (PAdES) needs `SIGNING_SERVICE_URL`      |
| Redact PDF       | `/redact-pdf`       | redact_sanitize_privacy_studio                                             | Must _remove_ content, not cover it — needs content-stream rewriting (qpdf/mutool worker) |
| Compare PDF      | `/compare-pdf`      | compare_pdfs_diff_studio                                                   | Text diff can be local (pdf.js); visual diff via canvas                                   |
| Translate PDF    | `/translate-pdf`    | translate_multilingual_dual_pane_studio                                    | Needs streaming + long output; layout-preserving translation is out of scope              |
| Scan to PDF      | `/scan-to-pdf`      | high_speed_scanner_capture_review_studio, hardware_scanner_capture_enclave | Camera capture (CSP allows `camera=(self)`) + edge detection                              |
| Create PDF       | `/create-pdf`       | create_pdf_template_gallery, create_pdf_template_studio                    | Template gallery + editor                                                                 |
