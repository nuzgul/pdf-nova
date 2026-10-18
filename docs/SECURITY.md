# Security — PDF NOVA web (pdf-nova.com)

Security hardening round of 2026-10-18 (owner request: "MASTER SECURITY HARDENING PROMPT", full text in
docs/history/owner-requests.md). This file is the living reference: what protects the site, how to configure it,
and what is still open. Checklist used: OWASP ASVS 4/5 and the OWASP File Upload Cheat Sheet.

Status words: **Fixed + verified** (code + passing test), **Implemented, not fully verified** (code + unit test,
not yet checked on the live site), **Not fixed**, **Needs external configuration** (owner action).

## 1. Restore point and rollback

- Git: tag `restore/before-security-hardening-20261018` = `c7877c8` (the live branch before this round; live was
  later moved to `68f936c` by the analytics session, which this branch has merged).
- Server (taken at deploy time, same convention as every release): code tarball
  `/root/pdf-nova-code-before-security-<stamp>.tgz`, image `pdf-nova-app:before-security-<stamp>`, accounts DB
  `/root/auth-before-security-<stamp>.sqlite` (`VACUUM INTO`, integrity checked).
- Rollback: `sudo docker tag pdf-nova-app:before-security-<stamp> pdf-nova-app:latest` then
  `docker compose -f compose.shared.yml up -d --no-build app`. The new table `security_event` and the support/ticket
  counters are harmless to the old code. Compose changes (limits, Gotenberg deny list) roll back with the code
  tarball (`git checkout restore/before-security-hardening-20261018 -- compose.shared.yml`).

## 2. Architecture (what is exposed)

Next.js 16 app (standalone, non-root, read-only container on 127.0.0.1:3107) behind Apache (TLS, HTTP/2) on the
shared OVH VPS, plus a Gotenberg container on an internal network without internet. Accounts: Better Auth 1.7 on
node:sqlite (`auth_data` volume). Most PDF tools run in the browser; only these routes take user content on the
server: `/api/convert` (Gotenberg), `/api/process` (worker, not deployed), `/api/ai`, `/api/ai/translate`, support
tickets/attachments, Better Auth `/api/auth/*`, account/admin/billing JSON routes, analytics/ads beacons.

## 3. Findings and status

See section 9 for the full table. Summary of what this round changed:

| #   | Finding                                                                                                                                                                                | Severity                                                  | Status                                            |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- |
| 1   | Next.js 16.3.6: ISR/SSG cache poisoning (self-hosted), image-optimizer SSRF, draft-mode leak (GHSA-4jqv-mc3x-m676, -mcj8-r9mp-w47p, -cjq9-62q9-8jv4, -3w37-wq28-93x7, -f87g-xv8r-7p7x) | High                                                      | Fixed (16.3.8), not yet deployed                  |
| 2   | Gotenberg `CHROMIUM_DENY_LIST='^https?://.*'` replaced Gotenberg's default `file:` block → uploaded HTML could embed `file:///etc/...` or other jobs' files under `/tmp`               | High (potential; runtime probe on live was not permitted) | Fixed in compose, verify after deploy             |
| 3   | App container without memory/CPU/pids limits; no cap on concurrent conversions → many large uploads could exhaust the shared server                                                    | High                                                      | Fixed (limits + in-flight caps)                   |
| 4   | Guest ticket replies: unlimited 5 MB attachments + one staff mail per reply (disk fill, mail flood)                                                                                    | High                                                      | Fixed                                             |
| 5   | No bot check anywhere; junk sign-ups mail any address and are never cleaned                                                                                                            | High                                                      | Implemented (Turnstile, off until keys) + cleanup |
| 6   | AI: no per-account limit, Pro fair-use cap `null` by default                                                                                                                           | High                                                      | Fixed (per-account rate limit, default 200/day)   |
| 7   | Admin 2FA gate trusted the account flag: sessions created before 2FA was turned on became admin sessions                                                                               | Medium                                                    | see §4                                            |
| 8   | Session-limit ticket issued after the password, before 2FA                                                                                                                             | Medium                                                    | see §4                                            |
| 9   | Bodies read before entitlement checks / sizes trusted from Content-Length (chunked bypass)                                                                                             | Medium                                                    | Fixed                                             |
| 10  | Mail counter / ticket counter fill → all auth mail dropped                                                                                                                             | Medium                                                    | see §4                                            |
| 11  | Blocked e-mails could still open tickets; ticket confirmation mailed attacker text                                                                                                     | Medium                                                    | Fixed                                             |
| 12  | Converter output unbounded                                                                                                                                                             | Medium                                                    | Fixed (200 MB)                                    |
| 13  | Webhook duplicate deliveries could both send e-mails                                                                                                                                   | Low                                                       | Fixed (atomic claim)                              |
| 14  | Low auth items (password guessing behind a session, revokeOtherSessions optional, rank check, preview `//` redirect, admin re-auth)                                                    | Low                                                       | see §4                                            |
| 15  | `Server: Apache/2.4.68 (Debian)` banner                                                                                                                                                | Low                                                       | Needs owner (server-wide `ServerTokens Prod`)     |
| 16  | CSP `script-src 'unsafe-inline'` (static pages, no nonces)                                                                                                                             | Low                                                       | Not fixed (documented trade-off)                  |
| 17  | Dev-only advisories (braces/micromatch via tailwindcss-v3, eslint plugin; postcss-selector-parser)                                                                                     | Low                                                       | Not fixed (not in the production image)           |

## 4. Authentication and accounts

(filled in below after the auth work landed)

## 5. Bot and spam protection

- **Cloudflare Turnstile** (`src/services/security/turnstile.ts`, widget `src/components/ui/Turnstile.tsx`):
  verified on the server (secret, hostname = the site's, action per form, one-time token, 8 s timeout). Off until
  `TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` are set (the site key is public and read at build time for the
  CSP: rebuild after setting it). Missing token → 400 `captchaRequired` (message explains how to unblock
  challenges.cloudflare.com or e-mail support@pdf-nova.com); invalid → 403 `captchaFailed`; **Cloudflare outage →
  the request is let through** (rate limits and mail caps still apply) and counted as `captcha_unavailable`.
- Where: new support tickets; sign-up, password reset, verification resend; sign-in only after repeated failures
  (escalation) — see §4.
- Honeypot + minimum fill time on support tickets (existing), now counted (`spam_blocked`).
- Rate limits (per client IP, IPv6 per /64; `src/services/api/rate-limit.ts`) and per account for AI.

## 6. Uploads and file processing

- One shared reader (`readUpload`): byte-counted while reading (chunked uploads without Content-Length are capped
  too), plan limit capped at 100 MB in memory, extension + magic-byte check, sanitized names never sent to the
  converter or written to disk. Apache caps bodies at 10 MB everywhere and 110 MB on `/api/convert|process`.
- Concurrency (`src/services/api/capacity.ts`): at most 3 conversions, 2 processing jobs, 4 AI calls at a time per
  app process; more → 503 `SERVER_BUSY` + `Retry-After: 30`, counted as `capacity_full`.
- Gotenberg: no network (internal Docker network + deny list for http/ws/ftp), no local files outside its own
  `/tmp` job folder, JavaScript off, 90 s timeout, queue 8, 2 GB / 1 CPU / 256 pids, all capabilities dropped.
  Results above 200 MB are refused.
- App container: non-root, read-only root, `/tmp` tmpfs 256 MB, all capabilities dropped, no-new-privileges,
  1.5 GB / 1.5 CPU / 512 pids.
- Nothing uploaded is stored except support attachments (random 32-hex names, mode 0600, per-ticket caps,
  served as downloads with `CSP: sandbox`, owner/guest-key/RBAC checks — no IDOR).

## 7. Monitoring (admin → Security)

`/admin/security` (`security.read` = Super Admin, Admin): alerts, per-type counters (today / 7 d / 30 d / last
seen), 30-day chart, processing errors by code, refused admin actions, configuration status (Turnstile, SMTP,
admins with 2FA). Storage: table `security_event` = one row per UTC day and type with a count — no IP, e-mail,
account id, token or document data; 90-day retention. Thresholds: `ALERT_THRESHOLDS` in
`src/services/security/report.ts`. Alert e-mails for thresholds are not implemented (the server watchdog already
mails on outages, docs/ALERTS.md).

## 8. Headers and deployment

Live headers (checked 2026-10-18): CSP (enforced), HSTS 2 years + includeSubDomains, X-Content-Type-Options,
Referrer-Policy strict-origin-when-cross-origin, X-Frame-Options DENY + `frame-ancestors 'none'`, COOP,
Permissions-Policy; HTTP and www → 301 https://pdf-nova.com; `.git` 403, `.env`/`package.json`/DB paths 404; no
CORS headers. Turnstile adds `https://challenges.cloudflare.com` to `script-src`/`frame-src` only when configured.
Apache vhost (repo copy `deploy/apache-pdf-nova.com.conf`): now also drops client-sent `X-Forwarded-Host`/`-Server`
and sets per-route body caps — **apply on the server** (owner OK needed for Apache changes).

## 9. Owner actions (external configuration)

1. Turnstile: Cloudflare dashboard → Turnstile → Add widget (hostname `pdf-nova.com`, mode **Managed**) → put the
   site key and secret key in the server `.env` (`TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) → rebuild.
2. Apache: copy the new lines of `deploy/apache-pdf-nova.com.conf` into the live vhost; `ServerTokens Prod` +
   `ServerSignature Off` in `/etc/apache2/conf-available/security.conf` (affects every site on the VPS — banner
   only).
3. After deploy: confirm the Gotenberg deny list (an HTML file with `<iframe src="file:///etc/passwd">` must
   convert to a PDF without that content).

## 10. Maintenance

- Monthly: `npm audit --omit=dev` (production dependencies must show 0); patch Next.js / Better Auth / Stripe
  minor releases promptly; re-check `gotenberg/gotenberg` releases (pinned tag in all three compose files).
- After changing a public form: keep its Turnstile action name and server check in sync.
- Look at `/admin/security` weekly; investigate any alert.
