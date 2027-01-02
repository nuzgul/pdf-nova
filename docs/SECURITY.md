# Security — PDF NOVA web (pdf-nova.com)

Security hardening round of 2026-10-18 (owner request: "MASTER SECURITY HARDENING PROMPT", full text in
docs/history/owner-requests.md). This file is the living reference: what protects the site, how to configure it,
and what is still open. Checklist used: OWASP ASVS 4/5 and the OWASP File Upload Cheat Sheet.

Status words: **Fixed + verified** (code + passing test), **Implemented, not fully verified** (code + unit test,
not yet checked on the live site), **Not fixed**, **Needs external configuration** (owner action).

## 1. Restore point and rollback

- Git: tag `restore/before-security-hardening-20261018` = `c7877c8` (the live branch before this round; live was
  later moved to `2f5410b` by other sessions; this branch has merged it).
- Server (taken before the 03:33 UTC deploy): code tarball `/root/pdf-nova-code-before-security-20261018-032651.tgz`,
  image `pdf-nova-app:before-security-20261018-032651`, accounts DB `/root/auth-before-security-20261018-032651.sqlite`.
- Rollback: `sudo docker tag pdf-nova-app:before-security-20261018-032651 pdf-nova-app:latest` then
  `docker compose -f compose.shared.yml up -d --no-build app`. The new table `security_event` and the support/ticket
  counters are harmless to the old code. Compose changes (limits, Gotenberg deny list) roll back with the code
  tarball (`git checkout restore/before-security-hardening-20261018 -- compose.shared.yml`).

## 2. Architecture (what is exposed)

Next.js 16 app (standalone, non-root, read-only container on 127.0.0.1:3107) behind Apache (TLS, HTTP/2) on the
shared OVH VPS, plus a Gotenberg container on an internal network without internet. Accounts: Better Auth 1.7 on
node:sqlite (`auth_data` volume). Most PDF tools run in the browser; only these routes take user content on the
server: `/api/convert` (Gotenberg), `/api/ai`, `/api/ai/translate`, support
tickets/attachments, Better Auth `/api/auth/*`, account/admin/billing JSON routes, analytics/ads beacons.

## 3. Findings and status

Statuses as of 2026-10-18. **Live since 03:33 UTC** (`cdc4945`). "Verified" means unit/e2e tests or a local run
against a production build or dev server; "verified live" means checked on pdf-nova.com / the VPS (15:40 UTC).

| #   | Finding                                                                                                                                                 | Severity           | Status                                                                                                                                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Next.js 16.3.6: ISR/SSG cache poisoning (self-hosted), image-optimizer SSRF, draft-mode leak (GHSA-4jqv-mc3x-m676, -mcj8-r9mp-w47p, -cjq9-62q9-8jv4, …) | High               | Fixed and verified (16.3.8 live; `npm audit --omit=dev` = 0; build + e2e pass)                                                                                                                                                                         |
| 2   | No bot check anywhere; junk sign-ups mail any address and are never cleaned                                                                             | High               | Fixed and verified live (2026-10-18 15:55 UTC): widget "PDF NOVA" in the hanoonlabs Cloudflare account; no token → 400, fake token → 403, a real token with the wrong action → 403, a real `password_reset` token → 200                                |
| 3   | App container without memory/CPU/pids limits; no cap on concurrent conversions (many large uploads could exhaust the shared server)                     | High               | Fixed and verified: in-flight caps (unit); container limits verified live (1.5 GiB, pids 512, cap_drop ALL)                                                                                                                                            |
| 4   | Guest ticket replies: unlimited 5 MB attachments + one staff mail per reply (disk fill, mail flood)                                                     | High               | Fixed and verified (unit + support e2e)                                                                                                                                                                                                                |
| 5   | AI: no per-account limit; Pro fair-use cap `null` by default                                                                                            | High               | Fixed and verified (unit): per-account 30/min, default 200/day (admin can change/clear)                                                                                                                                                                |
| 6   | Admin 2FA gate trusted the account flag: sessions created before 2FA was turned on became admin-capable                                                 | Medium             | Fixed and verified (unit): turning 2FA on deletes the account's other sessions                                                                                                                                                                         |
| 7   | Session-limit ticket (lists sessions + addresses, can revoke them) issued after the password, before 2FA                                                | Medium             | Fixed and verified (unit): limit enforced after the second factor                                                                                                                                                                                      |
| 8   | Bodies read before entitlement checks; sizes trusted from Content-Length (chunked bypass)                                                               | Medium             | Fixed and verified (unit): byte-counted readers, AI entitlement before the body                                                                                                                                                                        |
| 9   | Auth mail counter (10k recipients) could be filled so every verification/reset mail is dropped                                                          | Medium             | Fixed and verified (unit): oldest recipient evicted                                                                                                                                                                                                    |
| 10  | Blocked e-mails could open tickets; guest confirmation mail carried the attacker's subject to any inbox                                                 | Medium             | Fixed and verified (unit)                                                                                                                                                                                                                              |
| 11  | Converter output unbounded                                                                                                                              | Medium             | Fixed (200 MB cap, shared reader unit-tested); not exercised against Gotenberg here                                                                                                                                                                    |
| 12  | Gotenberg `CHROMIUM_DENY_LIST='^https?://.*'` replaced Gotenberg's default `file:` block                                                                | Medium (potential) | Fixed and verified live: tighter list active; an HTML job with `<iframe src="file:///etc/passwd">` converts and Gotenberg logs the URL as denied (whether the old list was exploitable stays unconfirmed: the 2026-10-03 run did not render it either) |
| 13  | Password guessing behind a stolen session (change password / 2FA enable / backup codes limited per IP only)                                             | Low                | Fixed and verified (unit): wrong passwords counted per account                                                                                                                                                                                         |
| 14  | Change password: signing out other devices was optional                                                                                                 | Low                | Fixed and verified (unit): always on                                                                                                                                                                                                                   |
| 15  | High-impact admin actions on 7-day-old sessions                                                                                                         | Low                | Fixed and verified (unit): team changes, user delete, refunds need a sign-in < 60 min old                                                                                                                                                              |
| 16  | Support agent could sign out Super Admins (no rank check on revoke)                                                                                     | Low                | Fixed and verified (unit)                                                                                                                                                                                                                              |
| 17  | Preview-exit redirect built from a `//…` Referer path                                                                                                   | Low                | Fixed                                                                                                                                                                                                                                                  |
| 18  | Webhook duplicate deliveries could both send "subscription started" mails                                                                               | Low                | Fixed and verified (unit): atomic event claim                                                                                                                                                                                                          |
| 19  | Client-sent `X-Forwarded-Host` passes through Apache (redirects checked live: all relative, not exploitable)                                            | Low                | Fixed live (2026-10-18 15:57 UTC): `RequestHeader unset X-Forwarded-Host/-Server early` in the vhost                                                                                                                                                   |
| 20  | One 110 MB body cap for every route                                                                                                                     | Low                | Implemented live: 10 MB default, 110 MB on `/api/convert` (config valid; the app refuses oversized bodies first on every route tried, so the Apache cap is a backstop not observed directly)                                                           |
| 21  | `Server: Apache/2.4.68 (Debian)` banner                                                                                                                 | Low                | Fixed live: `ServerTokens Prod`, `ServerSignature Off` (server-wide; header now `Server: Apache`)                                                                                                                                                      |
| 22  | CSP `script-src 'unsafe-inline'` (static pages cannot use nonces)                                                                                       | Low                | Not fixed (documented trade-off)                                                                                                                                                                                                                       |
| 23  | Dev-only advisories (braces/micromatch via tailwindcss-v3 and eslint-config-next; postcss-selector-parser)                                              | Low                | Not fixed (not in the production image; `npm audit fix --force` would break the design tooling)                                                                                                                                                        |
| 24  | Rate limits group IPv6 by /64: one /48 holder gets many buckets                                                                                         | Low                | Not fixed (residual; Turnstile and per-account limits cover the costly paths)                                                                                                                                                                          |
| 25  | Rate-limit and throttle counters live in process memory (reset on restart)                                                                              | Low                | Not fixed (single container; documented `ponytail:` ceilings)                                                                                                                                                                                          |

Already sound before this round (audited, unchanged): scrypt passwords + policy; per-email sign-in lockout;
anti-enumeration on sign-in, sign-up and reset; `__Secure-` HttpOnly SameSite=Lax cookies; Better Auth
origin/CSRF checks + `assertSameOrigin` on custom routes; redirect allow-lists; 2FA required for every admin role,
TOTP replay protection, no "trust this device"; OAuth account-linking rules; plan/suspended not user-settable;
RBAC on every admin route + audit log; parameterized SQL everywhere; Markdown rendered without raw HTML; JSON-LD
escaped; no CORS; errors without stack traces; Stripe signature on the raw body + server-side re-read of every
object; support attachments without IDOR; secrets only in the server `.env`, none in git.

## 4. Authentication and accounts

- Turning 2FA **on** ends every other session of the account (the new one is kept).
- 2FA accounts: the session limit is checked after the code, so the "sign one out" ticket never goes to someone
  who only knows the password.
- Wrong current-password attempts (change password, 2FA enable, backup codes) count per account in the same
  hourly allowance as wrong codes; while locked: 429 even with the right password.
- Changing the password always signs out other devices (the checkbox became a note).
- Admin: the 60-minute recent-sign-in rule for team changes, user deletion and refunds was removed at the
  owner's request (2026-11-30); admin still needs 2FA; only a Super Admin can sign out admin accounts; admin JSON bodies are byte-capped.
- Account JSON routes are byte-capped (`readJsonBody`).
- Unconfirmed e-mail sign-ups older than 7 days, never signed in and referenced nowhere (admin, audit, billing,
  support, analytics) are deleted once a day (only when mail is configured).
- Turnstile on sign-up, password reset and verification resend; on sign-in only after 3 recent failures for the
  e-mail or the address (`CAPTCHA_REQUIRED` / `CAPTCHA_FAILED` messages in 6 languages).
- Failed-sign-in counters (2026-10-19, audit M1): per e-mail and per address (IPv6 per /64), 200,000 keys each
  (16-byte hashes, ~30 MB when full). A full table never refuses anyone and never evicts a live counter: an
  e-mail or address it cannot count must pass Turnstile instead (`untracked` in `signin-throttle.ts`).
- Events counted: failed/locked sign-ins, wrong 2FA codes, rejected origins, admin denials (API), security
  changes, blocked e-mails.

## 5. Bot and spam protection

- **Cloudflare Turnstile** (`src/services/security/turnstile.ts`, widget `src/components/ui/Turnstile.tsx`):
  verified on the server (secret, hostname = the site's, action per form, one-time token, 8 s timeout). Off until
  `TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` are set (the site key is public and read at build time for the
  CSP: rebuild after setting it). Missing token → 400 `captchaRequired` (message explains how to unblock
  challenges.cloudflare.com or e-mail support@pdf-nova.com); invalid → 403 `captchaFailed`; **Cloudflare outage →
  the request is let through** (rate limits and mail caps still apply) and counted as `captcha_unavailable`.
- Where: new support tickets; sign-up, password reset, verification resend; sign-in only after repeated failures
  (escalation) — see §4.
- Support replies (no CAPTCHA): 10 per 10 min per address and per ticket; a ticket holds at most 100 messages and
  10 attachments / 25 MB; the staff notification for customer replies goes out at most once per ticket per 10 min.
- Honeypot + minimum fill time on support tickets (existing), now counted (`spam_blocked`).
- Rate limits (per client IP, IPv6 per /64; `src/services/api/rate-limit.ts`) and per account for AI.

## 6. Uploads and file processing

- One shared reader (`readUpload`): byte-counted while reading (chunked uploads without Content-Length are capped
  too), plan limit capped at 100 MB in memory, extension + magic-byte check, sanitized names never sent to the
  converter or written to disk. Apache caps bodies at 10 MB everywhere and 110 MB on `/api/convert`.
- Concurrency (`src/services/api/capacity.ts`): at most 3 conversions and 4 AI calls at a time per
  app process, and one conversion at a time per client address (IPv6 per /64); more → 503 `SERVER_BUSY` +
  `Retry-After: 30`, counted as `capacity_full`.
- Minimum upload speed (2026-10-19, audit M2): the upload is read inside the conversion slot, so it must arrive
  within 20 s + 1 s per 50 KB received, 5 min at most; slower → 400 `uploadTooSlow` (6 languages), counted as
  `upload_rejected`. The same rule in Apache (**applied 2026-10-19 00:35 UTC**, owner OK) in the
  `pdf-nova.com-le-ssl.conf` vhost, so trickling clients are cut before they reach the app:
  `RequestReadTimeout header=20-40,MinRate=500 body=20-300,MinRate=50000` (mod_reqtimeout is per vhost, not per
  Location; the server-wide default stays `body=10,minrate=500` for the other sites). Backup
  `/root/pdf-nova.com-le-ssl.conf.bak-reqtimeout-20261019-003551`; restore = copy back + `apache2ctl configtest` +
  `systemctl reload apache2`.
- **Connection exhaustion (2026-12-25, server-wide):** at most 40 simultaneous web connections per IPv4 address or IPv6 /64
  (`/etc/hostfw.nft`), TLS handshake limited to 10–20 s and `MaxRequestWorkers 300`
  (`/etc/apache2/conf-available/conn-protect.conf`). Cause, tests and undo: `docs/HANDOFF.md` 2026-12-25.
- **Automatic scanner bans (2026-12-25, server-wide):** fail2ban jail `web-probes` bans an address from ports 80/443 for 24 h
  (longer each time, 30 days at most) after 3 requests in a day for secret files (`.env`, `.git`, cloud keys, PHPUnit).
  Unban: `sudo fail2ban-client set web-probes unbanip <ip>`.
- Support data retention (audit M3): see docs/SUPPORT_TICKETS.md "Retention and erasure".
- `/api/health` reads the accounts database; when it fails the answer is 503 `status: "error"` (`database`
  field), which the watchdog reports.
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

## 9. Tests run (2026-10-18)

- `npm run typecheck`, `npm run lint`: clean. `npm audit --omit=dev`: 0 vulnerabilities.
- Unit: 98 files, **1175 passed**, 8 skipped (new: turnstile, hardening (bounded bodies, capacity, per-account
  limit), billing claim, auth 2FA/session/password/cleanup/captcha, admin guard, support caps, security report).
- Production build + e2e (desktop, local build, no Gotenberg/Stripe keys): api, admin, admin-audit, account,
  support, preferences, security (Protect/Unlock), merge, billing-ui, analytics — **44/44 passed**.
- Turnstile against Cloudflare's real siteverify with its test keys (dev server): sign-up without token → 400
  `CAPTCHA_REQUIRED`; always-pass key + token → account created; always-fail key → 403 `CAPTCHA_FAILED` (sign-up
  and support ticket); sign-in → 401 ×3 then 400 `CAPTCHA_REQUIRED` (escalation). In the browser the widget
  loaded, produced a token and the French sign-up form completed. `security_event` held only day/type/count rows.
- Live (read-only): headers, HTTP→HTTPS and www redirects, sensitive paths (`.git` 403, `.env`/DB 404), no CORS,
  typed JSON errors, forged `X-Forwarded-Host` not reflected in redirects.
- Not run: OCR/Gotenberg e2e (no Docker on this PC), load tests (not allowed against production), mobile project.

## 10. Owner actions (external configuration)

1. Turnstile: **done 2026-10-18** — widget "PDF NOVA" (hanoonlabs@gmail.com Cloudflare account, hostname
   `pdf-nova.com`, Managed); keys in the server `.env` via `scripts/owner/set-turnstile-keys.ps1` (secret from the
   owner's clipboard). To rotate: Cloudflare → Turnstile → PDF NOVA → Rotate secret, copy, run the script, rebuild.
   An unused duplicate widget exists in the Mobilenweb account (safe to delete).
2. Apache: **done 2026-10-18 15:57 UTC** (owner OK). Backups `/root/pdf-nova.com-le-ssl.conf.bak-security-20261018-155655`,
   `/root/security.conf.bak-security-20261018-155655`; restore = copy back + `apache2ctl configtest` +
   `systemctl reload apache2`. All sites checked after the reload (pdf-nova, www/http redirects, mwt-services,
   old /pdf-nova redirect, Kachouri).
3. Open `/admin/security` once (2FA) to see the page with real data.

## 11. Maintenance

- Monthly: `npm audit --omit=dev` (production dependencies must show 0); patch Next.js / Better Auth / Stripe
  minor releases promptly; re-check `gotenberg/gotenberg` releases (pinned tag in all three compose files).
- After changing a public form: keep its Turnstile action name and server check in sync.
- Look at `/admin/security` weekly; investigate any alert.
