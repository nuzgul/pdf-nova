# PDF NOVA admin dashboard — report

Private administration at **https://pdf-nova.com/admin** (2026-10-16). English only, `noindex`, never linked from the
customer navigation.

## 1. Audit of the existing system (before this work)

| Area                | Found                                                                                                                                                                       | State                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Framework / hosting | Next.js 16 App Router, Docker on the OVH VPS behind Apache (`compose.shared.yml`)                                                                                           | real                    |
| Database            | One SQLite file (`node:sqlite`) for accounts: Better Auth tables `user`, `session`, `account`, `verification`, `twoFactor` (`AUTH_DB_PATH`, volume `auth_data`)             | real                    |
| Auth                | Better Auth 1.7: email+password, Google/Microsoft/Facebook, TOTP two-factor with backup codes, DB sessions (HttpOnly, Secure, SameSite=Lax), per-IP and per-email throttles | real                    |
| Roles               | none — no admin code at all                                                                                                                                                 | missing                 |
| Plans               | `src/lib/entitlements/plans.ts`: Free / Pro ($9/mo yearly) / Enterprise ($24/seat/mo, min 5); `user.plan` column; no Lifetime plan                                          | config only             |
| Billing             | `services/billing.ts` stub (always "not configured"); STRIPE_* env names reserved, unused; no webhook                                                                       | missing                 |
| AI                  | `/api/ai`, `/api/ai/translate`: Claude if `ANTHROPIC_API_KEY`, else Groq (`openai/gpt-oss-120b`), Pro only                                                                  | real, no usage tracking |
| Server processing   | `/api/convert` (Gotenberg/LibreOffice/CloudConvert), `/api/process/*` (processing service); temp files deleted per request                                                  | real, no job tracking   |
| Storage             | no PDF NOVA-managed storage; users' own drives (Google Drive/Dropbox/OneDrive) from the browser                                                                             | none                    |
| Ads / rewards       | none on the website (AdMob is the Android app only)                                                                                                                         | none                    |
| Support             | footer email addresses only, no tickets                                                                                                                                     | none                    |
| CMS                 | none: all content in code and translation files                                                                                                                             | none                    |
| Analytics           | none (no script, no telemetry)                                                                                                                                              | none                    |
| Health              | `/api/health`: configuration booleans only                                                                                                                                  | partial                 |

## 2. Architecture

- **Pages**: `src/app/[lang]/(admin)/admin/*` (server components, `force-dynamic`, English only — other locales 404).
  `/admin` is rewritten to `/en/admin` by the locale proxy like every page.
- **Gate** (`src/services/admin/guard.ts → getAdminGate`): session cookie → `admin_member` row (active, known role) →
  verified email → **two-factor on**. Every page calls `adminPage(permission)` itself (layouts are not re-run on every
  navigation), and every mutation goes through `adminRoute(permission, handler)`: per-IP rate limit (`admin`, 120/min),
  same-Origin check on non-GET, the gate, the permission, then `requirePermission()` for per-action rights. Refusals of
  signed-in admins are written to the audit log.
- **RBAC** (`src/services/admin/rbac.ts`, pure, unit-tested): SUPER_ADMIN (all), ADMIN (all but team.write and
  users.plan.grant), BILLING_MANAGER (overview, billing, users.read), SUPPORT_AGENT (overview, users.read, support.read/write,
  users.sessions.revoke), CONTENT_EDITOR (overview, tools.read), READ_ONLY_ANALYST (read-only operational modules).
  Roles live only in the database; the browser never supplies one.
- **Bootstrap** of the first Super Admin: `ADMIN_BOOTSTRAP_EMAIL` in the server `.env`. While no active Super Admin
  exists, the account with that **verified** email is promoted on its first visit to /admin (audited as
  `team.bootstrap`). Not the first user, not an email domain; ignored once a Super Admin exists. Later admins are added by
  a Super Admin on the Admin Team page (existing verified accounts only).
- **Telemetry** (`src/services/admin/usage.ts`): `trackUsage()` wraps every AI call, conversion and processing request
  and stores one `usage_event` row: kind, tool, provider, model, outcome, error code, duration, provider-reported token
  counts (via `noteModelUsage()` in `anthropic.ts` / `groq.ts`), account id and plan. **Never** file names, contents,
  prompts, answers or extracted text. Browser tools send nothing. Collection starts with this release; older history
  does not exist and is never invented.
- **Site switches** (`src/services/admin/settings.ts`, table `site_setting`, validated JSON): registrations open, AI
  enabled, server processing enabled, AI fair-use cap per account/day, operational notice, tools in maintenance, AI
  price table (for cost estimates). Enforced on the server: sign-up hook + `/sign-up/email` before-hook,
  `enforce.ts` in `/api/ai*`, `/api/convert`, `/api/process/*`. Tool pages (static) read `/api/tool-status` to show the
  maintenance message / notice.
- **Suspension**: `user.suspended` (Better Auth additional field, `input: false`). Suspending deletes every session; the
  session-create hook refuses new sign-ins (`ACCOUNT_SUSPENDED`).

## 3. Database changes (all additive, applied automatically at start-up)

- Better Auth migration adds column `user.suspended` (integer, null/0 = active).
- `src/services/admin/schema.ts` (`CREATE … IF NOT EXISTS`): `admin_member`, `admin_audit` (+ triggers that refuse
  UPDATE/DELETE: append-only), `usage_event` (+ indexes), `site_setting`.
- Rollback: the previous image ignores these tables/column; nothing existing is altered.

## 4. Modules

| Module          | Status                                                                                                                                                                                                                                                          | Data source                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Dashboard       | working: users (total, verified, 2FA, new + trend, signed-in, suspended, by plan, registrations/day), server jobs and AI requests/day with errors, alerts from switches and error rates; 7/30/90-day ranges                                                     | `user`, `session`, `usage_event`        |
| Users           | working: server-side search (email/name/id, wildcard-safe), plan/status/date filters, pagination; detail with sign-in methods, 2FA, sessions, quotas, 30-day usage; suspend/reactivate (reason), end one/all sessions, complimentary plan (Super Admin, reason) | Better Auth tables                      |
| Subscriptions   | plan catalogue + accounts per plan; **billing: configuration required** (no Stripe)                                                                                                                                                                             | `plans.ts`                              |
| AI & APIs       | working: engine/models, requests/tokens/errors by day, model and tool, top accounts, plan quotas, fair-use cap, emergency switch, price table → cost **estimates** (no prices assumed)                                                                          | `usage_event`, env (names only)         |
| PDF Tools       | working: registry with status, tier, processing, server runs/failures/avg time; maintenance on/off with message                                                                                                                                                 | registry, `usage_event`, `site_setting` |
| Processing Jobs | working: paginated server requests with type, tool, provider/model, state/error code, duration. No retry/cancel: jobs are synchronous and their files deleted (truthfully stated)                                                                               | `usage_event`                           |
| Analytics       | working: server usage per day, most-used server tools, requests by plan                                                                                                                                                                                         | `usage_event`                           |
| System Health   | working: live checks (SQLite query + size, auth/mail config, AI provider `/models` endpoint, Gotenberg `/health`, processing service config, billing), 24 h job error rate, build id / Node / start time                                                        | live checks                             |
| Audit Logs      | working: filter by action prefix / admin, pagination; append-only                                                                                                                                                                                               | `admin_audit`                           |
| Admin Team      | working (Super Admin): grant/change role by email, disable/enable/remove, last-Super-Admin and self-change protection, role → permission table                                                                                                                  | `admin_member`                          |
| Settings        | working: sign-ups, server processing, operational notice                                                                                                                                                                                                        | `site_setting`                          |
| Cloud Storage   | truthful "does not exist yet" + quota table from entitlements                                                                                                                                                                                                   | `plans.ts`                              |
| Advertising     | Google AdSense, Free plan only; inactive until `ADSENSE_PUBLISHER_ID` (docs/ADVERTISING.md): placements + slot ids, own request/fill counters, ads.txt check, launch checklist; revenue stays in AdSense                                                        | `site_setting.ads`, `ad_daily`          |
| Content & SEO   | working: per-page SEO, tool texts/FAQ, homepage text, blog; Draft → Preview → Publish per language (docs/CONTENT_CMS.md)                                                                                                                                        | `content_entry`                         |
| Support         | working: tickets from /support, internal notes, email replies, status/priority/assignee (docs/SUPPORT_TICKETS.md)                                                                                                                                               | `support_*` tables                      |

## 4b. Actions column (2026-10-18)

Every admin table with per-row operations ends with an **Actions** column: tools Deactivate/Activate (server-rendered
maintenance message, APIs refuse), users Suspend/Block email/Delete (`UserActions`), tickets Open/Close/Reopen,
subscriptions Open, blog Publish/Unpublish, plus the existing team, refund, unblock and price buttons. Each button
posts to the same `/api/admin/*` route as before (RBAC, Origin check, audit). See docs/HANDOFF.md 2026-10-18 04:20.

## 5. Security tests

- Unit (`src/services/admin/*.test.ts`, 12): RBAC matrix; audit append-only; settings validation and corrupted-row
  fallback; server-side tool/AI blocking and fair-use cap; team rules (verified only, no self-change, last Super Admin);
  user search (wildcards literal), pagination, no secret fields, suspension blocks sign-in and ends sessions, session
  revoke is user-scoped (IDOR), paused sign-ups; metrics count real rows and fill empty days.
- E2E (`tests/e2e/admin.spec.ts`, 2): guest → sign-in redirect, API 403 without Origin / 401 without session; customer
  → Access denied page and API 403 (a forged browser "role" changes nothing); admin row without 2FA → "Two-factor
  required" and API 403; Super Admin with 2FA: real counts, noindex, search → suspend (customer signed out and refused)
  → reactivate, tool maintenance visible on the public page and removed, invalid values 400, audit entries listed;
  role downgraded on the server → pages "No access" and APIs 403 with audited refusals; admin row removed → denied.

## 6. Remaining blockers / configuration

1. **Stripe billing** (checkout, subscriptions, invoices, webhooks, refunds): not built; needs the owner's Stripe account.
   Revenue/MRR/ARR stay "configuration required" until then.
2. **Lifetime plan**: not in the plan catalogue.
3. **Content & SEO editor, Advertising, PDF NOVA cloud storage**: not built (truthful placeholder pages). Support
   tickets: built (docs/SUPPORT_TICKETS.md).
4. Plan prices/limits are edited in code (shipped by deploy) — no live price editing by design.
5. Bootstrap: set `ADMIN_BOOTSTRAP_EMAIL` to the owner's verified account email in the server `.env`, turn on two-factor
   on that account, open /admin.

## 7. Deployment (2026-10-16 18:40 UTC)

Backups first (code archive, Docker image tag, accounts database via `VACUUM INTO`, `.env`), then the usual upload,
stale-file check (0) and rebuild. Verified live: all public pages 200; `/admin` and sub-pages redirect guests to
`/sign-in?next=%2Fadmin`; `/api/admin/*` 403 without Origin and 401 without a session; `/api/tool-status` public and
harmless; admin tables and `user.suspended` present; no admin URL in the sitemap or homepage; client bundles contain no
secret values. Rollback: retag `pdf-nova-app:before-admin-20261016-183935` to `latest` and `up -d --no-build`.
