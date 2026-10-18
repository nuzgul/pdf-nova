# PDF NOVA — product, security and growth audit (2026-10-18)

Read-only audit. No code, database, server or configuration was changed.

## 0. What was inspected, and what was not

| Source | Status |
|---|---|
| Code at `46a9b32` (`claude/inspiring-galileo-9g9wm8`, the live branch at audit time) | Read: registry, entitlements, every API route, auth, billing, admin, analytics, security events, compose, Dockerfile, Apache vhost, watchdog/backup scripts |
| Live https://pdf-nova.com | About 12 plain GETs of public pages (home, tool pages in 5 languages, /pricing, /tools, /blog, sitemap, robots, 404s). No sign-in, no upload, no form |
| Competitors | Public pages of iLovePDF, PDF24, Adobe Acrobat online, plus secondary sources for Smallpdf (its own pages did not render) |
| **Not accessed** | Server `.env`, live database, real usage/revenue numbers, Stripe dashboard, Apache/Docker logs, Search Console. `npm audit` was not run (no packages installed in the audit worktree). Nothing was tested at runtime |

After the snapshot another session deployed `5114aa1`, which removes the unused `/api/process` route and the
Health "processing" row. Findings below that mention either are therefore already obsolete.

**Classification used:** CONFIRMED = seen in code with a clear path; LIKELY = code points to it, needs a runtime
check; MISSING = a capability that does not exist; VERIFIED = an existing control that works as intended in code.

## 1. Verdict in one page

- **Security is in good shape for a site this size.** No critical or high issue was found. Access control,
  IDOR protection, SQL binding, XSS sinks, CSRF/Origin checks, redirect validation, SSRF isolation of the
  converter, Stripe webhook handling and admin RBAC with 2FA are all done properly. What is left is three
  medium issues (two availability, one privacy/retention) and some low items.
- **The product is broad (48 tools, 6 languages, real translations) and mostly real.** Most tools run in
  the browser, which is a real privacy advantage that the site does not yet exploit commercially.
- **The biggest problem is commercial, not technical.** Every non-AI tool is Free. Pro's only working
  advantage is AI, and the pricing copy still says "planned" for most Pro features. AI runs on a free Groq key
  (8K tokens per minute, shared by all users) while `plans.ts` promises "unlimited" AI. Pro has little to sell
  today, and the AI it does sell would not hold up under real paying load.
- **The admin dashboard is unusually complete** (users, audit log, billing, security counters, health,
  analytics, CMS, support). Its gaps are about **reliability of money and operations**: no scheduled Stripe
  reconcile, test and live payments mixed in the same revenue queries, no backup/disk status in the UI, and
  `/api/health` that says "ok" without checking the database.
- **SEO foundations are correct** (canonicals, hreflang, x-default, localized metadata, real 404s, ISR).
  The weak spots are thin, template-like tool pages, an empty blog, missing high-intent variants
  (jpg-to-pdf, flatten-pdf), and `edit-pdf` vs `pdf-editor` competing for the same query.

**Build first:** fix the Pro offer and its AI economics before taking live payments (section 9.5).

## 2. Verified feature inventory (condensed)

48 tools in `src/features/tools/registry/*.ts`. Free/Pro is decided in `src/lib/entitlements/plans.ts`.

| Group | Runs | Plan | State |
|---|---|---|---|
| Merge, split, extract, organize/rotate/delete, remove blank pages, crop, resize | Browser (pdf-lib) | Free | Work. Merge drops bookmarks; crop hides content outside the box rather than removing it |
| Compress | Browser | Free | Works. Re-encodes images (3 presets). No font subsetting, so text-only PDFs barely shrink |
| Protect / unlock | Browser (qpdf WASM) | Free | Work (AES-256) |
| Redact | Browser | Free | **True removal**: redacted pages are re-rendered as images. Cost: those pages lose selectable text |
| Metadata remover, watermark, page numbers, repair | Browser | Free | Work. Repair cannot rebuild missing content |
| Edit PDF / PDF editor / annotate | Browser | Free | Work. Edit Text removes real glyphs, with a labelled cover as fallback |
| Sign PDF | Browser | Free | **Visual signature only.** `sign.certified` is listed for Pro but has no code |
| Fill form / form builder / create PDF | Browser | Free | Work. Form filling **refuses non-Latin text** (Helvetica only), a gap for Arabic users |
| PDF→JPG/PNG, image→PDF, scan→PDF, PDF→text/CSV/images, read aloud | Browser | Free | Work |
| PDF→Word/Excel/PowerPoint | Browser; server "high fidelity" path is Pro | Free | **Partial.** No tables or colours in Word; slides become one background image |
| OCR / searchable PDF | Browser (tesseract.js) | Free | Work. eng, fra, ara, spa, deu, ita, up to 3 per run |
| Word/Excel/PowerPoint/HTML→PDF, PDF→PDF/A | Server (Gotenberg, internal network) | Free | Work |
| Ask PDF, ask multiple, summarize, study guide, translate | Server AI (Groq; Claude if a key is set) | **Pro** | Work. Text only; scans need OCR first; translation loses layout |
| Compare PDF | Browser | Free | **Partial.** Text-only word diff by page; no visual diff |

Upload and download handling is solid: real `<input type=file>` with drag & drop, `aria-live` progress with
cancel, a "on your device / on server" label, specific error messages, sanitised file names, ZIP for multi-file
results, and local SHA-256 checksums.

## 3. Admin dashboard review

| Area | Exists (verified) | Missing | Worth building |
|---|---|---|---|
| Business analytics | Registrations, verified/2FA/suspended, Free/Pro/Enterprise counts, cookieless visitors with guest/member/plan split, countries, devices, sources, top pages, tool runs ok/error, weekly trend, MRR, gross/refunds/fees/net, lifetime count, limit-hit→/pricing funnel | DAU/WAU/MAU as named metrics, Free→paid conversion, cohorts, churn %, ARPU. **Guest WAU/MAU cannot be measured** (daily salt rotation, by design); multi-day guest figures are visitor-days | Registered DAU/WAU/MAU from `visitor_day.user_id`; conversion and churn from existing billing rows |
| User management | Search, detail (sign-in methods, 2FA, sessions with IP/UA, 30-day usage, billing), suspend, block email, delete, revoke sessions, plan grant, append-only audit log. Re-sign-in < 60 min for delete, team and refund (`guard.ts:29`) | Per-user suspicious-activity flag; full subscription history per user; plan grant does not need a recent sign-in | Failed-login / 2FA-failure flag on the user page |
| Technical ops | `usage_event` (success, duration, provider, error code, tokens) for server jobs, Health page with live checks (DB, Groq/Anthropic, Gotenberg, mail, billing mode), capacity-full events, 5-minute watchdog emails | `/api/health` ignores the DB, so the watchdog misses a DB failure; Health shows "processing ok" from config only; no disk/backup status in the UI; no p50/p95 per tool; no exception tracker | Ops status card fed by the watchdog and backup scripts; tool reliability table |
| Security center | `/admin/security`: daily counters for 14 event types (signin_failed/locked, 2FA failed, rate_limited, captcha failed/unavailable, spam, origin_rejected, admin_denied, upload_rejected, processing_error, capacity_full, security change, blocked email), threshold alerts, Turnstile-missing and admin-without-2FA alerts | No drill-down (top IPs/accounts/endpoints), no webhook-signature-failure counter, no customer-route 401/403 counter, no dependency or backup status | Short-retention offender table (IP /24, account id) |
| Payments | Server-priced checkout, signed webhook with atomic claim, objects re-read from Stripe, 17 handled event types, entitlement = subscription ∪ lifetime ∪ grant, refunds via API (audited, re-auth), webhook log, catalogue-vs-Stripe check, balance/payouts | **No scheduled reconcile**; `current_period_end` not used to expire access; **revenue/MRR queries do not filter `livemode`** and `billing_subscription` has no livemode column; no alert on webhook `error:` rows; abandoned checkouts not recorded | Billing health panel + daily reconcile + "resync this user" button |
| Support & maintenance | Tickets with notes/assignee, maintenance toggles (registrations, AI, server processing, per tool, notice), rollback images and documented restore | Public status page; exception reporting | Not before real traffic |

**Misleading or stale on the dashboard or in docs**

- The "Active users" label counts accounts whose session was refreshed in the period (24-hour granularity,
  `metrics.ts:64`). It is not DAU.
- Health "processing ok" is not a real ping; `/api/health` "ok" ignores the database.
- MRR and revenue are TEST-mode numbers today and would mix test and live payments after go-live.
- `docs/ADMIN_DASHBOARD_REPORT.md`, `docs/SEO.md` and `docs/I18N.md` are stale (old prices, "billing not
  built", 29 tools, skeleton translations).

## 4. Security review (OWASP Top 10 2021 / ASVS 4.0.3 L2)

**No P0.** No confirmed vulnerability exposes documents, compromises accounts or causes financial loss.

| ID | Finding | Class | Severity | Evidence | Fix |
|---|---|---|---|---|---|
| M1 | Site-wide sign-in lockout by filling the failed-sign-in table | CONFIRMED (design trade-off documented in code) | Medium | `signin-throttle.ts:17-19` (10 fails / 15 min, **20,000 keys**); `window-counter.ts:36-49` refuses new keys when full; `handler.ts:137-145` returns 429 to everyone not already counted | When full, require Turnstile for new emails instead of refusing; key per-IP counters by /64 for IPv6; raise the cap (500k hashes is a few tens of MB) |
| M2 | Slow uploads can hold all 3 conversion slots | LIKELY (runtime check) | Medium | `api/convert/route.ts:36-37` reads the body *inside* `withCapacity` (max 3); Apache proxy timeout 120 s, no `RequestReadTimeout` | Body-read deadline / minimum rate; 1 in-flight conversion per client; `RequestReadTimeout body=20,MinRate=50000` on `/api/convert` |
| M3 | Support tickets and attachments are kept forever, also after account deletion | MISSING (GDPR erasure/retention) | Medium | `support/schema.ts:25` `ON DELETE SET NULL`; no attachment deletion except on failed insert (`files.ts:84-86`); analytics/usage tables keep `user_id` | Delete or anonymise tickets and files on account deletion; retention job (e.g. attachments 90 days after close); null `user_id` in usage/analytics tables |
| L1 | Some bodies read without a byte cap (support form, webhook, checkout, analytics, ads, portal, reconcile) | CONFIRMED | Low (Apache 10 MB cap applies) | `support/request.ts:280-283` trusts `Content-Length` then `formData()`; `webhook/route.ts:209` `request.text()` | Use the existing `readLimitedBytes`/`readLimitedJson` everywhere |
| L2 | Turnstile accepts a token without an action, and fails open on Cloudflare errors | CONFIRMED | Low | `turnstile.ts:284`, `271-278` | Require `action === expected`; alert on `captcha_unavailable` spikes |
| L3 | Converter may see other users' job folders under `/tmp` | LIKELY (runtime check) | Low | `compose.shared.yml` deny list allows `file:///tmp/`; all jobs share one Gotenberg container | Test `<iframe src="file:///tmp/">` and a DOCX with `INCLUDETEXT`; if either renders, tighten |
| L4 | CSP allows `'unsafe-inline'` scripts; AdSense adds JSONP-capable Google hosts | CONFIRMED (defence in depth) | Low | `next.config.ts:45`, `config/ads.ts:35-44` | Nonce + `strict-dynamic` on the dynamic pages (/admin, /account, sign-in); never show ads there |
| L5 | Guest ticket key in the URL (ends up in access logs and history) | CONFIRMED | Low | `support/mail.ts:90`, `attachments/[id]/route.ts:114` | Swap for a path-scoped HttpOnly cookie on first visit |
| I1 | `tool: "constructor"` passes the AI tool check → 500 | CONFIRMED | Info | `ai/validate.ts:26` | `Object.hasOwn` |
| I2 | Admin bootstrap stays armed while no active Super Admin exists | Info | Info | `guard.ts:222-234` | Clear `ADMIN_BOOTSTRAP_EMAIL` in the server `.env` |
| I3 | Business rules to confirm: `past_due` keeps Pro; partially refunded Lifetime keeps Pro; promotion codes allowed | Info | Info | `billing/entitlements.ts:15,40` | Owner decision |

**Verified controls (do not rebuild):** admin routes all behind `adminRoute(permission)` with 2FA, verified email,
Origin check and RBAC; `plan`/`suspended` not writable by users (`input: false`); ticket/attachment/session/billing
access scoped to the owner, constant-time key compare, uniform 404; nothing but support attachments is stored
(conversions in memory); all SQL bound; only two `dangerouslySetInnerHTML` uses, both safe; Better Auth CSRF +
custom `assertSameOrigin`; `__Secure-` HttpOnly SameSite=Lax cookies; every redirect target validated; every
server `fetch` to a constant URL; Gotenberg on an `internal` network with JS off; scrypt, per-email lockout,
2FA also for social sign-in, session revocation on password change; byte-counted uploads with magic-byte checks;
entitlements checked before the body is read; client IP from the last proxy hop; no secrets in git; visitor IP
log deleted after 30 days; HSTS, `frame-ancestors 'none'`, nosniff, COOP.

**Could not verify:** live `.env` values (`ANONYMOUS_PLAN`, `RATE_LIMIT_*`, bootstrap email), whether the server
is reachable over IPv6 (changes how cheap M1 is), Gotenberg's `/tmp` behaviour (L3), Apache behaviour with slow
chunked bodies (M2), log retention, and dependency advisories (`npm audit --omit=dev` should be run on the
server). `pdf-lib 1.17.1` is unmaintained but runs only in the browser.

## 5. Competitors

Facts with sources; anything else is marked as inference.

| | Free tier | Paid | Notes |
|---|---|---|---|
| iLovePDF | Limited tools and batches (e.g. merge 25 files, compress 2, Office→PDF 1; 15–200 MB per tool) | Premium US$4/mo yearly or US$7 monthly; Business on quote | Premium adds OCR conversions, PDF/A, digital signatures, workflows, desktop/mobile apps, regional processing, 2,000 AI credits; claims ISO 27001 and GDPR ([pricing](https://www.ilovepdf.com/pricing)). Files deleted within 2 hours ([privacy](https://www.ilovepdf.com/help/privacy)) |
| PDF24 | Everything free, "no artificial limits", ad-funded | — | About 110 tools incl. OCR, compare, redact, metadata removal, signature verification, e-invoices, PDF/A check; no AI tools listed; offline Windows app ([all tools](https://tools.pdf24.org/en/all-tools), [home](https://tools.pdf24.org/en/)) |
| Adobe Acrobat online | Free tools, limits not stated on the page | AI Assistant add-on (third-party sources: ≈US$4.99/mo); Acrobat Pro ≈US$19.99/mo yearly | Broad AI set: chat, summary, flashcards, quiz, presentation ([online tools](https://www.adobe.com/acrobat/online.html); pricing from [redresscompliance](https://redresscompliance.com/adobe-acrobat-subscription-pricing-2026), [gauravtiwari](https://gauravtiwari.org/adobe-acrobat-alternatives/)) |
| Smallpdf | Secondary sources: about 2 tasks/day | ≈US$15/mo monthly, ≈US$9–10/mo yearly | Official pages did not render; figures unverified ([softwareadvice](https://www.softwareadvice.com/cms/smallpdf-profile/), [toolradar](https://toolradar.com/tools/smallpdf/pricing)) |
| Stirling-PDF | Self-hosted, open core | — | Tesseract OCR, redaction, pipelines, REST API ([elest.io](https://blog.elest.io/self-host-stirling-pdf-50-private-pdf-tools-on-your-server/)) |

User complaint themes (paywall after upload, cancellation, ads) could not be sourced reliably in this pass and
are **not** used as evidence below.

**Where PDF NOVA can credibly differ (inference from the above plus the verified code):**

1. **Processing on the device by default, made visible and provable.** Competitors upload and promise
   deletion (iLovePDF: 2 hours). PDF NOVA already runs ~38 tools in the browser and labels it. Making this the
   headline ("your file never leaves your device" on the tools where it is true, plus an offline mode) is a
   claim the big players cannot copy cheaply. There is no service worker today.
2. **No task limits on local tools.** Smallpdf-style daily caps are a known friction; PDF NOVA's local tools
   have none and cost the site nothing to run. Keep it that way and say so.
3. **French and Arabic quality.** Real fr/ar pages, RTL, and Arabic OCR already exist. Closing the Arabic
   gaps (form filling refuses non-Latin text, Arabic Edit Text, Arabic fonts) would make this concrete.
4. **Price.** Pro at $2.99/mo is below iLovePDF ($4–7) and Smallpdf (≈$9–15), but only matters once Pro
   contains something people need.

Not worth chasing: tool count against PDF24 (110 free tools), the AI breadth of Adobe, enterprise SSO.

## 6. Existing tools: improve before adding

Improving what exists gives more value than new tools. Measurable changes, in order:

1. **Next-step chaining on the result card** (e.g. after Merge: Compress, Protect, Add page numbers), carrying
   the output file in memory. Today related tools appear only in the SEO block below the page. Measure:
   share of sessions with 2+ tool runs (`tool_run` already records runs).
2. **Fix the Free cloud-size mismatch.** `CloudShared.tsx:28` hard-codes 100 MB while Free is 50 MB server-side,
   so a Free user uploads 60 MB and only then gets refused. Use the plan limit before upload, and give the 413
   message a "compress or split first" hint. Measure: `upload_rejected` events.
3. **Compress:** add object-stream/font clean-up and a "target size" option (e.g. under 1 MB), which is also a
   common search intent. Measure: median size reduction per run (log ratio, not the file).
4. **PDF→Word/Excel:** table detection is the most visible quality gap. Measure: error rate and repeat use.
5. **Fill form and Sign with Arabic/Unicode text** (embed a Unicode font instead of Helvetica).
6. **Batch on single-file tools** (compress, protect, watermark, page numbers, convert): browser-side, no
   server cost. Free 3 files is already declared in `plans.ts` but not wired.
7. **Compare:** add a page-image visual diff mode.
8. **Clarify the pricing copy:** the Merge FAQ says "no fixed limit" while files are capped at 500 MB; Pro
   lists "planned" items.

## 7. Business model

- **Free vs Pro is not a clear trade.** All 43 non-AI tools are Free (`FREE_FEATURES`). Pro's tagline is
  "Planned paid offer…" (`plans.ts:119`) and four of its feature bullets say "planned" (2 GB uploads, batch, 50 GB
  storage). Translation is marked "Planned" in the pricing matrix although it works. A visitor cannot see what
  they would pay for.
- **AI cost is not modelled.** Pro AI is "unlimited" in `plans.ts`, but the server caps it at 30/min and
  200/day, and requests can carry up to 1.2 M characters (`ai/types.ts:67`). On the free Groq key (8K tokens/min
  for the whole site) a handful of paying users would hit "try again" errors; on a paid model, one heavy user's
  200 large requests a day would cost more than $2.99. Tokens per request are already logged in `usage_event`,
  so real cost per user can be measured before setting limits.
- **What genuinely justifies paying** (it costs the site money or is premium elsewhere): AI with stated monthly
  quotas, server high-fidelity conversion (PDF→Office already Pro), batch and workflows, larger server files,
  certified signatures if ever built, no ads. Local tools should stay Free: they cost nothing and are the
  differentiator.
- **Checkout reliability before going live:** add daily reconcile, use `current_period_end` as a safety net,
  add `livemode` to subscriptions and filter all revenue queries (or wipe test rows at the switch), and alert
  on webhook errors.
- **Ads vs privacy positioning:** AdSense on Free pages widens the CSP and conflicts with a privacy-first
  message. Keep ads off tool workspaces, account and admin pages; decide after measuring Pro conversion.
- **Metrics needed (all collectible from existing tables):** visitors → tool run → limit hit / Pro wall →
  /pricing → checkout started → paid; Free→paid conversion by signup week; MRR, churn %, ARPU, AI cost per Pro
  user. Abandoned checkouts need `checkout.session.expired` recorded.

No prices, demand or conversion rates are assumed here; the owner's chosen prices are kept.

## 8. SEO and growth

**Verified on the live site:** 324 URLs (54 paths × 6 locales) in the sitemap with reciprocal hreflang and
x-default; self-canonicals; real 404 with noindex; localized titles (50–61 chars) and descriptions (≤160);
per-tool OG images; WebApplication + BreadcrumbList + FAQPage JSON-LD; fr/ar/de/es/it pages genuinely
translated; Googlebot and header-less crawlers are not redirected by the language 307.

**Issues**

- Tool pages carry about 450–550 words in an identical template across 288 pages: thin for head terms.
- Cannibalisation: `edit-pdf` vs `pdf-editor`; overlaps `ocr-pdf`/`searchable-pdf`/`scan-to-pdf`.
- Missing high-intent pages: jpg-to-pdf, png-to-pdf, flatten-pdf, "reduce PDF to 1 MB/100 KB", pdf-to-markdown.
  (Intents are common PDF queries; no search volumes were measured.)
- `/blog` is empty and noindexed but linked from the footer. No `lastmod` in the sitemap.
- `/og/*.png` served with `max-age=0`; gzip only (no Brotli); ~640 KB JS on the home page; home HTML ~376 KB.
- Small French leftovers ("Contact:", mailto text, "Espace IAPRO" vs "Espace IA").
- Lighthouse numbers in `docs/PERFORMANCE.md` are lab-only from 2026-09-29; no field data yet.

**Growth levers worth doing:** add the missing intent pages as real tools or aliases (not keyword variants);
merge or differentiate `pdf-editor`; write 10–20 genuine how-to guides that link to tools (fr and ar first, where
competition is likely thinner — estimate, not measured); add `lastmod`; connect Search Console to get real query
data before writing more pages.

## 9. Prioritised roadmap

### P0 — Critical security

None confirmed. Nothing found that exposes documents, accounts or money.

### P1 — Essential (before live payments or heavy traffic)

| # | Item | Evidence | Benefit | Effort | Dependencies / cost | Success measure | Why P1 |
|---|---|---|---|---|---|---|---|
| 1 | **Make Pro sellable and its AI affordable**: real Pro list (AI with a monthly quota, high-fidelity conversion, batch, no ads), remove "planned" copy, paid AI provider or per-plan token budget, show remaining quota | `plans.ts:119-163`, `ai/types.ts:67`, Groq free key | Pro becomes something to buy; no loss per user | M | Owner decisions on quota and provider; inference cost per request (measure from `usage_event.tokens` first) | Pro conversion rate; AI cost per Pro user < price | Payments are about to go live with an offer that cannot hold |
| 2 | **Billing reliability**: daily reconcile, `current_period_end` safety net, `livemode` column + filter, webhook-error alert, "resync user" button | `services/billing/sync.ts`, `admin/billing.ts` (no livemode filter) | No lost or free-riding subscriptions; honest revenue | M | Stripe API; one timer | 0 entitlement mismatches; 0 unprocessed webhook errors > 1 h | Money correctness |
| 3 | **M1 sign-in lockout** | §4 M1 | Sign-in can't be frozen site-wide | S | None | Load test: table full → captcha, not 429 | Availability of every account |
| 4 | **M2 conversion slots** | §4 M2 | Converter can't be held by 3 slow clients | S | Apache `RequestReadTimeout` (owner OK for the vhost) | Slow-upload test frees slots in ≤ 30 s | Availability |
| 5 | **M3 retention and erasure** | §4 M3 | GDPR erasure is complete; less stored data | S–M | Owner sets retention periods; privacy text update | Deleted account leaves no tickets/files/user_id | Legal exposure grows with every ticket |
| 6 | **Health truthfulness**: `/api/health` checks the DB; Health pings the processing service | `api/health/route.ts`, `admin/health.ts` | Watchdog catches DB failures | S | None | Simulated DB failure triggers the watchdog mail | An outage could go unnoticed |
| 7 | **Free cloud-size guard** uses the plan limit | `CloudShared.tsx:28` | No wasted uploads, fewer errors | S | None | `upload_rejected` count drops | Broken user flow |

### P2 — High-value product improvements

| # | Item | Effort | Measure |
|---|---|---|---|
| 1 | Next-step chaining on result cards (§6.1) | S–M | Sessions with 2+ tool runs |
| 2 | Admin: registered DAU/WAU/MAU, Free→paid conversion, churn %, ARPU, AI cost per user (from existing tables) | M | Owner can answer "are we growing" without SQL |
| 3 | Admin ops card: disk %, DB size trend, last backup and watchdog result (status JSON written by the scripts) | S | Backup age visible in /admin |
| 4 | Admin tool reliability: success rate and p50/p95 duration per tool per day from `usage_event`/`tool_run` | S | Slowest/failing tools visible |
| 5 | Security drill-down: short-retention offender table (IP /24, account), webhook-signature and customer-route 401/403 counters, per-user failed-login flag | M | Attacks attributable within minutes |
| 6 | Batch on single-file tools (browser) | M | Files per run; Pro upgrades from batch wall |
| 7 | Unicode/Arabic in form filling and signatures | M | Non-Latin form fills succeed |
| 8 | Compress: target size + structure clean-up | M | Median reduction on text PDFs |
| 9 | SEO: jpg-to-pdf, png-to-pdf, flatten-pdf pages; resolve `pdf-editor`/`edit-pdf`; `lastmod`; Search Console | S–M | Impressions/clicks per new page |
| 10 | Low security items L1, L2, L5, I1, I2 | S | — |

### P3 — Competitive growth

| # | Item | Effort | Note |
|---|---|---|---|
| 1 | Offline mode (PWA service worker) + "file never leaves your device" proof on local tools | M | Strongest differentiator; no server cost |
| 2 | Saved workflows / presets (e.g. compress → watermark → protect) | M–L | Pro candidate; iLovePDF sells Workflows in Premium |
| 3 | PDF→Word/Excel table fidelity (browser heuristics or a server engine) | L | Server engine adds CPU cost → Pro |
| 4 | Visual compare | M | Free; useful for contracts |
| 5 | Signature verification + metadata inspector (show before removing) | M | Trust features; PDF24 has verification |
| 6 | Blog with 10–20 real guides, fr/ar first | M (ongoing) | After Search Console data |
| 7 | Developer API | L | Only after Pro demand is proven; brings abuse and support load |
| 8 | AI structured extraction (invoices/forms to CSV) | M | Only with per-plan token budgets in place |

## 10. Short lists

**Five most important improvements overall**

1. A Pro plan with real, available benefits and AI quotas that match the price (P1-1).
2. Billing reliability before live keys: reconcile, livemode separation, webhook alerts (P1-2).
3. Next-step chaining between tools (P2-1).
4. Fix the two availability issues M1 and M2 (P1-3, P1-4).
5. Data retention and complete account erasure (P1-5).

**Five strongest new tools / capabilities**

1. Batch mode for the single-file tools.
2. Saved workflows (multi-step presets).
3. Offline mode for the browser tools.
4. Flatten PDF (small, missing, searched).
5. Visual compare (upgrade of the text-only compare).

**Five most valuable admin dashboard additions**

1. Billing health: webhook errors, entitlement mismatches, past-due ages, daily reconcile result, resync button.
2. Registered DAU/WAU/MAU, Free→paid conversion and churn from existing tables.
3. AI cost per day and per Pro user from `usage_event` tokens.
4. Ops card: disk, DB size, last backup, last watchdog run.
5. Tool reliability: success rate and p95 duration per tool.

**Three remaining security priorities**

1. M1: site-wide sign-in lockout via the full throttle table.
2. M2: conversion slots held by slow uploads.
3. M3: support data kept forever and incomplete erasure.

**The single best thing to build first: the Pro offer and its AI budget (P1-1).**
Security has no open critical issue and the tools mostly work, so neither is the bottleneck. Stripe is about to
go live, and today a buyer gets AI that is marked "unlimited" while running on a free, site-wide 8K-tokens-per-minute
key, next to a list of "planned" features. Charging for that risks refunds, chargebacks and support load. If
it were served from a paid model without quotas instead, a single heavy user could cost more than they pay.
The data needed to set honest quotas (`usage_event` tokens) already exists. Billing reliability (P1-2) should
ship in the same release, because both have to be in place before the first live payment.
