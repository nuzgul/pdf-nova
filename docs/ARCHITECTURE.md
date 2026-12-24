# Architecture

PDF NOVA web is a Next.js 16 (App Router) app with React 19, TypeScript and Tailwind v4. Most tools run entirely in
the browser; a thin API layer brokers optional cloud providers. There is no server document database. Active-document recovery uses browser IndexedDB.

> Next.js 16 differs from older versions: `params` is a Promise, Turbopack is the default, and the
> `PageProps<'/route'>` type helpers come from `next typegen`. Read `node_modules/next/dist/docs/` before changing
> framework-level code (see `AGENTS.md`).

## Directory map (`src/`)

```
app/                      Routes only — thin; compose features.
  (site)/                 Marketing layout: header + footer. /, /privacy
  (workspace)/            App shell (sidebar + top bar). /tools, /pricing, /dashboard, /files, /settings
    [tool]/               ONE dynamic route for all 45 tools (generateStaticParams, dynamicParams=false)
  api/                    Route handlers: convert, process/[operation], ai, health
  sitemap.ts robots.ts manifest.ts opengraph-image.tsx icon.png apple-icon.png favicon.ico
  tools-index.json/       Static JSON index for the ⌘K finder and list view (fetched lazily)
components/               Shared UI: icons (inline SVG), layout (header/footer/app shell), seo (JsonLd), ui
config/                   site.ts (name, URL, limits), navigation.ts
features/
  tools/                  Registry (45 tool definitions), page template parts, ToolWorkspace (code-split map)
  workspace/              Primitives shared by tool UIs: useWorkFiles, useTask, AddFilesZone, PageGrid,
                          PageThumbnail, StampPreview, Feedback (progress/error/result), Settings controls
  <tool>/                 One folder per local workspace: merge, split, organize, compress, crop, …
  cloud/                  Cloud workspaces (convert, process, AI) + browser API client
  home/ pricing/ dashboard/ files/ settings/
hooks/                    Cross-feature hooks (usePreHydrationFiles)
lib/
  pdf/                    PDF engine: pdf-lib ops (worker), pdf.js rendering/text, geometry, ranges, compress,
                          editor export, forms, redaction rebuild, repair, OCR text layer (+ RTL fix)
  ocr/                    tesseract.js engine wrapper (self-hosted worker, WASM core, language models)
  qpdf/                   qpdf (WASM) runner + Protect/Unlock policy, dedicated worker
  convert/                PDF → Word: structure reconstruction (pure) + DOCX writer (docx)
  redact/                 Text search/patterns → redaction boxes (pure)
  files/                  downloads, image prep, in-memory hand-off, session files
  entitlements/           FEATURES, PLANS, EntitlementService (single authority for Free/Pro)
  seo/                    metadata builder, JSON-LD, indexing policy, public routes, OG template
  preferences/ storage/   localStorage-backed per-browser preferences (never documents)
  env.ts                  Server-only env access (server-only guard)
services/                 Server-only integrations: api/ (errors, upload, subject), conversion/, processing/,
                          ai/, storage/ (temp store), capabilities.ts, billing.ts
styles/                   tokens.css (@theme — Stitch design tokens), self-hosted Inter
```

## Rendering strategy

- Server Components by default. Every public route is **statically generated** at build time: the homepage,
  `/tools`, `/pricing`, `/privacy` and all 45 tool pages. App pages (`/dashboard`, `/files`, `/settings`) are static
  shells with client islands.
- Tool page = server-rendered SEO content (H1, intro, how-to, benefits, FAQs, related tools, JSON-LD) plus **one**
  client island, `ToolWorkspace`. That island `next/dynamic`-imports the workspace for this tool only. Heavy
  libraries (pdf-lib, pdf.js, fflate) load on first use, never in the initial chunk.
  `npm run check:bundles` verifies this. Upload areas that accept PDFs (`AddFilesZone`, `QuickStartDropzone`) call
  `lib/pdf/warm.ts` on hover, tap, keyboard focus or a dragged file, so pdf.js and the PDF task worker (~1.1 MB)
  start downloading while the visitor is still choosing the file (dynamic imports only; nothing loads with the page).
- Directory filtering on `/` and `/tools` toggles `data-*` attributes on server-rendered cards via CSS, so no tool
  data ships as JS. The list view and ⌘K finder fetch `/tools-index.json` on demand.
- Icons are inline SVG path constants generated at build time from `@material-symbols/svg-400`
  (`scripts/generate-icons.mjs` → `src/components/icons/paths.ts`). The icon font is not shipped.

## Local PDF engine (`src/lib/pdf`)

| Module                                     | Role                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `ops.ts`                                   | pdf-lib operations: merge, split, organize/assemble, crop, resize, page numbers, watermark, images→PDF, metadata |
| `compress.ts` + `browser-codec.ts`         | Image recompression (OffscreenCanvas) + structural clean-up                                                      |
| `tasks.ts` / `pdf.worker.ts` / `client.ts` | Typed task map run in a **Web Worker**; buffers are transferred, not copied                                      |
| `render.ts`                                | pdf.js (legacy build, lazy): thumbnails, page renders, text extraction; WeakMap cache per File                   |
| `warm.ts`                                  | Starts pdf.js and the task worker early when a visitor reaches for an upload area (once per page)                |
| `geometry.ts` / `ranges.ts` / `text.ts`    | Rotation-aware coordinates, page-range parsing, text → plain/Markdown                                            |
| `edit.ts` / `editor-model.ts`              | Editor export (text, shapes, ink, images, whiteout, links, notes) through one CTM per page                       |
| `forms.ts`                                 | AcroForm read/fill/flatten with widget positions in visual space                                                 |
| `redact.ts`                                | Rebuilds a document with flattened (burned-in) redacted pages; drops document-level hidden data                  |
| `repair.ts`                                | Damage diagnosis + lenient rebuild (wrong xref, torn end, junk header, lost page tree)                           |
| `ocr-layer.ts` / `rtl-text.ts`             | Overlays Tesseract's invisible text layer; rewrites mirrored RTL text into visual order                          |

Every PDF a worker task returns is re-opened by pdf-lib before it is posted back (`OUTPUT_INVALID` otherwise), and
`cancelPdfTasks()` terminates the worker so Cancel is immediate.

Other engines, each in its own lazily loaded chunk/worker, with assets self-hosted under `/vendor` by
`scripts/copy-vendor-assets.mjs` (git-ignored output): tesseract.js (OCR: worker, WASM cores, 6 language models),
qpdf WASM (Protect/Unlock), and pdf.js's WASM image decoders (JPEG 2000/JBIG2), CMaps and standard fonts.

Workspaces use `useWorkFiles` (validation, pdf.js inspection, handoff intake), `useTask` (step messages, user-safe
errors) and `ResultCard` (download + local SHA-256 checksum).

## Files between pages (no uploads)

- `lib/files/handoff.ts`: a one-shot, in-memory hand-off used by the homepage dropzone, the "New / Upload" dialog and
  "Open in…". The target tool takes the `File` objects on mount.
- `lib/files/session-files.ts`: files opened or created in the tab are kept **in memory** (capped at 50 files and
  1 GB) so `/files` and `/dashboard` can reuse them in another tool. It is cleared on reload and can be switched off
  in Settings.
- `lib/preferences/*`: localStorage holds only preferences and recent tool **slugs**, never file names or content.

## Cloud / API layer

```
browser ──(file or extracted text)──▶ /api/<route> ──▶ services/<provider> ──▶ Gotenberg | LibreOffice | CloudConvert | worker | Anthropic
                                       │  apiRoute(): typed JSON errors
                                       │  assertRateLimit(): per-IP requests per minute (429 + Retry-After)
                                       │  resolveSubject(): plan (account session → user's plan, else visitor)
                                       │  EntitlementService.assert(feature)
                                       └─ readUpload(): size cap + extension + content sniffing, memory only
```

- Error contract (`services/api/errors.ts`): `{ error: { code, message } }` with `NOT_CONFIGURED` 503,
  `UPGRADE_REQUIRED` 402, `BAD_REQUEST` 400, `PAYLOAD_TOO_LARGE` 413, `UNSUPPORTED_MEDIA_TYPE` 415, `RATE_LIMITED` 429,
  `PROVIDER_REFUSED` 422, `PROVIDER_ERROR` 502 and `INTERNAL` 500. Messages are user-facing.
- Availability (`lib/seo/indexing.ts`): a `needs-backend` tool is available only if the provider serving **that**
  tool is configured and the current visitor plan permits it. For example, PDF → Excel needs CloudConvert
  and Pro access; Gotenberg or LibreOffice only do Office → PDF. Local/preview deployments additionally disable
  search indexing regardless of tool availability (see SEO.md).
  The LibreOffice provider (`services/conversion/libreoffice.ts`) runs `soffice` per request in a private temp dir
  with a fresh hardened profile, a timeout that kills the process group, and a concurrency limit. Unavailable pages render
  `UnavailableWorkspace` and are `noindex`.
- AI: page text is extracted in the browser, and each page is sent as a content block, so citations map to page
  numbers. See [BACKEND_REQUIRED.md](./BACKEND_REQUIRED.md) §3.

## Entitlements

`lib/entitlements/features.ts` lists every gated capability. `plans.ts` maps plans to features and limits, and is
the **only** place that decides Free vs Pro. `EntitlementService` is used by UI badges (`toolTier`) and every API
route. `resolveSubject()` (async) returns the signed-in account's plan (`docs/ACCOUNTS.md`), or the plan named by
`ANONYMOUS_PLAN` (default free) for visitors; an account is never given less than a visitor.

## Security

- Headers (`next.config.ts`): `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, COOP, and
  `Permissions-Policy` (camera limited to self for Scan to PDF). Production adds a CSP
  (`default-src 'self'`, `wasm-unsafe-eval` for pdf.js/tesseract/qpdf, `worker-src 'self' blob:`, no third-party
  origins; every WASM/model asset is self-hosted) and HSTS.
- Passwords (Protect/Unlock) never leave the browser: qpdf runs in a dedicated worker and its console output is
  captured, not logged. Unlock requires the correct password and the owner password to lift restrictions.
- Secrets are read only through `lib/env.ts` (`server-only`). Client bundles never contain provider keys.
  `/api/health` exposes booleans only.
- Uploads: size cap, extension allow-list plus magic-byte sniffing, sanitised names, `no-store` and `nosniff` on
  responses.
- Logging rule: log route/provider/status only. Never log file names, document text, passwords or bodies.

## Testing

| Layer                                                         | Tool          | Where                                             |
| ------------------------------------------------------------- | ------------- | ------------------------------------------------- |
| Unit (pure logic, validation, retention, registry invariants) | Vitest (Node) | `src/**/*.test.ts`                                |
| End-to-end (real Chromium, production build)                  | Playwright    | `tests/e2e/*.spec.ts`                             |
| Bundle splitting                                              | script        | `scripts/check-bundles.mjs`                       |
| Visual comparison with Stitch                                 | scripts       | `scripts/design/render-stitch.mjs`, `compare.mjs` |

E2E tests assert on real output files (page counts, sizes, crop boxes, metadata) by reading downloads with pdf-lib.

## Active-document recovery and shared assets

`lib/files/document-session.ts` owns one IndexedDB active-document record (original and latest committed
File references, revision, tool, expiry). Working edits stay in each workspace's existing object/settings
model. `useDocumentChanges` registers one active workspace with the root `DocumentSessionGuard`. The guard
blocks internal navigation until save/discard/cancel and installs the native refresh fallback. It adds no
PDF engine to the server-rendered public shell. `useWorkFiles` restores the compatible active PDF and
workers validate local output before commits. Storage failures remain visible; expired records are
deleted on next initialization. Close clears recovery and transient file references.

`lib/files/signature-vault.ts` preserves the opt-in local signature store shared by all signature-capable
workspaces. `features/editor/font-library.ts` loads licensed self-hosted fonts on demand; uploaded fonts
are validated in a dedicated worker. `lib/pdf/header-footer.ts` generates the same visual-point objects
for preview/export and delegates embedding/drawing to the existing edit engine.

## Additional local workspaces

Create PDF, Compare PDF and Form Builder retain the dynamic workspace registry and the shared PDF worker.
`createDocument` writes paginated documents; `compareText` uses a bounded word-diff grid after incremental
pdf.js extraction; `buildForm` writes real AcroForms using the editor's visual-point coordinate mapping.
Compare is a page-aligned text comparison, not an image/layout comparison. Form Builder adds new fields
and preserves existing fields; it does not edit existing field definitions. Compare and Form Builder are Free.

Scan to PDF is its own workspace (`features/scan`) on a pure-TypeScript scanner (`src/lib/scan`, worker `scan.worker.ts`): page detection, four-corner perspective correction, shadow and colour-cast removal, scan filters; export through `imagesToPdf` (+ `ocrLayers`). Decisions: `docs/scan-engine/PLAN.md`.
Media tracks stop on close/unmount; capture canvases and blob URLs are released. Perspective correction
is not implemented. OCR now runs behind a dedicated supervisor worker so startup failures and cancellation
also terminate the Tesseract worker. Image inputs decode one bitmap at a time, not all full-resolution pages.
