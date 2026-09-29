# Backend services required

Everything in the **Live** column of [TOOL_STATUS.md](./TOOL_STATUS.md) runs in the browser and needs no backend.
This document lists what must be provisioned to switch on the rest. Secrets go in the hosting provider's
environment settings only. See `.env.example` for placeholder names. Never commit values.

After changing provider variables, **rebuild**. Tool pages are statically generated, and availability, `noindex`
and the sitemap are decided at build time (`src/lib/seo/indexing.ts`). `/api/health` reports what the running
server sees, as booleans only.

## 1. Document conversion

| Variable               | Provider                                                                             | Unlocks                                             |
| ---------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `GOTENBERG_URL`        | [Gotenberg](https://gotenberg.dev) 8.x, self-hosted Docker (`gotenberg/gotenberg:8`) | Word/Excel/PowerPoint/HTML → PDF, PDF → PDF/A       |
| `CLOUDCONVERT_API_KEY` | [CloudConvert](https://cloudconvert.com) API v2                                      | PDF → Word/Excel/PowerPoint, plus Office/HTML → PDF |

- Code: `src/services/conversion/` (`gotenberg.ts`, `cloudconvert.ts`, routing in `index.ts`). Gotenberg is preferred
  when both are configured and it supports the conversion.
- Route: `POST /api/convert?tool=<slug>` (multipart `file`).
- Gotenberg must **not** be publicly reachable. Put it on a private network with the app, since it has no auth.
- CloudConvert jobs are deleted right after the result is downloaded (best effort; failures are logged without
  file details). Confirm CloudConvert's data-processing terms before launch.

## 2. Processing worker (OCR, protect, unlock, repair)

| Variable                   | Purpose                                  |
| -------------------------- | ---------------------------------------- |
| `PROCESSING_SERVICE_URL`   | Base URL of the worker (private network) |
| `PROCESSING_SERVICE_TOKEN` | Shared bearer token the worker requires  |

The worker is **not in this repository**. It is a small HTTP service wrapping
[OCRmyPDF](https://ocrmypdf.readthedocs.io) and [qpdf](https://qpdf.readthedocs.io). Contract (client:
`src/services/processing/index.ts`):

```
POST {PROCESSING_SERVICE_URL}/v1/{operation}        operation ∈ ocr | protect | unlock | repair
Authorization: Bearer {PROCESSING_SERVICE_TOKEN}
Content-Type: multipart/form-data
  file     the PDF
  options  JSON, per operation:
    ocr      { "languages": ["eng", ...≤3 Tesseract codes], "skipText": true }
    protect  { "userPassword": "…", "ownerPassword"?: "…", "allowPrinting": bool, "allowCopying": bool }
    unlock   { "password": "…" }            (may be empty for owner-password-only files)
    repair   {}

200 → application/pdf (the result)
400/422 → { "error": { "code": "…", "message": "<user-facing>" } }   e.g. wrong password
429 → busy          other → treated as provider failure
```

Worker requirements:

- Protect **must** use AES-256 (`qpdf --encrypt <user> <owner> 256 …`), because the UI says so.
- Map `skipText` to `ocrmypdf --skip-text`. Install the Tesseract language packs listed in
  `OCR_LANGUAGES` (`src/services/processing/options.ts`).
- Process each request in its own temp directory and delete it before responding, including on error.
  Never log passwords, file names or content.
- Enforce its own size and time limits (OCR on 500 pages can take minutes; the route allows 300 s).

## 3. AI (Ask PDF, Ask Across PDFs, Summarize, Study guide)

| Variable            | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| `ANTHROPIC_API_KEY` | Server-side key. Never exposed to the browser. |
| `AI_MODEL`          | Optional override. Default `claude-opus-5-5`.  |

- Code: `src/services/ai/` (`anthropic.ts` provider, `validate.ts` input limits, `types.ts` shared contract).
- Route: `POST /api/ai` (JSON). The browser extracts page text with pdf.js. **Only text is sent**, never the PDF.
- Each page is one content block of a `document` with citations enabled, so answers return
  `content_block_location` citations that map to exact page numbers (shown as clickable page chips).
- The request uses the official SDK (`@anthropic-ai/sdk`), streams server-side and returns the final message.
  It sets effort `medium` and a prompt-cache breakpoint after the documents (follow-up questions reuse the cached
  prefix).
- **Server-side refusal fallback is enabled** (`fallbacks: "default"`, beta `server-side-fallback-2026-07-01`):
  if a safety classifier declines a request, the API re-runs it on Anthropic's recommended fallback model. A final
  refusal returns `422 PROVIDER_REFUSED`. Remove it in `anthropic.ts` if you don't want it.
- Limits: 1.2M characters of page text per request (≈300k tokens). Longer documents are **rejected, not
  truncated**. Also 5 documents max (Ask Across PDFs) and 10 history turns.
- Before launch: add **rate limiting** per user/IP (e.g. Upstash/Redis). There is none yet, and AI calls cost money.
  Also confirm the privacy wording about the AI provider with legal.

## 4. Accounts, billing, storage (not implemented)

| Variables                                                              | Needed for                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `DATABASE_URL` (PostgreSQL), `AUTH_SECRET`                             | Accounts, per-user plans, history                                                |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                           | Paid plans (Pricing page CTAs currently say billing isn't open)                  |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Cloud file storage, large async jobs                                             |
| `SALES_CONTACT_EMAIL`                                                  | Enterprise "Contact sales" link                                                  |
| `ANONYMOUS_PLAN`                                                       | Until auth exists: plan for all visitors (`free` default). `pro` = staging only. |

Integration points already in place:

- `src/services/api/subject.ts` → `resolveSubject(request)` is the single place to read the session and return
  the user's plan. Every API route already calls it.
- `src/lib/entitlements/` → `EntitlementService` + `PLANS` decide Free vs Pro everywhere (UI badges and API).
- `src/services/billing.ts` → `isBillingConfigured()`.
- `/files` and `/settings` show "Cloud storage: not set up" and "Accounts aren't enabled"; replace those cards when
  the services exist.

## 5. Temporary files and retention

- Today's routes (`convert`, `process`, `ai`) work **in memory**: uploads are read, forwarded, returned and dropped
  at the end of the request. Nothing is written to disk.
- `src/services/storage/temp-store.ts` is the retention mechanism for future async jobs (large files, webhooks,
  resumable uploads). It uses random UUID names, `0600` files in a `0700` directory, a TTL of
  `TEMP_STORAGE_TTL_MINUTES` (default 30), a sweep on every write, and `sweepExpired()` for a scheduled job. It is
  unit-tested (`temp-store.test.ts`).
- On multi-instance or serverless hosting, replace the filesystem directory with object storage plus a
  **bucket lifecycle rule** that deletes objects after the same TTL.

## 6. Hosting notes

- Upload limits: cloud routes buffer uploads in memory and accept `min(plan cloudFileMb, 100 MB)`
  (`IN_MEMORY_UPLOAD_MB` in `src/services/api/upload.ts`; Free = 50 MB). Pro/Enterprise limits (2 GB / 10 GB in
  `plans.ts`) need direct-to-storage presigned uploads (S3) plus an async job using the temp store above. Some
  serverless platforms also cap request bodies (e.g. ~4.5 MB on Vercel Functions), which forces the same design.
- `aiDailyRequests` in `plans.ts` is not enforced yet — it needs accounts + a counter store.
- Route timeouts: `/api/convert` declares `maxDuration = 120`, `/api/process/*` and `/api/ai` declare `300`.
- Logging rule, enforced in code review: log **what failed where** (route, provider, HTTP status). Never log
  document text, file names, passwords or request bodies.
