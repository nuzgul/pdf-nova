# Backend services required

Everything in the **Live** column of [TOOL_STATUS.md](./TOOL_STATUS.md) runs in the browser and needs no backend.
This document lists what must be provisioned to switch on the rest. Secrets go in the hosting provider's
environment settings only. See `.env.example` for placeholder names. Never commit values.

After changing provider variables, **rebuild**. Tool pages are statically generated, and availability, `noindex`
and the sitemap are decided at build time (`src/lib/seo/indexing.ts`). Availability also checks the anonymous
visitor plan until accounts exist; a provider key does not unlock Pro access. Public indexing additionally
requires a valid public `NEXT_PUBLIC_SITE_URL` and no preview opt-out. `/api/health` reports what the running
server sees, as booleans only.

## 1. Document conversion

Selected deployment target: **self-hosted LibreOffice/Gotenberg**; AI setup is deferred.
For a live server, follow [DEPLOY.md](./DEPLOY.md). `compose.yml` runs the app, Gotenberg and Caddy
together. Gotenberg was verified through that stack on 2026-10-02 (Office/HTML → PDF output re-read;
PDF/A passes veraPDF). See [self-hosted setup](./SELF_HOSTED_CONVERSION.md) for the details and the
local-machine options.

| Variable               | Provider                                                                                         | Unlocks                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `GOTENBERG_URL`        | [Gotenberg](https://gotenberg.dev) 8.37, self-hosted Docker (`compose.yml`; verified 2026-10-02) | Word/Excel/PowerPoint/HTML → PDF, PDF → PDF/A                                                               |
| `LIBREOFFICE_PATH`     | LibreOffice on the app server: `auto`, or a path such as `/usr/bin/soffice`                      | Word/Excel/PowerPoint → PDF (not HTML: see SELF_HOSTED_CONVERSION.md)                                       |
| `CLOUDCONVERT_API_KEY` | [CloudConvert](https://cloudconvert.com) API v2                                                  | Optional Pro high-fidelity PDF → Word/Excel/PowerPoint (all three also run locally), plus Office/HTML → PDF |

- Code: `src/services/conversion/` (`gotenberg.ts`, `libreoffice.ts`, `cloudconvert.ts`, routing in `index.ts`).
  Preference order: Gotenberg, LibreOffice, CloudConvert (first that supports the conversion).
- **PDF → Word does not need any of these**: it runs in the browser. CloudConvert only adds the optional
  "High fidelity" engine (Pro) on that page.
- **LibreOffice provider** (historically tested with LibreOffice 24.2 — `libreoffice.test.ts`, `word-to-pdf.spec.ts`):
  - Needs a long-running Node server or container (Docker/VM), not a serverless function. Install
    `libreoffice-writer libreoffice-calc libreoffice-impress` (the `-core` package alone cannot open documents)
    and the fonts your users' documents use (e.g. `fonts-crosextra-carlito fonts-crosextra-caladea` for
    Calibri/Cambria metrics, `fonts-noto` for other scripts).
  - Each conversion: private temp dir, fixed input name, fresh profile, 90 s timeout that kills the whole
    `soffice` process group, max 2 at once (8 queued, then `429`), directory deleted in `finally`.
  - The profile blocks documents from fetching linked remote images (an SSRF vector — verified with a probe
    server) and disables macros. Other external-link types (DDE/OLE/data links) have no equivalent setting, so
    **run the app's LibreOffice without outbound network access** (e.g. a network-less sidecar container) in
    production. The same applies to Gotenberg.
- Route: `POST /api/convert?tool=<slug>` (multipart `file`).
- Gotenberg must **not** be publicly reachable. Put it on a private network with the app, since it has no auth.
- CloudConvert jobs are deleted right after the result is downloaded (best effort; failures are logged without
  file details). Confirm CloudConvert's data-processing terms before launch.

## 2. Processing worker (server OCR, repair)

| Variable                   | Purpose                                  |
| -------------------------- | ---------------------------------------- |
| `PROCESSING_SERVICE_URL`   | Base URL of the worker (private network) |
| `PROCESSING_SERVICE_TOKEN` | Shared bearer token the worker requires  |

The worker is **not in this repository**. It is a small HTTP service wrapping
[OCRmyPDF](https://ocrmypdf.readthedocs.io) and [qpdf](https://qpdf.readthedocs.io). Contract (client:
`src/services/processing/index.ts`):

```
POST {PROCESSING_SERVICE_URL}/v1/{operation}        operation ∈ ocr | repair
Authorization: Bearer {PROCESSING_SERVICE_TOKEN}
Content-Type: multipart/form-data
  file     the PDF
  options  JSON, per operation:
    ocr      { "languages": ["eng", ...≤3 Tesseract codes], "skipText": true }
    repair   {}

200 → application/pdf (the result)
400/422 → { "error": { "code": "…", "message": "<user-facing>" } }
429 → busy          other → treated as provider failure
```

Worker requirements:

- Protect and Unlock are **not** worker operations any more: they run in the browser with qpdf compiled to
  WebAssembly (`src/lib/qpdf/`), so passwords never reach a server. OCR also runs in the browser; the worker's
  `ocr` operation is only an optional server path (not used by the current UI).
- Map `skipText` to `ocrmypdf --skip-text`. Install the Tesseract language packs listed in
  `OCR_LANGUAGES` (`src/services/processing/options.ts`).
- Process each request in its own temp directory and delete it before responding, including on error.
  Never log file names or content.
- Enforce its own size and time limits (OCR on 500 pages can take minutes; the route allows 300 s).

## 3. AI (Ask PDF, Ask Across PDFs, Summarize, Study guide)

| Variable            | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| `ANTHROPIC_API_KEY` | Server-side key. Never exposed to the browser. |
| `AI_MODEL`          | Optional override. Default `claude-opus-5-5`.  |

- Code: `src/services/ai/` (`anthropic.ts` provider, `validate.ts` input limits, `types.ts` shared contract).
- Route: `POST /api/ai` (JSON). The browser extracts page text with pdf.js. **Only text is sent**, never the PDF.
- Route: `POST /api/ai/translate` (JSON, Translate PDF). The browser sends page text in batches of at most
  12,000 characters (server limit 16,000, 40 items); Claude returns page-aligned JSON via structured outputs.
  Incomplete answers are rejected (`PROVIDER_ERROR`), over-long ones return `PAYLOAD_TOO_LARGE` and the
  client splits the batch. Entitlement `ai.translate` (Pro).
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
- Both AI routes are limited per client IP (`RATE_LIMIT_AI_PER_MINUTE`, default 30; see §6). Per-user quotas
  (`aiDailyRequests`) still need accounts. Also confirm the privacy wording about the AI provider with legal.

## 4. Accounts, billing, storage (not implemented)

| Variables                                                              | Needed for                                                                   |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `DATABASE_URL` (PostgreSQL), `AUTH_SECRET`                             | Accounts, per-user plans, history                                            |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                           | Paid plans (Pricing page CTAs currently say billing isn't open)              |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Cloud file storage, large async jobs                                         |
| `SALES_CONTACT_EMAIL`                                                  | Enterprise "Contact sales" link                                              |
| `ANONYMOUS_PLAN`                                                       | Plan for visitors without an account (`free` default). `pro` = staging only. |

Integration points already in place:

- `src/services/api/subject.ts` → `resolveSubject(request)` is the single place to read the session and return
  the user's plan (accounts: `docs/ACCOUNTS.md`). Every API route calls it (`await`).
- `src/lib/entitlements/` → `EntitlementService` + `PLANS` decide Free vs Pro everywhere (UI badges and API).
- `src/services/billing.ts` → `isBillingConfigured()` remains false until checkout, portal and webhooks
  are implemented; setting Stripe variables alone does not create billing routes.
- `/files` shows "Cloud storage: not set up" and the account page shows cloud drives, storage and billing as "Not
  available yet"; replace those cards when the services exist.

## 5. Temporary files and retention

- API uploads are buffered **in memory**. The local LibreOffice converter additionally uses a private temporary
  directory and removes it in `finally`. External conversion/AI providers have their own retention terms;
  the application cannot guarantee their immediate deletion.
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
- **Per-IP rate limit** (`src/services/api/rate-limit.ts`), checked first in each route, before the upload is read:

  | Variable                        | Default | Routes                           |
  | ------------------------------- | ------- | -------------------------------- |
  | `RATE_LIMIT_CONVERT_PER_MINUTE` | 6       | `/api/convert`, `/api/process/*` |
  | `RATE_LIMIT_AI_PER_MINUTE`      | 30      | `/api/ai`, `/api/ai/translate`   |

  Each IP gets that many requests per one-minute window (`0` turns the limit off), then `429 RATE_LIMITED` with
  `Retry-After` and the message "Too many requests from your connection. Please try again in N seconds."
  The client is the **last** `X-Forwarded-For` entry, which the reverse proxy (Apache, Caddy) appends; the app
  must only be reachable through that proxy (`127.0.0.1` in `compose.shared.yml`). IPv6 clients count per /64.
  Counters are in memory: they reset when the app restarts and are not shared between instances, so a second app
  instance needs Redis or a limit in the proxy. Everyone behind one NAT shares a limit. These settings are read at
  run time: `docker compose -f compose.shared.yml up -d` applies a change without a rebuild.

- `aiDailyRequests` in `plans.ts` is not enforced yet — it needs accounts + a counter store.
- Route timeouts: `/api/convert` declares `maxDuration = 120`, `/api/process/*`, `/api/ai` and `/api/ai/translate` declare `300`.
- Logging rule, enforced in code review: log **what failed where** (route, provider, HTTP status). Never log
  document text, file names, passwords or request bodies.
