# PDF NOVA — full application audit (2026-10-25)

Scope: the whole web application at `c2933a3` (live branch `claude/inspiring-galileo-9g9wm8`, the code running on
https://pdf-nova.com since 2026-10-22), its build, deploy and operations files, and read-only checks of the public
site. This audit **builds on** `docs/audit/2026-10-18-product-security-growth-audit.md` (product, pricing, SEO,
competitors). It re-checks that audit's security items against the current code, and adds the parts it did not
cover: dependency advisories, the build, tests, architecture, operations and release process.

Labels used throughout:
**VERIFIED** = seen in code, a command output or a live response · **DEFECT** = observed wrong behaviour or code ·
**RISK** = needs a runtime test to confirm · **REC** = recommendation · **UNVERIFIED** = could not be checked here.

---

## 1. Executive summary and readiness

**Verdict: well engineered, acceptable for production with targeted improvements. No rewrite or stack change is
justified.** Confidence: high for code, build and tests (all run here); medium for operations (server not
accessed); low for real-traffic behaviour (no load, no live sign-in/upload tests).

- The app is already in production and works: 49 tools (39 in the browser, 10 on the server), accounts with 2FA
  and social sign-in, Stripe billing in **test mode**, support tickets, CMS/blog, an unusually complete admin, 6
  languages including RTL Arabic.
- **The most important finding is a dependency one:** the live site runs **Next.js 16.3.8**, which `npm audit`
  marks with two critical and one high advisory. After checking each advisory against this code, **none is
  exploitable here today** (image-optimizer RCE is mitigated because the lockfile already pins the fixed `sharp
  0.35.5`; the DoS needs Server Actions and the other RCE needs `'use cache'`, and the app uses neither). It is still
  the top fix, because the mitigation is incidental: **fixed on this branch (Next 16.4.3), not deployed.**
- Security is solid. No Critical or High issue in the code. Of the 11 items in the 18 October audit, 3 are fixed,
  1 is partly fixed, and the rest are Low or owner decisions. This audit fixed 6 more on this branch (§6).
- The real gaps are in **process and operations**: no CI, deploys by hand (`git archive | ssh | tar`), no
  recorded restore drill, no exception tracking, no external uptime check, weekly-only database backups, no GDPR
  data export.
- **Before taking live payments** (owner-side): Stripe activation and live keys, the sandbox checkout check, a
  paid AI provider (the free Groq key is shared by the whole site), and the three business rules in §6 I3.

## 2. Verified technology stack

| Layer                | Technology (version from the lockfile)                                                                                                                                                | Evidence                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Framework            | Next.js 16.3.8 → **16.4.3 on this branch**, App Router, React 19.2.8, TypeScript 5, Turbopack build                                                                                   | `package.json`, `npm ls next`                    |
| Styling              | Tailwind CSS 4 with design tokens (`src/styles/tokens.css`)                                                                                                                           | `postcss.config.mjs`                             |
| PDF engine (browser) | pdf-lib 1.17.1 + @pdf-lib/fontkit, pdf.js 6.3.289, qpdf WASM 0.3.0, tesseract.js 7 (6 languages), fflate, docx                                                                        | `package.json`, `scripts/copy-vendor-assets.mjs` |
| Server conversion    | Gotenberg 8.37.0 sidecar (LibreOffice + Chromium) on an internal Docker network; optional LibreOffice/CloudConvert                                                                    | `compose.shared.yml`, `src/services/conversion`  |
| Accounts             | Better Auth 1.7.7 on `node:sqlite` (one SQLite file, WAL), Google/Microsoft/Facebook (Apple when keys set), TOTP 2FA                                                                  | `src/services/auth`                              |
| Billing              | Stripe SDK 23.0.0 (Checkout, Portal, signed webhook, daily reconcile) — **test mode**                                                                                                 | `src/services/billing`                           |
| AI                   | Groq (live, free key) with Anthropic as an optional provider                                                                                                                          | `src/services/ai/provider.ts`                    |
| Mail                 | nodemailer 10.0.16 → **10.2.x on this branch** over the owner's SMTP                                                                                                                  | `src/services/auth/mailer.ts`                    |
| Abuse controls       | Cloudflare Turnstile, in-process rate limits and capacity caps, per-email sign-in throttle                                                                                            | `src/services/api`, `src/services/security`      |
| Hosting              | One OVH VPS (2 vCPU / 3.7 GB per `capacity.ts`), Apache reverse proxy with Let's Encrypt, Docker compose (`compose.shared.yml`), standalone Next output, non-root read-only container | `Dockerfile`, `deploy/`                          |
| Tests                | Vitest 5 (99 unit files, 1,197 tests), Playwright (56 e2e specs, desktop + Pixel 7), ESLint 9, knip, i18n checker                                                                     | `vitest.config.mts`, `playwright.config.ts`      |

This is a **web application**, not a mobile app. The mobile-only parts of the brief (MASVS, Gradle, signing,
store rules) do not apply. The separate Android app lives in another repository and is out of scope.

## 3. Architecture assessment

**Current design (VERIFIED):** a single Next.js process holding pages, API routes and services. Most work runs in
the visitor's browser. The server handles accounts, billing, admin, AI proxying and Office conversion through the
Gotenberg sidecar. There is one SQLite database. Rules are kept up by convention and tests: `apiRoute()` /
`ApiError`, `EntitlementService`, `src/lib/env.ts` as `server-only`, tools defined as data in a registry checked
by a unit test.

**Keep (good decisions):**

- Browser-first processing: no server cost, privacy as a selling point, and resilience.
- The monolith: Next.js, SQLite (WAL, `busy_timeout`, `VACUUM INTO` backups) and Gotenberg on one host fit
  current traffic.
- `adminRoute()` wraps `apiRoute()` with an Origin check, MFA, RBAC and a rate limit. It covers every admin API.
- Environment access is centralised. Only 14 `process.env` reads exist outside `env.ts`, and most are framework
  flags.
- `src/services` never imports from `features` or `app`.
- Almost no dead code: 2 TODO comments, knip clean.

**Alternatives considered:**

| Option                          | Verdict | Why                                                                                                                                                                                          |
| ------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Postgres instead of SQLite      | Not now | One process and low write volume. Move when a second app instance is needed or `SQLITE_BUSY` shows up. A cheap step before that is a separate SQLite file for analytics (the busiest writes) |
| Separate API service            | No      | The `services/` boundary already exists inside the monolith. Splitting it adds deployment and auth work for no gain                                                                          |
| Serverless (Vercel and similar) | No      | SQLite, in-process state and LibreOffice/Gotenberg fit badly. The single VPS is cheaper                                                                                                      |
| Rewrite in another framework    | No      | Nothing found that targeted fixes can't solve                                                                                                                                                |

**Weak points (REC):**

| #   | Finding                                                                                                                                                                               | Evidence                                                           | Recommendation                                                                                                                                                                       | Effort |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| A1  | Schema changes are ad hoc: `CREATE TABLE IF NOT EXISTS` plus `PRAGMA table_info` checks, with no migration version                                                                    | `billing/schema.ts:93-95`, `analytics/analytics.ts:122-125`        | Add a `schema_migrations` table with an ordered list, before the first column rename or drop. Moving the DB handle out of `services/auth` would make the dependency direction honest | S–M    |
| A2  | `EditorWorkspace.tsx` has 1,196 lines and 27 hooks in one component. Its cleanup (pdf.js `destroy()`, object URLs) is not in the file itself                                          | `features/editor/EditorWorkspace.tsx`                              | Split it into document, history and export hooks. Take a heap snapshot after 5 open/close cycles to confirm nothing leaks                                                            | M–L    |
| A3  | No structured logging or exception hook. `instrumentation.ts` only opens the DB, and errors reach `docker logs` only                                                                  | `src/instrumentation.ts`                                           | Add `onRequestError` that writes JSON lines, plus optional Sentry or GlitchTip                                                                                                       | S–M    |
| A4  | Single-process state: rate limits, capacity slots and ISR cache live in memory. They reset on deploy and can't scale out. This is documented in code (`ponytail:` notes)              | `api/rate-limit.ts`, `api/capacity.ts`, `next.config.ts`           | Acceptable at today's scale. Revisit together with A1 if a second instance is ever needed                                                                                            | —      |
| A5  | Two client files import from `services/` (types and the pure `rbac.can`)                                                                                                              | `features/admin/UserActions.tsx`, `features/cloud/AiWorkspace.tsx` | Move the shared types and pure helpers to `src/lib`, so the rule "services = server" has no exceptions                                                                               | S      |
| A6  | Some declared plan limits are not read by any code: `batchFiles`, `historyDays`, `storageGb` (admin page only), `sign.certified`. Enterprise storage (5 GB) is lower than Pro (50 GB) | `lib/entitlements/plans.ts:103-159`                                | Remove them until the features exist, or have the owner confirm the numbers. Not shown to customers today (verified: only `admin/storage` reads `storageGb`)                         | S      |

## 4. Feature inventory and completeness matrix

Legend: **OK** = implemented, with e2e coverage (from `tests/e2e`) · **CFG** = works when its keys are set ·
**PART** = partial · **MISS** = missing. "Verified" = traced in code. Most tools were not run in a browser
during this audit; e2e results are in §9.

| Area                       | Feature                                                                                                                                 | Status                             | Evidence / notes                                                                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Page tools                 | Merge, split, extract, organize, rotate, delete, remove blank pages, crop, resize, header/footer, page numbers                          | OK                                 | browser (pdf-lib); `merge/split/organize/page-tools/convert-stamp.spec`. Rotate, delete and extract are covered only through the Organize and Split specs |
| Optimise and secure        | Compress, protect, unlock, redact (true removal), metadata remover, repair, watermark                                                   | OK                                 | `compress/security/redact/repair.spec`. Compress does no font subsetting                                                                                  |
| Edit                       | Edit PDF, PDF editor, annotate, sign (visual), fill form, form builder, create PDF                                                      | OK / PART                          | `editor*.spec`, `forms.spec`. **Sign is visual only**: certified signatures are declared but have no code (A6)                                            |
| Convert (browser)          | PDF→JPG/PNG/text/CSV/images, image→PDF, scan→PDF, PDF→Word/Excel/PowerPoint, OCR, searchable PDF, read aloud, compare                   | OK / PART                          | PDF→Office has no tables or colours in Word, and slides become images. Compare is text-only                                                               |
| Convert (server)           | Word/Excel/PowerPoint/HTML→PDF, PDF→PDF/A                                                                                               | OK                                 | Gotenberg; `server-convert.spec`, `word-to-pdf.spec`                                                                                                      |
| AI (Pro)                   | Ask, ask multiple, summarize, study guide, translate                                                                                    | OK (CFG)                           | Groq live; `ai.spec`, `translate.spec`. Monthly token allowance enforced (`admin/enforce.ts`)                                                             |
| Accounts                   | Sign-up/in/out, email verify, reset, 2FA + backup codes, social sign-in, sessions, device limit, delete account                         | OK (CFG: SMTP, OAuth keys)         | `account.spec` (never against live)                                                                                                                       |
| Data rights                | **Export my data** (GDPR Art. 15/20)                                                                                                    | **MISS**                           | No route or UI. Only deletion is offered                                                                                                                  |
| Billing                    | Checkout (EU consent), portal, webhook, reconcile, refunds, billing health                                                              | CFG (Stripe **test**)              | `billing-ui/billing-webhook.spec`. Live payments still need owner steps (§13)                                                                             |
| Support                    | Tickets (guest/user), attachments, admin replies, retention job                                                                         | OK                                 | `support.spec`. Guest tickets survive account deletion (§6 N5)                                                                                            |
| Cloud drives               | Google Drive, Dropbox, OneDrive open/save                                                                                               | CFG                                | `cloud-drives.spec`. Save is missing on outputs that don't use `ResultCard` (AI, compare, CSV and others)                                                 |
| Content                    | Blog/CMS with draft/preview/publish                                                                                                     | OK                                 | `content.spec`. The blog has no published posts yet                                                                                                       |
| Admin                      | 16 sections (users, team, audit, billing, security, health, analytics, visitors, tools, AI, ads, CMS, support, storage, jobs, settings) | OK                                 | `admin*.spec`; RBAC plus 2FA                                                                                                                              |
| Analytics                  | Cookieless first-party analytics, data-centre filter, visitor log 30 days                                                               | OK                                 | `analytics.spec`                                                                                                                                          |
| Ads                        | AdSense (Free plan only)                                                                                                                | CFG, **waiting for Google review** | `ads.spec`; no ads served yet                                                                                                                             |
| i18n / theme               | 6 languages, RTL, light/dark/system                                                                                                     | OK                                 | `i18n.spec` (1 known failure, §9)                                                                                                                         |
| Status page / help centre  | —                                                                                                                                       | MISS                               | Only per-tool FAQs and `/api/health`                                                                                                                      |
| Batch on single-file tools | —                                                                                                                                       | MISS (planned)                     | `batchFiles` declared, not wired (A6)                                                                                                                     |

No buttons without handlers, `href="#"` links or TODO screens were found in `src`.

## 5. API and backend integration inventory

**33 routes** under `src/app/api` (VERIFIED). Every route except `health`, `tool-status` and the two content
preview routes goes through `apiRoute()` or `adminRoute()`. Summary:

| Group      | Routes                                                                        | Auth                     | Limits                                                                       | Notes                                                                    |
| ---------- | ----------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Auth       | `/api/auth/[...all]`                                                          | guest                    | 16 KB body, `auth` rate limit, Turnstile on risky actions                    | Better Auth; token-returning endpoints disabled                          |
| Account    | `me`, `password`, `delete`, `two-factor/disable`, `sessions`, `session-limit` | user                     | `auth` rate limit, same-origin                                               | delete / 2FA-off need password + code                                    |
| Processing | `/api/convert`                                                                | guest, plan checked      | plan file size, 6/min, 3 slots, 1 per client, minimum upload speed           | Gotenberg; **this branch** adds a 115 s provider timeout                 |
| AI         | `/api/ai`, `/api/ai/translate`                                                | Pro                      | 8 MB / 512 KB JSON, 30/min per IP and per account, daily cap, monthly tokens | **This branch:** 2 slots per account (was: one account could hold all 4) |
| Billing    | `checkout`, `portal`, `reconcile`, `webhook`                                  | user / Stripe signature  | 20/min; webhook 512 KB                                                       | **This branch:** all bodies capped while reading                         |
| Telemetry  | `/api/analytics`, `/api/ads/event`, `/api/ads/config`                         | guest, same-origin       | 120/min, 60/min                                                              | **This branch:** bodies capped at 16 KB                                  |
| Support    | `tickets`, `tickets/[ref]`, `attachments/[id]`                                | guest key or user        | Turnstile, 5 per 10 min, 25 MB multipart                                     | constant-time keys, uniform 404                                          |
| Admin      | 11 routes                                                                     | `adminRoute(permission)` | 64 KB, `admin` rate limit                                                    | re-sign-in < 60 min for team, delete and refund                          |
| Public     | `health`, `tool-status`                                                       | guest                    | none (cheap, cached 30 s)                                                    | `health` checks the DB (VERIFIED live: `"database":"ok"`)                |

**Third-party services:**

| Service               | Purpose                  | Failure behaviour                                                       | Concern                                                                                                                                              |
| --------------------- | ------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Groq                  | AI (live)                | Retries 429 twice when Retry-After ≤ 30 s. Errors are shown to the user | Free key: about 8K tokens/min **for the whole site**. Paying users will see "try again" under load (owner decision on 2026-10-19 to keep it for now) |
| Anthropic             | Optional AI              | SDK `maxRetries: 2`                                                     | Not active live. Usage on aborted streams was uncounted; **fixed on this branch**                                                                    |
| Stripe                | Billing                  | 20 s timeout, 2 retries. Webhook idempotent, daily reconcile            | Test mode. `past_due` keeps Pro (owner rule, I3)                                                                                                     |
| Gotenberg             | Office/HTML→PDF          | Its own 90 s `API_TIMEOUT`; internal network, JS off                    | `file:///tmp` still on its allow list (L3, RISK)                                                                                                     |
| CloudConvert          | Optional                 | —                                                                       | Had no timeout; **fixed on this branch** (shared provider timeout)                                                                                   |
| SMTP                  | Account and support mail | 10 s / 20 s timeouts                                                    | —                                                                                                                                                    |
| Turnstile             | Bot check                | Fails open on a Cloudflare outage (by design)                           | Token without an action was accepted; **fixed on this branch**                                                                                       |
| OAuth / drive pickers | Sign-in, cloud files     | Buttons hidden without keys                                             | Browser client ids are public, not secrets                                                                                                           |
| AdSense               | Ads (Free)               | Off until approval and admin switch                                     | Widens CSP (L4)                                                                                                                                      |
| DB-IP Lite            | Country lookup           | Monthly file; analytics work without it                                 | CC BY 4.0. Attribution is on the privacy page                                                                                                        |

**Secrets (VERIFIED):** no real keys in git (only `sk_test_` placeholders in tests and docs). `.env*` is excluded
from git and from the Docker context; the build gets settings as a BuildKit secret. The only `NEXT_PUBLIC_`
variables are the site URL, base path, indexing flag and Twitter handle. Logs carry error names and status codes
only, never bodies, e-mail addresses or tokens.

## 6. Security findings

Method: static review of every route and service (OWASP ASVS L2 lens), `npm audit`, and read-only checks of the
live response headers. **Not done:** penetration test, authenticated live tests, server configuration review.

### 6.1 Dependency advisories (`npm audit`, 2026-10-25)

| Package                                    | Advisory                                                                         | Severity            | Exposure here                                                                                                                                                 | Status                            |
| ------------------------------------------ | -------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| next 16.3.8                                | GHSA-2464-fhr4-w9xw: image-optimizer RCE, fixed by sharp ≥ 0.35.5 or Next 16.4.1 | Critical (CVSS 9.5) | **Mitigated**: the lockfile has had `sharp 0.35.5` since the first commit, and `/_next/image` only serves local images (no `remotePatterns`, SVG not allowed) | **Fixed on branch** (16.4.3)      |
| next 16.3.8                                | GHSA-p3m5-59mp-jv5r: Server Actions DoS                                          | High                | **Not exposed**: no `'use server'` in `src`                                                                                                                   | Fixed on branch                   |
| next 16.3.8                                | GHSA-673q-mjm6-r5xr: `'use cache'` RCE                                           | Critical            | **Not exposed**: no `'use cache'` in `src`                                                                                                                    | Fixed on branch                   |
| nodemailer 10.0.16                         | Three address-parser flaws (an extra recipient through crafted display text)     | Moderate            | Low: recipients are account e-mails or support e-mails matched by `EMAIL_PATTERN` (one `@`, no spaces). Quotes and `;` are still allowed in the local part    | Fixed on branch (`npm audit fix`) |
| zod 4.6.5 (via better-auth, Anthropic SDK) | Memory exhaustion on huge collections                                            | High                | Low: auth bodies are capped at 16 KB before parsing                                                                                                           | Fixed on branch                   |
| vite / vitest / postcss-selector-parser    | Dev server and test runner issues                                                | Moderate–High       | **Dev only**, not in the production image                                                                                                                     | Fixed on branch                   |

### 6.2 Status of the 18 October findings

| ID  | Finding                                                                             | Now                   | Evidence                                                                                                                                                                                                                   |
| --- | ----------------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | Sign-in throttle table full → everyone gets 429                                     | FIXED                 | `signin-throttle.ts:19` (200k keys); untracked e-mails get Turnstile (`handler.ts:159-169`)                                                                                                                                |
| M2  | Slow uploads hold the conversion slots                                              | FIXED                 | Minimum read speed (`body.ts`), one slot per client (`capacity.ts`), Apache `RequestReadTimeout` live. The repo copy of the vhost lacked that line; **fixed on branch** (N4)                                               |
| M3  | Support data kept forever                                                           | FIXED (mostly)        | `retention.ts:43-71`. Guest tickets remain (N5)                                                                                                                                                                            |
| L1  | Bodies read without a cap                                                           | **FIXED on branch**   | analytics, ads, checkout, portal, reconcile → `readOptionalJson` / `readLimitedJson`; webhook counted while reading. The support form still trusts Content-Length and then calls `formData()` (Apache's 10 MB cap applies) |
| L2  | Turnstile accepts a token without an action                                         | **FIXED on branch**   | `turnstile.ts`. Fail-open on a Cloudflare outage kept (documented trade-off)                                                                                                                                               |
| L3  | Gotenberg may read `file:///tmp`                                                    | OPEN (RISK, Low)      | `compose.shared.yml:67`. Runtime test needed: HTML with an iframe pointing at `file:///tmp/`                                                                                                                               |
| L4  | CSP `script-src 'unsafe-inline'`                                                    | OPEN (Low)            | `next.config.ts:45`. Nonces + `strict-dynamic` on account, admin and sign-in pages                                                                                                                                         |
| L5  | Guest ticket key in the URL                                                         | OPEN (Low)            | `support/mail.ts:90`                                                                                                                                                                                                       |
| I1  | `tool: "constructor"` → 500                                                         | **FIXED on branch**   | `ai/validate.ts` uses `Object.hasOwn`, with a test                                                                                                                                                                         |
| I2  | Admin bootstrap e-mail stays active                                                 | OPEN (owner)          | Clear `ADMIN_BOOTSTRAP_EMAIL` in the server `.env`                                                                                                                                                                         |
| I3  | `past_due` keeps Pro; a partly refunded Lifetime keeps Pro; promotion codes allowed | OPEN (owner decision) | `billing/entitlements.ts:19,49`, `checkout/route.ts`                                                                                                                                                                       |

### 6.3 New findings (this audit)

| ID  | Sev.                                     | Finding                                                                                                                             | Evidence                                                                                   | Status / fix                                                                                                                                                                                                                                | Where it's fixed |
| --- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| N1  | Medium if Anthropic is used, Low on Groq | An aborted AI request recorded 0 tokens, so cancelling just before the answer finished dodged the monthly allowance                 | `usage.ts` writes in `finally`; tokens noted only after `finalMessage()`                   | **Fixed on branch** for Anthropic: tokens reported so far are counted on abort or error (`anthropic.ts` `noteAbortedUsage`). Groq answers in one response, so there is nothing to read on abort; its free key costs nothing per token today | local            |
| N2  | Low                                      | One account could hold all 4 AI slots → 503 for everyone else                                                                       | `ai/route.ts`, `ai/translate/route.ts` called `withCapacity('ai', …)` without a client key | **Fixed on branch**: 2 slots per account (the translator sends 2 batches at once), with a test                                                                                                                                              | local            |
| N3  | Low                                      | When the rate-limit map is full (50k keys), live counters are evicted, so an IPv6 /48 holder can reset everyone's per-minute limits | `rate-limit.ts:103`                                                                        | OPEN. Group IPv6 by /48 under pressure, or keep a separate map per bucket. Exposure depends on whether the server answers on IPv6 (UNVERIFIED)                                                                                              | local            |
| N4  | Low                                      | The repo copy of the Apache vhost lacked the live `RequestReadTimeout`                                                              | `deploy/apache-pdf-nova.com.conf`                                                          | **Fixed on branch** (repo copy only; the server already has it)                                                                                                                                                                             | local            |
| N5  | Low                                      | Account deletion leaves guest tickets sent from the same e-mail                                                                     | `retention.ts:44` (`user_id = ?` only)                                                     | OPEN, **owner decision**: deleting them is the complete GDPR erasure, but it removes data the account never owned                                                                                                                           | local            |
| N6  | Info                                     | Docker base images pinned by tag, not digest                                                                                        | `Dockerfile:11,31`, compose                                                                | OPEN. Pin `@sha256:` and update deliberately                                                                                                                                                                                                | local            |
| N7  | Info                                     | Raw client headers are forwarded into `auth.api.*` on custom routes, so the session IP shown can be spoofed there (cosmetic)        | `account-security.ts:111-186`                                                              | OPEN                                                                                                                                                                                                                                        | local            |
| N8  | Info                                     | With Apple sign-in on, `https://appleid.apple.com` passes `assertSameOrigin` on every custom route (not exploitable: SameSite=Lax)  | `config.ts:126`                                                                            | OPEN                                                                                                                                                                                                                                        | local            |
| N9  | Low                                      | The `x-middleware-rewrite: /en` response header leaks internal routing                                                              | live `curl -I https://pdf-nova.com/`                                                       | OPEN. Strip it in Apache (`Header unset x-middleware-rewrite`)                                                                                                                                                                              | server           |

**Verified controls (do not rebuild):** `__Secure-` HttpOnly SameSite=Lax cookies. 2FA required for admins and
applied to social sign-in too. Password reset with a 1-hour token that revokes sessions, the same answer for
known and unknown e-mails, and a redirect allow-list. No account takeover through OAuth linking
(`trustedProviders: []`, Microsoft `email_verified` honoured, Facebook forced unverified). Stripe: raw-body
signature, atomic event claim, objects re-read from the API, prices checked against the catalogue, `livemode`
separated. Every SQL statement bound. Markdown without raw HTML. Only two `dangerouslySetInnerHTML` uses, both
safe. Support attachments checked by magic bytes and served as `attachment` with `CSP: sandbox`. Live headers
(VERIFIED 2026-10-25): HSTS 2 years with includeSubDomains, CSP with `frame-ancestors`/`X-Frame-Options DENY`,
nosniff, COOP, a strict Permissions-Policy, `Server: Apache` without a version, HTTP→HTTPS and www→apex 301.

## 7. Build and release assessment

| Item                | Status                                                                                                                                                                     | Evidence             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Production build    | **Passes** (baseline 2 m 43 s; after the upgrade, see §9)                                                                                                                  | `npm run build`      |
| Artifact            | Standalone Next output in a multi-stage image: non-root, `HEALTHCHECK`, `.next/cache` removed, settings passed as a BuildKit secret                                        | `Dockerfile`         |
| Runtime hardening   | `read_only`, tmpfs `/tmp`, `cap_drop: ALL`, `no-new-privileges`, memory/CPU/pids limits, log rotation (live file)                                                          | `compose.shared.yml` |
| Source maps         | Not exposed (`productionBrowserSourceMaps` unset)                                                                                                                          | `next.config.ts`     |
| **CI**              | **None**: no `.github`, nothing runs before a deploy except a person                                                                                                       | —                    |
| **Deploy**          | Manual `git archive                                                                                                                                                        | ssh                  | tar -x`. `tar` never deletes, so a stale-file diff is a manual step. An upload once collided with another session's; a backgrounded upload truncated a tree | `docs/HANDOFF.md`, memory notes |
| Release identity    | `package.json` says `pdf-now-web` 0.1.0 across 394 commits. No release tags. Rollback = the newest 3 `before-*` images. Nothing on the server records which commit is live | —                    |
| Reproducibility     | Lockfile and `npm ci` are deterministic. Base images float by tag (N6)                                                                                                     | `Dockerfile`         |
| Drift               | `compose.yml` (unused live) lacks log rotation, and the `BUILD_SETTINGS` list is copied in both files                                                                      | compose files        |
| Health and restarts | Docker healthcheck exists, but nothing restarts an unhealthy container. The watchdog only e-mails                                                                          | `deploy/watchdog`    |

**Verdict:** a genuine production artifact is built and runs. The weak link is the **release process**: no
automated gate, no recorded revision, manual upload.

## 8. Performance and stability

Measured (live, 2026-10-25, from this PC):

| Check                 | Result                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Home `/`              | 200, HTML 312 KB uncompressed (gzip on the wire), 12 JS/CSS assets = **226 KB gzipped**, served from the ISR cache (`x-nextjs-cache: HIT`) |
| `/merge-pdf`          | 200, 184 KB HTML, 0.39 s                                                                                                                   |
| Static assets         | `/_next/static/*`: `public, max-age=31536000, immutable`, gzip                                                                             |
| Compression           | gzip only. **No Brotli** (`Accept-Encoding: br` returns identity)                                                                          |
| OG images `/og/*.png` | `max-age=0, must-revalidate` (social crawlers re-fetch every time)                                                                         |

Findings:

- **P1 (stability):** no exception reporting and no external uptime monitor. The watchdog runs on the same VPS,
  so a VPS or network outage sends no alert.
- **P2:** 64 MB of promo videos (48 files) are in `public/videos`, so they ship in every image and every deploy
  upload. Serve them from an Apache `Alias` outside the image, or keep fewer variants.
- **P2:** Node heap not capped under the 1.5 GiB container limit. Set `NODE_OPTIONS=--max-old-space-size=1100` so
  Node collects garbage before the kernel kills the container.
- **P3:** Brotli in Apache (`mod_brotli`), a 1-day cache on `/og/*`.
- Heavy libraries stay out of the shared layout (VERIFIED: no pdf-lib, pdf.js, qpdf or tesseract import in
  `layout.tsx` or `components/layout`). `check:bundles` guards 23 routes. Lighthouse lab numbers in
  `docs/PERFORMANCE.md` (94–96) are from 2026-09-30; there is no field data yet.
- **RISK:** editor memory over many open/close cycles (A2) has not been measured.

## 9. Tests and actual results

All run in this worktree on 2026-10-25 (Windows 11, Node 24.16, `npm ci` from the lockfile).

| Check                                           | Baseline `c2933a3`                                                                                                                                                | After this branch's changes                                                                                                                                                                                                            |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                             | PASS                                                                                                                                                              | PASS                                                                                                                                                                                                                                   |
| `npm run lint`                                  | PASS                                                                                                                                                              | PASS                                                                                                                                                                                                                                   |
| `npm run knip`                                  | —                                                                                                                                                                 | PASS (nothing unused)                                                                                                                                                                                                                  |
| `npm test` (Vitest, `--maxWorkers=2`)           | 1,188 pass / **1 fail** / 8 skipped. The failure is `analytics.test.ts:257`, a timing assertion (< 1.5 s) that took 3.1 s under load and **passes alone** (23/23) | 1,190 pass / **1 fail** / 8 skipped. The failure is `font-library.test.ts:133`, a 5 s default timeout under load (a known flake per HANDOFF) that **passes alone** (53/53). New tests for I1, L2, N2 and the Turnstile action all pass |
| `npm run build`                                 | PASS (2 m 43 s)                                                                                                                                                   | PASS (3 m 40 s, with the unit run on the same machine)                                                                                                                                                                                 |
| `npm audit --omit=dev`                          | 1 critical, 2 high, 1 moderate (next, zod, nodemailer)                                                                                                            | **0 vulnerabilities**                                                                                                                                                                                                                  |
| `npm audit` (all)                               | 6 (1 critical, 2 high, 3 moderate)                                                                                                                                | 3 moderate, all in the dev-only `tailwindcss-v3` alias used by `scripts/design`                                                                                                                                                        |
| e2e desktop (Playwright, Chrome 156, 4 workers) | not run on the baseline                                                                                                                                           | 182 pass / 16 fail / 26 skipped (10.8 min). See below                                                                                                                                                                                  |
| e2e mobile (Pixel 7)                            | —                                                                                                                                                                 | **10/10 pass**                                                                                                                                                                                                                         |
| `check:bundles` (23 routes on `next start`)     | —                                                                                                                                                                 | PASS: about 646 KB of initial JS, no heavy library in initial chunks                                                                                                                                                                   |

**How the 16 desktop e2e failures were resolved:**

- **8 passed on a serial re-run** (`--workers=1 --last-failed`). They were load flakes from 4 parallel workers on
  this PC: account ×3, compress, convert-stamp:87, document-session ×2, extract-images.
- **3 were stale tests, now fixed** (test code only):
  - `theme.spec:12` (the header now has two wordmarks, phone and desktop).
  - `content.spec:74` (the admin header has its own "Language" switch).
  - `home-design.spec` ×2 failed only because the failed `content.spec` left an E2E homepage heading in the
    shared test database.
  - After deleting the throwaway e2e database and re-running, theme, content and home-design pass 6/6, and
    account:121 and editor-paragraphs:178 pass too.
- **2 fail on the untouched baseline as well**, so they are not caused by this branch:
  - `i18n.spec:48`, the hreflang base URL (HANDOFF lists it as a known failure).
  - `editor-exact-font.spec:64`, a pixel-similarity score of 0.79 against a threshold of 0.8 (HANDOFF line 744:
    "also fail on the untouched baseline").
- **The changed AI, webhook and telemetry code was exercised at runtime.** I rebuilt with dummy keys (GROQ_API_KEY,
  Stripe `sk_test_dummy` / `whsec_e2e_dummy`) and ran the ai, translate, billing-webhook, billing-ui, analytics and
  ads specs: 11 pass, 3 skip on their own conditions. Passing: billing-webhook ×2 (signed events accepted once,
  unsigned or altered refused), translate ×2 (two batches in parallel under the new 2-slot cap), AI ×4,
  analytics ×2, ads ×2. Two billing-ui tests fail **as expected** with Stripe configured, because they assert the
  not-configured state (503). They passed in the main run without keys.
- **Not exercised at runtime:** the provider timeout on the Gotenberg path. Gotenberg is not running here, so
  server-convert and word-to-pdf were skipped.
- OCR specs (6 languages) passed. The 26 skipped tests need keys or services this PC lacks (Gotenberg,
  AI/Stripe test setups, the base-path build).

While upgrading, `groq.test.ts` and `requests.test.ts` started hitting the 5 s default timeout. Their first test
spends ~4–5 s importing the Anthropic SDK through Vitest. It times out with or without this branch's `src`
changes (checked by temporarily restoring the original `src`). Those two tests now have explicit 30 s timeouts,
following the pattern the editor tests already use.

**Coverage gaps (REC):**

- No direct tests for `EntitlementService` (`src/lib/entitlements`).
- No route-level test of webhook replay and idempotency.
- Rotate, delete pages, extract pages, image→PDF, PDF→PNG/JPG, header/footer and unlock have only indirect e2e
  coverage.
- The analytics timing test is flaky on a busy machine. Raise its threshold or measure the query plan instead of
  wall time.
- No accessibility automation (axe) in e2e.
- Playwright has no `retries` and no CI `workers` cap.

## 10. UX and accessibility

VERIFIED on the live home page: `<html lang dir>` set per locale, one H1, all 6 images have `alt`, a "Skip to
content" link, a real 404 page. In code: no click handlers on non-interactive elements (single-line grep),
labelled inputs in the samples checked, `aria-live` progress on uploads, RTL through logical CSS classes. Gaps:

- No automated a11y check. Add `@axe-core/playwright` to 3–4 key specs. S.
- Missing user features: data export, a status page, a central help/FAQ page, batch processing, and cloud "Save"
  on the outputs listed in §4.
- Product items (from the 18 October audit, still valid): chaining to a next tool on result cards, a compress
  target size, Unicode text in form fill and sign, tables in PDF→Word.

## 11. Dependencies and external-service risks

- **pdf-lib 1.17.1 / @pdf-lib/fontkit** (MIT): last released in 2021 and unmaintained, yet every tool depends on
  them. Pin them and keep regression tests. Plan an evaluation of a maintained fork (for example
  `@cantoo/pdf-lib`) behind the existing tests. Size L. Not urgent.
- **Groq free key:** a site-wide quota with no SLA. This is the main reliability risk for paid AI.
- **Stripe ^23 and better-auth ^1.7** move fast. Add Dependabot or Renovate with the lockfile, and an
  `npm audit --omit=dev` step in CI.
- **Licenses (VERIFIED in the lockfile):** MIT, ISC or Apache-2.0 only, no GPL or AGPL. Gotenberg bundles
  LibreOffice (MPL/LGPL) but runs as a separate service, so it imposes no obligations on the app's code.
- `tailwindcss-v3` is a devDependency used only by the design-render script. Fine.
- **Vendor lock-in:** low. Stripe and Better Auth are behind service modules, and the AI provider is swappable.

## 12. Missing features and functional gaps

Essential:

1. GDPR data export.
2. Tickets from the same e-mail removed at erasure (owner decision, N5).
3. External uptime monitoring and exception reporting.

Product, high value:

1. Batch on single-file tools.
2. Next-tool chaining on result cards.
3. Unicode text in form fill and sign.
4. Cloud save on all outputs.

Optional:

1. A status page.
2. A help centre.
3. Visual compare.
4. Certified signatures, which needs a signing service. Today it is a dead entitlement (A6).

## 13. Recommended changes and roadmap

### What to preserve

Browser-first processing. The monolith with SQLite and Gotenberg. `apiRoute` and `adminRoute`. Entitlements in
one service. Tools as data. The security controls listed in §6.3. Rollback images and the backup timers.

### P0 — Critical

| #    | Task                                                                     | Effort | Acceptance                                                                                                                                                                    | Before release?   |
| ---- | ------------------------------------------------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| P0-1 | **Deploy this branch** (Next 16.4.3 plus the patched nodemailer and zod) | S      | `npm audit --omit=dev` shows 0 critical/high on the server build. Live smoke test: `/`, `/fr`, `/merge-pdf`, `/pricing`, `/api/health` return 200, and one browser tool works | Yes, already live |

### P1 — High

| #    | Task                                                                                                                                                                                 | Effort | Acceptance                                                                                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | -------------------------------------------------------------------------------------------- |
| P1-1 | **CI** (GitHub Actions): `npm ci`, lint, typecheck, unit, build, `check:bundles`, `npm audit --omit=dev`; e2e (desktop) on PRs                                                       | S–M    | A red check blocks the merge. The first run is green                                         |
| P1-2 | **Scripted deploy** (`scripts/deploy.sh`): fetch and check the branch, `tar -dzf` verify, stale-file diff, write a `REVISION` file, tag the image with the git SHA, run a smoke test | M      | One command deploys. `/api/health` reports the revision. A rollback by SHA works             |
| P1-3 | **Restore drill**: restore the latest backup into a scratch container and sign in there. Record the date in `BACKUPS.md`                                                             | S      | Drill logged, with the time it took                                                          |
| P1-4 | **Daily** DB backup (keep 7) on top of weekly/monthly. Encrypt the `.env` copy (age/gpg). Add a second off-site copy                                                                 | S–M    | Recovery point ≤ 24 h. No plaintext secrets on the PC (owner decision on cost and retention) |
| P1-5 | **External uptime monitor** on `/api/health` (UptimeRobot or Better Stack, free tier)                                                                                                | S      | An alert reaches the owner within 5 minutes of a simulated outage                            |
| P1-6 | **Exception reporting**: `onRequestError`, JSON logs, optional GlitchTip or Sentry                                                                                                   | S–M    | A thrown error in a test route shows up with its route and stack, without any request body   |
| P1-7 | Before live payments (owner): Stripe activation and live keys, sandbox checkout check, paid AI provider, decide I3                                                                   | owner  | One real purchase and refund end to end. AI under 5 parallel Pro users without errors        |
| P1-8 | GDPR data export (account, sessions, billing rows, tickets) as JSON                                                                                                                  | M      | A signed-in user downloads their data. Covered by an e2e test                                |

### P2 — Improvement

| #    | Task                                                                                                                        | Effort | Acceptance                                                                        |
| ---- | --------------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| P2-1 | Migration versioning plus a DB module (A1)                                                                                  | S–M    | A test runs the migrations on an empty DB and on a snapshot of the current schema |
| P2-2 | Remaining security items: N3, L3 runtime test, L5, L4 nonces on dynamic pages, N7, N8, N9                                   | S each | Unit tests where code changes. L3 test documented                                 |
| P2-3 | Move the videos out of the image; cap the Node heap; enable Brotli; cache `/og`                                             | S–M    | Image smaller by about 60 MB. `br` served. Upload under 30 MB                     |
| P2-4 | Tests: `EntitlementService`, webhook replay, the indirect-only tools, the flaky timing test, axe in e2e, Playwright retries | M      | New specs green in CI                                                             |
| P2-5 | Split `EditorWorkspace` and run a heap check (A2)                                                                           | M–L    | No growth after 5 open/close cycles                                               |
| P2-6 | Clean the dead plan limits (A6); refresh `BACKEND_REQUIRED.md` and the `TOOL_STATUS.md` header                              | S      | knip clean, docs match the code                                                   |
| P2-7 | Pin images by digest; Dependabot/Renovate; bump the package name and version per release                                    | S      | Pull requests for updates. `package.json` version equals the release tag          |

### P3 — Optional

These are the 18 October audit's growth items: offline/PWA mode, saved workflows, visual compare, PDF→Word
tables, guides for the blog. Plus a status page, a help centre and a pdf-lib fork evaluation.

## 14. Production readiness checklist

| Item                                                                                                                           | State                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Builds reproducibly from the lockfile                                                                                          | ✅ (image tags float, N6)                                                  |
| No known exploitable vulnerability in runtime deps                                                                             | ⚠️ live: Next 16.3.8 (not exploitable here, §6.1); ✅ on this branch       |
| HTTPS, HSTS, CSP, security headers                                                                                             | ✅ (CSP has `unsafe-inline`, L4)                                           |
| Authentication, 2FA, RBAC, audit log                                                                                           | ✅                                                                         |
| Payments                                                                                                                       | ⚠️ test mode; owner steps pending                                          |
| Backups                                                                                                                        | ⚠️ weekly/monthly, restore not drilled                                     |
| Monitoring                                                                                                                     | ⚠️ internal watchdog only; no exception tracking, no external uptime check |
| CI / automated quality gate                                                                                                    | ❌                                                                         |
| Repeatable deploy and rollback                                                                                                 | ⚠️ manual, rollback images only                                            |
| Privacy: deletion ✅ · export ❌ · retention ✅ · consent for analytics (cookieless, GPC/DNT) ✅ · ads consent pending AdSense | ⚠️                                                                         |
| Accessibility                                                                                                                  | ⚠️ basics fine (lang/dir, alt, skip link), no audit tooling                |

## 15. Changes made on this branch (`claude/full-application-audit-8f7752`)

Rollback point: `c2933a3` (branch start). Round 1 went live on 2026-10-25 23:30 UTC as `78ecd7b` (HANDOFF.md). Round 2 is in §17.

| Change                                                                                                                                                                         | Why                                       | Files                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ---------------------------------------------------------------- |
| Next 16.3.8 → 16.4.3 (exact pin), eslint-config-next 16.4.3, `npm audit fix` (nodemailer, zod, vite, vitest, postcss-selector-parser)                                          | §6.1 advisories                           | `package.json`, `package-lock.json`                              |
| `Object.hasOwn` tool check, with a test                                                                                                                                        | I1                                        | `services/ai/validate.ts`, `ai.test.ts`                          |
| Turnstile token must carry this form's action (Cloudflare test keys still pass), with tests                                                                                    | L2                                        | `services/security/turnstile.ts`, `.test.ts`                     |
| Bodies capped while reading on analytics, ads, checkout, portal, reconcile and the webhook (`readOptionalJson`)                                                                | L1                                        | `services/api/body.ts`, 6 routes                                 |
| 115 s timeout on every provider fetch (Gotenberg, CloudConvert)                                                                                                                | No slot held by a stalled provider        | `services/api/errors.ts`                                         |
| AI capacity: at most 2 slots per account (or address), with a test                                                                                                             | N2                                        | `services/api/capacity.ts`, both AI routes, `hardening.test.ts`  |
| Anthropic usage counted on abort or error                                                                                                                                      | N1                                        | `services/ai/anthropic.ts`                                       |
| Repo copy of the vhost gets the live `RequestReadTimeout`                                                                                                                      | N4                                        | `deploy/apache-pdf-nova.com.conf`                                |
| Two stale e2e tests updated to the current UI (two header wordmarks; the admin language switch)                                                                                | Test suite reflects the live UI           | `tests/e2e/theme.spec.ts`, `tests/e2e/content.spec.ts`           |
| Test fixes: the auth-handler Cloudflare mock now reports the token's action like the real API (and a token for another form is refused); 30 s timeouts on two SDK-import tests | Follow-on from L2 and the dependency bump | `auth/handler.test.ts`, `ai/groq.test.ts`, `ai/requests.test.ts` |

## 16. Limitations and unverified items

- **Server not accessed:** `.env` values, Apache modules and config, IPv6 reachability, Docker state, logs,
  backup files, the restore. The live image is assumed to be built from the lockfile at `c2933a3`.
- **No authenticated or state-changing live tests:** no sign-in, upload, checkout or ticket on pdf-nova.com.
- No penetration test, load test, Lighthouse run or real-device test in this audit.
- Gotenberg `file:///tmp` (L3), Apache disconnect propagation (N1 on Groq), and N3's IPv6 exposure need runtime
  checks.
- Competitor, pricing and SEO analysis was not redone; see the 18 October audit.

## 17. Round 2 — "fix everything else" (2026-10-26)

The owner asked, after the round-1 deploy, to fix everything else. The owner decided four questions:
- **N5:** erase guest tickets that share the account's email.
- **Backups:** add daily backups.
- **I3 `past_due`:** keep Pro while Stripe retries the payment.
- **I3 partly refunded Lifetime:** keep Pro.

Status of every item from §6 and §13 after this round:

| Item | Status | What changed / why not |
|---|---|---|
| P0-1 deploy Next 16.4.3 | **DONE, live** | `78ecd7b`, 2026-10-25 |
| P1-1 CI | **DONE** (runs on GitHub once pushed) | `.github/workflows/ci.yml`: `npm ci`, `npm audit --omit=dev --audit-level=high`, lint, typecheck, unit, build. e2e stays local (needs Gotenberg and ~15 min). Dependabot: `.github/dependabot.yml` (npm grouped minor/patch, Docker, Actions → live branch) |
| P1-2 scripted deploy | **DONE** | `scripts/deploy.sh <label>` runs the checks, backups, stale-file check, verified upload, build tagged with the commit, health/revision and smoke checks, keeps the newest 3 rollback images, and adds a `deploy-<stamp>` git tag. `/api/health` now reports `revision` |
| P1-3 restore drill | **DONE** | `deploy/backup/restore-drill.sh` opens the newest daily backup in a no-network container. Run on 2026-10-26: integrity ok, 31 tables, 1 s. Logged in BACKUPS.md |
| P1-4 daily backups | **DONE, live** | `pdf-nova-backup-daily.timer` (03:15 Paris, keeps 7). The first backup ran and the PC pull copied it (pull script keeps 7 daily). Watchdog alerts if the newest daily is 2+ days old. Encrypting the `.env` copy on the PC and a second off-site copy are still to do (owner choice of storage) |
| P1-5 external uptime monitor | **OWNER** | Needs an account (UptimeRobot or Better Stack, free) checking `https://pdf-nova.com/api/health` |
| P1-6 exception reporting | **DONE** (logs, no external service) | `onRequestError` in `instrumentation.ts` and `apiRoute` now log the route, error name and the first stack frames, never the message or body (`errorTrace`). Sentry/GlitchTip is optional later |
| P1-7 live payments | **OWNER** | Stripe activation and live key, sandbox checkout check, paid AI provider |
| P1-8 GDPR export | **DONE** | `GET /api/account/export` and "Download my data" on the account page (6 languages). Excluded: password hashes, TOTP secrets, backup codes, OAuth/session tokens, ticket key hashes, staff notes, other people's rows. Unit test and e2e |
| N1 aborted AI usage | DONE (round 1) | Anthropic only; Groq has no partial usage to count |
| N2 AI slots per account | DONE (round 1) | |
| N3 rate-limit table flood | **DONE** | When full, only expired windows are evicted; new clients get 429 (existing clients keep their counters) and a `rate_limited` event |
| N4 vhost copy | DONE (round 1) | |
| N5 guest tickets on erasure | **DONE** | Deleted with the account when its email is verified (an unverified sign-up cannot wipe someone else's tickets) |
| N6 image pinning | **PARTLY DONE** | Gotenberg pinned by digest (`8.37.0@sha256:f29984bd…`) in all three compose files. `node:22-bookworm-slim` stays on its tag on purpose, so each build picks up Node security patches; Dependabot's Docker updates cover the pinned image |
| N7 spoofable session IP | **DONE** | `withTrustedClientIp()` used by the auth handler and the account-security routes |
| N8 Apple origin | **DONE** | `assertSameOrigin` accepts only the site's own origin; Better Auth keeps Apple's for its callback |
| N9 `x-middleware-rewrite` header | **DONE, live** | `Header unset x-middleware-rewrite` in the live vhost (backup `/root/pdf-nova.com-le-ssl.conf.bak-hdr-20261026`, configtest ok) and in the repo copy |
| L1 body caps | **DONE** | The support form now reads at most its cap while reading (it used to trust Content-Length) |
| L2 Turnstile action | DONE (round 1) | Fail-open on a Cloudflare outage kept (documented trade-off) |
| L3 Gotenberg `file:///tmp` | **CLOSED (verified safe)** | Runtime probe in the live stack: an `<iframe src="file:///tmp/">` renders empty (the directory listing needs JavaScript, which is off) and `file:///etc/hostname` is blocked. Reading another job's file would need its random folder name |
| L4 CSP `'unsafe-inline'` | **NOT DONE (justified)** | Nonces force every page to render dynamically, which loses the ISR cache that serves most pages. The XSS sinks are already closed (§6.3). Revisit if a page ever renders untrusted HTML |
| L5 guest key in the URL | **DONE** | `proxy.ts` moves `?key=` into an HttpOnly, Secure, SameSite=Lax cookie for that ticket and redirects to the clean URL. The page and attachment downloads read the cookie, and old links still work. e2e asserts the key leaves the URL, `document.cookie` and download links |
| I1 | DONE (round 1) | |
| I2 bootstrap email | **OWNER** | Clear `ADMIN_BOOTSTRAP_EMAIL` in the server `.env` (left as is: clearing it changes who can claim admin if the only admin is lost) |
| I3 business rules | **DECIDED, no change** | Owner: keep Pro during `past_due` retries; partly refunded Lifetime keeps Pro; promotion codes stay allowed |
| A1 migration versioning | **NOT DONE (YAGNI)** | Additive column checks work; add `schema_migrations` before the first column rename or drop |
| A2 split EditorWorkspace | **NOT DONE** | Large refactor of the most complex screen with no measured defect; do it together with the next editor feature |
| A3 logging | DONE (P1-6) | |
| A5 client imports from `services/` | **NOT DONE (low value)** | Type-only and pure imports; the build's `server-only` guard already blocks real server code |
| A6 dead plan limits | **NOT DONE (owner numbers)** | `batchFiles`, `historyDays` and `storageGb` are not shown to customers. Remove them, or have the owner confirm Enterprise 5 GB vs Pro 50 GB, when batch or storage is built |
| Node heap cap | **DONE** | `NODE_OPTIONS=--max-old-space-size=1100` in the image |
| Watchdog auto-restart | **DONE, live** | Restarts the app container when Docker marks it `unhealthy`, and says so in the mail |
| `compose.yml` drift | **DONE** | Log rotation added, revision arg in both files |
| `/og/*` cache | **DONE** | 1 day + stale-while-revalidate (was `max-age=0`) |
| Brotli | **NOT DONE (shared server)** | `a2enmod brotli` changes every site on the VPS; needs the owner's OK for the other sites |
| Videos in the image | **NOT DONE** | Works today; moving 64 MB out of the image needs a second upload path to keep in sync |
| Tests | **DONE** | Direct `EntitlementService` tests; the flaky analytics timing bound and the font-library timeout made load-tolerant; route tests for N3, N5, N7, N8 and L1. Webhook replay is covered by `billing-webhook.spec` |
| Package name | **DONE** | `pdf-now-web` → `pdf-nova-web` |
| pdf-lib fork evaluation | **NOT DONE (P3)** | No current defect |

**Round 2 verification (2026-10-26, this PC):**
- typecheck, lint and knip: clean.
- Unit tests: 1,193 pass, 16 skipped. Two tests hit the 5 s default timeout under load and pass alone. The Vitest defaults are now 30 s per test and 60 s per hook.
- Production build: OK.
- e2e (desktop + mobile, 2 workers, while an Android emulator and Gradle were using the CPU): 195 pass, 14 fail, 26 skipped.
  - The 12 failures not known from the baseline (accounts ×5, admin ×2, sign, extract-images, security ×2, plus account:121) all pass in a serial re-run on a fresh test database: 13/13 including both support tests.
  - The 2 left are the known baseline failures (i18n.spec:48, editor-exact-font.spec:64).
  - The new "Download my data" e2e and the guest-key cookie assertions in support.spec pass.
- Server: daily backup ran, the restore drill passed, the watchdog dry run was clean, the Apache config test passed, and the L3 probe was run.
