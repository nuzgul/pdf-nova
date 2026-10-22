# Accounts

Real sign-in for PDF NOVA at **https://pdf-nova.com**: email + password, optional Google / Microsoft / Apple /
Facebook, two-factor sign-in (authenticator app + backup codes), database sessions, an account page, and the
Enterprise "4 devices" rule. Every free tool still works without an account.
Built on [Better Auth](https://www.better-auth.com) 1.7 with a SQLite file. No payment or cloud-drive code exists yet.

Accounts are **off** until `AUTH_SECRET` is set. Without it the sign-in pages say "Accounts are not set up on this
site yet", the header menu offers only "Continue as guest", and nothing touches a database.

The site runs at the **root** of its own domain (`NEXT_PUBLIC_BASE_PATH` is empty). The code still supports a base path
(a folder of another domain); see [Base path](#base-path) and [Folder deployments](#folder-deployments-a-shared-domain).

## Go-live checklist (for the owner)

Accounts are merged but **not deployed**: they wait for your mail setup. Do these in order. Nothing here costs money
except the Apple Developer membership (needed only for "Sign in with Apple"). You can skip any social provider; its
button simply does not appear.

### 1. Mail (SMTP) — do this first

Without mail nobody can confirm an email address or reset a password, and anyone can register an address that is not
theirs. So set it up before opening accounts.

1. Open your **OVH account** (the one that owns pdf-nova.com) → **Web Cloud** → **Emails** → pdf-nova.com → **Create
   an email address**. Name it `no-reply`, so the address is `no-reply@pdf-nova.com`. Choose a long password and keep it
   in your password manager.
2. On the server, add these lines to `/var/www/pdf-nova/.env` (the file is already `chmod 600`):

   ```
   SMTP_HOST=ssl0.ovh.net
   SMTP_PORT=465
   SMTP_USER=no-reply@pdf-nova.com
   SMTP_PASS=the-password-you-chose
   SMTP_FROM=PDF NOVA <no-reply@pdf-nova.com>
   ```

   - `SMTP_USER` is the **full address**. `SMTP_FROM` must be that same address, otherwise OVH refuses the mail.
   - OVH's guide for the MX Plan (the normal mailbox offer) says: outgoing server `ssl0.ovh.net` (or
     `smtp.mail.ovh.net`), port **465**, SSL/TLS. Port 587 with STARTTLS also exists: set `SMTP_PORT=587` for it. The site
     picks the right mode from the port by itself (465 = TLS from the start, anything else = STARTTLS).
   - **Check in the OVH panel** (Emails → your address → "Configure" / the setup guide) that these values match your
     offer. If you have **Email Pro** or **Exchange** instead of the MX Plan, the server names are different
     (OVH shows them in the same place).

3. Make the mail trusted, otherwise it lands in spam. In the OVH panel (**check the exact menu names there**):
   - **SPF**: the DNS zone should have a TXT record that includes `include:mx.ovh.com` (it was left in place when the
     zone was edited on 2026-10-14; OVH can also add it for you).
   - **DKIM**: Emails → pdf-nova.com → the **DKIM** tab → activate. Wait for the DNS records to appear.
   - Optional: a `_dmarc` TXT record `v=DMARC1; p=none; rua=mailto:no-reply@pdf-nova.com` to start watching.
4. Restart the app (`docker compose -f compose.shared.yml up -d`, no rebuild) and test with your own Gmail address:
   create an account, and check that the confirmation mail arrives (also look in spam).

### 2. `AUTH_SECRET` — turns accounts on

1. On any computer with `openssl` (Git Bash on Windows has it): `openssl rand -base64 48`.
2. Put the result on one line in the server `.env`: `AUTH_SECRET=...`. Keep a copy in your password manager.
3. **Never change it later.** Changing it signs everybody out **and makes every two-factor secret and backup code
   unreadable**, so people who use two-factor could not sign in any more (see
   [Lost phone or changed secret](#lost-phone-lost-backup-codes-or-a-changed-authsecret)). Passwords are unaffected.

Also check `.env` has `NEXT_PUBLIC_SITE_URL=https://pdf-nova.com` and an empty `NEXT_PUBLIC_BASE_PATH=` (that is the
live setting). The template is `deploy/pdf-nova.com.env.example`. These two are baked in at build time, so changing
them needs a rebuild; everything else in this document only needs a restart.

### 3. Social sign-in apps (optional, each one separately)

**Live 2026-10-16:** Google, Microsoft and Facebook are set up (Apple is not: it needs the paid Apple Developer
membership). Google = Cloud project "PDF NOVA" (kamar.benarbia@gmail.com), web client
`1005572827857-bn31ntnvnv3oe6f42gl6sd0shnvnoufa…`, consent screen in production. Microsoft = Entra app "PDF NOVA"
(nazgoulmt@outlook.fr) `b372e663-ff70-4ed1-b927-f7913c4365d6`, secret "pdf-nova.com sign-in" **expires 2028-10-15**
(make a new one before then). Facebook = Meta app "PDF NOVA" `1089798457158868`, published, Facebook Login + email.
The same Google client and Microsoft app also serve the cloud drives (docs/CLOUD_DRIVES.md). Secrets were put in the
server `.env` from the owner's clipboard (never written by hand). Linking: a Google sign-in with
kamar.benarbia@gmail.com joins the existing verified account; Facebook and most Microsoft personal sign-ins do not
vouch for the email, so with an address that already has an account they show "An account with this email already
exists…" — sign in as before and connect them on the Account page.

The redirect addresses are always `https://pdf-nova.com/api/auth/callback/<provider>`, typed exactly like this:

| Provider  | Redirect URI                                       |
| --------- | -------------------------------------------------- |
| Google    | `https://pdf-nova.com/api/auth/callback/google`    |
| Microsoft | `https://pdf-nova.com/api/auth/callback/microsoft` |
| Facebook  | `https://pdf-nova.com/api/auth/callback/facebook`  |
| Apple     | `https://pdf-nova.com/api/auth/callback/apple`     |

Other addresses you may be asked for: home page `https://pdf-nova.com/`, privacy policy
`https://pdf-nova.com/privacy`, authorized domain `pdf-nova.com`. The step-by-step instructions are in
[OAuth app setup](#oauth-app-setup-for-the-owner). Google and Facebook may ask you to **prove you own pdf-nova.com**:
add the TXT record they show in the OVH DNS zone (the same way you add the Google Search Console record).
For each provider you finish, copy its two values into `.env` and restart.

### 4. Deploy and check

1. Ask me to deploy (I always ask your OK for the whole deploy first). The first start creates the database volume
   `auth_data` and the tables by itself.
2. I then check: `https://pdf-nova.com/api/health` says accounts are configured; the sign-in cookie is
   `__Secure-pdfnova.session_token; Path=/; HttpOnly; Secure; SameSite=Lax`; the confirmation mail arrives; eleven
   quick wrong sign-ins end in "too many attempts".
3. **You** do one real sign-in per provider you configured, and one full two-factor round (turn it on, sign out, sign in
   with a code, sign in with a backup code, turn it off). OAuth round trips cannot be tested without your keys.
4. Back up the `auth_data` volume once before and once after the first real users sign up (see [Backup](#backup-and-restore)).

## Security hardening (2026-10-18)

See docs/SECURITY.md §4: turning 2FA on ends the account's other sessions; the session limit is checked after the
second factor; wrong current passwords count per account; changing the password always signs out other devices;
admin team changes / user deletion / refunds need a sign-in younger than 60 minutes; Cloudflare Turnstile on
sign-up, password reset, verification resend and (after 3 failures) sign-in when `TURNSTILE_*` is set;
unconfirmed sign-ups older than 7 days are deleted daily.

## Architecture

| Piece                                                                                            | What it does                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/api/auth/[...all]/route.ts`                                                             | Serves Better Auth at `/api/auth`.                                                                                                                                                           |
| `src/services/auth/handler.ts`                                                                   | Wraps it: per-IP cap, trusted client IP, per-email failed-sign-in throttle (sign-in is JSON-only), session-limit ticket cookie, base path.                                                   |
| `src/services/auth/auth.ts`                                                                      | **All policy**: password rules, linking rules, two-factor plugin and its guards, session limit, rate limits, cookie attributes, disabled endpoints.                                          |
| `src/services/auth/account-security.ts`                                                          | Adding a password to a provider-only account; turning two-factor off and deleting the account (password, and a code when two-factor is on); counting backup codes. Used by the routes below. |
| `src/services/auth/totp-replay.ts`                                                               | A code is good once: remembers the last accepted 30-second step per account (`twoFactor.lastUsedStep`) and refuses that step and older ones.                                                 |
| `src/services/auth/config.ts`                                                                    | Reads env into settings (which providers exist, mail, origins). Pure and unit-tested.                                                                                                        |
| `src/services/auth/instance.ts`, `database.ts`                                                   | One shared instance per process; opens the SQLite file (`node:sqlite`, no native module) and applies the schema (idempotent).                                                                |
| `src/instrumentation.ts`                                                                         | Opens the database and migrates at server start, so problems show in the start-up log.                                                                                                       |
| `src/services/auth/session.ts`, `sessions.ts`                                                    | Reads the session on the server; lists and revokes sessions **without exposing tokens**.                                                                                                     |
| `src/services/auth/signin-throttle.ts`, `window-counter.ts`                                      | Bounded in-memory counters: failed sign-ins per email, wrong two-factor codes per account.                                                                                                   |
| `src/services/api/subject.ts`                                                                    | `resolveSubject()` returns the signed-in user's plan (anonymous visitors: `ANONYMOUS_PLAN`). Async.                                                                                          |
| `src/lib/entitlements/*`                                                                         | `maxSessions` lives in the plan limits (Free/Pro: none, Enterprise: 4); `EntitlementService.sessionLimitReached()` decides.                                                                  |
| `src/app/api/account/{me,sessions,session-limit,password,delete,two-factor/disable}`             | Small JSON routes: header menu, sessions list, "sign one out" step of the session limit, add a password, turn two-factor off, delete the account.                                            |
| `src/components/layout/AccountMenu.tsx`                                                          | The person-icon menu (client island; the headers around it stay Server Components and the pages stay static).                                                                                |
| `src/features/account/*`                                                                         | The account UI. Two-factor: `TwoFactorPanel` (set-up, backup codes, turn off), `QrCode` (drawn locally), `BackupCodes`, `TwoFactorChallenge` (the sign-in step).                             |
| `src/app/(site)/{sign-in,sign-up,forgot-password,reset-password}`, `src/app/(workspace)/account` | The pages. All `noindex`, none in the sitemap, all rendered per request.                                                                                                                     |

Why `node:sqlite`: it ships inside Node 22 (22.13+ without a flag), so the Docker build needs no compiler or native
module. Node 22 still marks it experimental and prints a one-line `ExperimentalWarning` at start. The data is a plain
SQLite file, so moving to `better-sqlite3` later only touches `database.ts` and the `database` option.

Data: tables `user`, `session`, `account`, `verification`, `twoFactor` (created by Better Auth). The user table has two
extra columns: `plan` (`free` by default; users cannot set it) and `twoFactorEnabled`. The `twoFactor` table has one extra column, `lastUsedStep` (replay protection, see below). `account` holds the password hash
(scrypt) and linked providers; OAuth access and refresh tokens are encrypted at rest and never used (PDF NOVA only asks
the provider who you are). `twoFactor` holds each person's authenticator secret and backup codes, **encrypted** with a
key derived from `AUTH_SECRET`.

New dependency for two-factor: `qrcode-generator` 2.0.4 (MIT, no dependencies). It draws the QR code in the browser, and
is loaded only when the set-up step is shown. The secret never goes to any QR web service.

### Base path

The code can serve the site from a folder of another domain (`NEXT_PUBLIC_BASE_PATH=/pdf-nova`): cookies then get
`Path=/pdf-nova`, and Next.js removes the folder from `request.url` so the auth route puts it back before calling Better
Auth (`withBasePathInUrl`, tested). **Production does not use this any more**: since 2026-10-14 the site is at the root of
`pdf-nova.com`, the base path is empty, and the auth API is `https://pdf-nova.com/api/auth`.

### Sessions and cookies

- Database sessions, 7 days, renewed about once a day while in use. Cookie `pdfnova.session_token`
  (`__Secure-pdfnova.session_token` on https): `HttpOnly`, `SameSite=Lax`, `Secure` on https, `Path=/` at the domain root
  (`Path` = the folder when a base path is set). No `Domain` attribute, so the cookie belongs to `pdf-nova.com` only and
  is not sent to `www.pdf-nova.com`.
- Other cookies, same prefix and attributes: `pdfnova.two_factor` (the 10-minute signed challenge between password and
  code), a short-lived OAuth state cookie during a provider sign-in, and `pdfnova-session-limit` (5 minutes, only sent
  to `/api/account/session-limit`).
- A new token is created at every sign-in (no session fixation); sign-out and password reset delete sessions on the server.
- Better Auth endpoints that return tokens to the browser (`/get-session`, `/list-sessions`, `/get-access-token`, …) are
  switched off, and so are the ones the site replaced with its own (see [Disabled endpoints](#disabled-endpoints)). The
  page's JavaScript never sees a session token: `/api/account/me` returns only name and email.
- Origin/CSRF checks are on in every environment (tests included). State-changing `/api/account/*` routes also require
  the site's own `Origin` header.
- **Trusted origin: only `https://pdf-nova.com`** (taken from `NEXT_PUBLIC_SITE_URL`). `www.pdf-nova.com` is deliberately
  **not** trusted: Apache answers it with a 301 to the apex, so no page of the site is ever served from it, and a request
  that claims the `www` origin is refused (`INVALID_ORIGIN`, tested). If you ever serve the site from `www`, set
  `NEXT_PUBLIC_SITE_URL` to that address instead; never trust both.

### Disabled endpoints

`DISABLED_PATHS` in `auth.ts` lists Better Auth routes that are not reachable over HTTP (the site's own server code can
still call them): the token-returning ones, `/verify-password` (a password check for anybody holding a session),
`/set-password` (server-only in Better Auth anyway), and the two-factor routes the site replaced or does not use:
`/two-factor/disable` (use `/api/account/two-factor/disable`, which also needs a code), `/two-factor/get-totp-uri`
(would show the secret again), `/two-factor/send-otp` and `/two-factor/verify-otp` (email/SMS codes are not offered), and
`/delete-user` (use `/api/account/delete`, which also needs a code when two-factor is on).
Signing in by posting a provider ID token is switched off for every provider (`disableIdTokenSignIn`): only the
redirect flow exists.

### Enterprise: at most 4 devices

Nobody is on Enterprise yet (there is no billing). The rule is enforced on the **server**, in the one place a session is
created (a Better Auth database hook), for password, social, two-factor and post-verification sign-ins alike.

When the 5th sign-in arrives:

1. The server refuses it with `403 SESSION_LIMIT_REACHED` — "You already have 4 active sessions." No session is created.
2. It also sets a 5-minute `HttpOnly` cookie, `pdfnova-session-limit`, scoped to `/api/account/session-limit`. It is an
   HMAC-signed proof of _who_ just authenticated (right password, or the provider returned). It is never in a URL.
3. The sign-in page then shows the user's sessions (device, last active). "Sign out" on one calls
   `DELETE /api/account/session-limit`, which checks the cookie and the site's Origin, ends only that user's session
   and clears the cookie.
4. The user signs in again (password still in the form; for a social sign-in, press the provider button again).

The cookie cannot create a session and cannot touch other users' sessions. Tested end to end (unit: `handler.test.ts`,
`auth.test.ts`; browser: `tests/e2e/account.spec.ts`).

Sign-ins that arrive together can all pass the check (check, then insert). So the same hook runs again **after** the
row exists (`databaseHooks.session.create.after`): it re-counts the user's active sessions, keeps the oldest four
(ties broken by id, so racing requests agree), revokes the newer ones, and refuses a sign-in whose own session was
revoked with the same `SESSION_LIMIT_REACHED` answer. Sessions are therefore never above 4 once the requests have
finished. Tested (`auth.test.ts`) by forcing two sessions in between the check and the insert; a single Node process
finishes check and insert without yielding, so real parallel sign-ins only race with several app instances. The
rare cost: if a racing sign-in that was already answered "success" ranks after a later one, its session is revoked
and that person is signed out on their next request. Sessions left behind by signing in twice in the same browser
without signing out also count until they expire.

Turning two-factor on or off swaps the current session for a new one (Better Auth deletes the old one right after). Both
hooks above leave the session that is being replaced out of the count, so a person with 4 devices can still do it
(tested). A finished two-factor sign-in is a normal new session and is counted like any other.

### Two-factor sign-in

Optional, per account. Authenticator app (TOTP: 6 digits, 30 seconds, SHA-1, accepts one step before/after) plus **10
one-time backup codes**. Built on Better Auth's `twoFactor` plugin; the site adds the guards below.

**Turning it on** (Account → Security): the person enters the current password, the page shows a QR code and a key for
manual entry, and asks for a first 6-digit code. Only a right code switches it on (a wrong one changes nothing). Then
the 10 backup codes are shown once, with "Copy" and "Download as a file"; "Done" stays disabled until the person ticks
"I have saved my backup codes". The server cannot show them again; it can only make new ones. Needs a password on the
account (accounts that signed up with a provider add one first, see [Adding a password](#adding-a-password-to-a-provider-only-account)).

**Signing in** with a password: after the right password the server answers "now the code" instead of a session, and
sets the signed, `HttpOnly`, single-use `pdfnova.two_factor` cookie (10 minutes). The sign-in page shows the second step
("Authentication code", or "Use a backup code instead"). No session exists until the code is right; every backup code
works once. A wrong password answers exactly like it does for an account without two-factor (same body, tested), so the
second step does not reveal that two-factor is on, and it only appears after the right password.

**Signing in with Google, Microsoft, Apple or Facebook** also needs the second factor. Better Auth's plugin only guards
the email + password sign-in, so the site does the same for providers in `auth.ts` (`hooks.after`): when a provider
sign-in finishes for an account with two-factor on, the new session is deleted again, the same `pdfnova.two_factor`
challenge is created, and the browser is sent to `/sign-in?twoFactor=1&next=…`, which opens straight on the second step.
Tested with a stubbed Google round trip (`two-factor.test.ts`). The provider's own sign-in cannot be tested without keys.

**Limits on guessing codes** (layers, from the inside out):

1. Each challenge allows 5 wrong tries, then it is dead and the password (or provider) step starts again.
2. Per account, 10 wrong codes in a row, across challenges, lock the second step for 15 minutes (Better Auth).
3. Per account, **10 wrong codes an hour** (`twoFactorThrottle`, the same bounded counter as the sign-in throttle,
   `WindowCounter`). Answers `429 TOO_MANY_ATTEMPTS` before any code is looked at. Wrong passwords and wrong codes in
   the "turn off" and "delete account" routes count against the same allowance. Someone who already knows the password can therefore try about
   240 codes a day (at 3 valid codes in a million per try).
4. Per IP: 3 code checks per 10 seconds (Better Auth), 5 per minute for the two routes that check the password
   (`/two-factor/enable`, `/two-factor/generate-backup-codes`), and the usual per-IP cap on `/api/auth`.

Errors are generic: "That code is not correct", never which factor or which account.

**Backup codes**: shown once, stored encrypted, each works once. "Make new backup codes" (password needed) replaces the
whole set; the old ones stop working at once. The account page shows how many are left (never the codes).

**Turning it off**: needs the **password and a current code** (authenticator or backup). Better Auth's own disable route
only asks for the password, so it is switched off and `POST /api/account/two-factor/disable` does both checks first. It
needs the site's Origin, a session, and counts failures like above. Turning it off deletes the secret and the codes.

**Each authenticator code works once** (replay protection). Better Auth accepts a TOTP code for about 90 seconds and does not
remember that it was used, so the site does: before Better Auth checks a code, the `before` hook works out which
30-second step the code belongs to and claims it with one SQL statement
(`UPDATE twoFactor SET lastUsedStep = ? … WHERE lastUsedStep IS NULL OR lastUsedStep < ?`). A code of the same step or an
older one is refused like any wrong code (it counts against the hourly allowance), and two requests racing with the same
code cannot both win. This covers every place a TOTP is checked: the set-up code, sign-in (password and provider),
turning two-factor off and deleting the account. So the code that turned two-factor on cannot be used again for the next
sign-in in the same half minute; the person waits for the next code (or uses a backup code). The column is added by the
automatic migration. Backup codes were already single-use.

**Not offered** (on purpose): "trust this device for 30 days" (refused by the server, so nothing can skip the second step
or the social guard), email/SMS codes, passkeys. Add them later if wanted.

**Known limit**: a password reset does not turn two-factor off (it proves the mailbox, not the phone).

#### Lost phone, lost backup codes, or a changed `AUTH_SECRET`

The person cannot recover alone (that would weaken the second factor). After you are sure it is them, the owner clears
it in the database; the next sign-in is password-only and they can set it up again:

```bash
docker compose -f compose.shared.yml exec -T app node -e \
  "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('/app/data/auth.sqlite'); const u=db.prepare('SELECT id FROM user WHERE email = ?').get('someone@example.com'); db.prepare('DELETE FROM twoFactor WHERE userId = ?').run(u.id); db.prepare('UPDATE user SET twoFactorEnabled = 0 WHERE id = ?').run(u.id)"
```

If `AUTH_SECRET` was changed by mistake, put the old one back (that fixes everything). If it is lost, run the same command
for every account that had two-factor on:
`UPDATE user SET twoFactorEnabled = 0; DELETE FROM twoFactor;` (all of them at once).

### Adding a password to a provider-only account

A person who signed up with Google, Microsoft, Apple or Facebook has no password. Account → Security then shows "Add
password" (`POST /api/account/password`, Better Auth's `setPassword` is server-only so the site has its own route). The
person can then also sign in with their email, and can turn two-factor on (which needs a password). The rules:

- the usual password policy (10–128 characters, not common/repetitive, not the email or name);
- a sign-in from the **last 10 minutes** (it adds a new way into the account, like deleting a passwordless account does),
  otherwise "sign in again and then add the password";
- a **verified** email address. A Facebook address is never verified (Facebook does not vouch for it) and without mail
  nobody can verify, so those accounts must verify their address first. Otherwise someone could create an account with
  another person's address through Facebook and give it a password;
- only when the account has no password yet (otherwise "use Change password"). Same-origin and per-IP checks apply.

### Linking accounts

- Nothing is trusted by name. A Google/Microsoft/Apple/Facebook sign-in is merged into an **existing** account only if
  that provider says the email is verified **and** the existing account's email is verified (Better Auth's
  `requireLocalEmailVerified`). So someone who pre-registers a victim's address with a password (unverified) can never
  absorb the victim's later Google sign-in.
- Facebook is forced to "email not verified" (its address cannot be trusted), so a Facebook sign-in is never merged into
  an existing account. Microsoft work accounts often do not assert a verified email either; they merge only when they do.
- A signed-in user can connect a provider from the Account page, if it uses the same email. A provider that is
  refused for merging can still create its own account or be connected from inside an account.
- The last sign-in method can never be removed.
- Pre-registration is cleaned up when the real owner shows up. Someone can sign in with Facebook using an address that
  is not theirs (Facebook never vouches for it), which creates an _unverified_ account with their Facebook link. When
  the owner later proves the mailbox, by a successful **password reset** or **email verification**, every sign-in method
  except the password account and every session of that user are removed (`dropUnprovenAccess` in `auth.ts`).
  Accounts that were already verified are never touched. Not covered: someone who pre-registers the victim's address
  with _their own password_ and waits for the victim to click the verification link keeps that password; the verification
  email says "ignore this if you did not create the account", and a password reset replaces it.
- Consequence: if you sign up with Facebook first and later try Google with the same address, Google is refused with
  "An account with this email already exists…". Sign in with Facebook, then connect Google from the Account page.

### Rate limits and abuse protection

- `/api/auth/*`: per client IP, `RATE_LIMIT_AUTH_PER_MINUTE` (default 120/min), same style as the conversion limits.
  `/api/account/password`, `/api/account/delete` and `/api/account/two-factor/disable` use the same cap.
- Better Auth's per-endpoint limits on top: sign-in 10/min, sign-up 15 per 10 min, password reset and verification mail
  3/min, change password 5/min, two-factor set-up and new backup codes 5/min, code checks 3 per 10 s.
  In memory, per process.
- Failed sign-ins per email address: after 10 wrong passwords in 15 minutes that address is refused (429) until the
  window ends, whatever password is sent. This stops one-guess-per-IP attacks on one account. Trade-off: someone can
  briefly lock out a known address; it clears by itself.
  - It cannot be sidestepped by how the request is written: sign-in accepts only `application/json` (anything else is
    415), the body is decoded the way Better Auth decodes it (a leading UTF-8 byte-order mark is dropped), and a sign-in
    without a readable email is a 400.
  - The table holds at most 20,000 addresses and fails **closed**: only expired entries are dropped. If it is full of
    live counters, an address nobody has tried yet gets the same 429 until the oldest window ends, rather than a live
    counter being evicted (flooding the table would otherwise reset the counter of the account being attacked). Cost:
    after roughly 20,000 failed sign-ins within 15 minutes, addresses not already counted cannot sign in for a few minutes.
- Wrong two-factor codes: see [Limits on guessing codes](#two-factor-sign-in).
- Outgoing auth emails (verification, reset, "you already have an account") are capped at 5 per recipient per hour, in
  memory, with the same bounded table. Past the cap the message is silently not sent and the page answers as usual.
- The client address is the **last** `X-Forwarded-For` entry (the one Apache/Caddy appended). The auth route copies it
  into a header Better Auth trusts and overwrites any client-supplied value, so a forged header buys nothing.
- Sign-in answers "Incorrect email or password." for a wrong password and for an unknown address alike (same code,
  similar timing). Password reset always answers the same.
- Passwords: 10–128 characters, not a common password, not one/two repeated characters, not the name or email.
  Hashed by Better Auth (scrypt, per-user salt). The policy runs for sign-up, change, reset and "add a password".
- Sign-up never signs anyone in (`autoSignIn` is off) and answers the same for a new and an existing address, with or
  without SMTP. With SMTP the owner of an existing address gets an email; without it nothing is sent. The sign-up page
  then says "sign in with this email and your password", which is true for both cases. (Earlier, without SMTP the
  duplicate answer was "An account with this email already exists", which let anyone test whether an address is registered.)

### Redirects and the Referer check

Redirect targets (`callbackURL`, `redirectTo`, `errorCallbackURL`, `newUserCallbackURL`, in the body or the query, every
repeated value) must be pages of this app: a root-relative path or an absolute URL of our own origin
(`isAppRedirect` in `config.ts`, enforced in the Better Auth `before` hook). Backslashes, `//`, whitespace/control
characters and encoded characters in the path are refused, and dot segments are resolved before looking. At the domain
root (production) any root-relative path of the site is accepted, so `https://www.pdf-nova.com/…` and any other host are
refused. Without this check a reset link could redirect to another site with the reset token in the URL.

A state-changing request (`POST`/`DELETE`…) to `/api/auth/*` or `/api/account/*` whose `Referer` is a page of this origin
outside the app is refused (403) next to Better Auth's own Origin check. At the domain root every page of the origin is
the app, so this check never refuses anything there; it matters only in a folder deployment.

### Folder deployments (a shared domain)

Until 2026-10-14 PDF NOVA lived at `https://mwt-services.fr/pdf-nova`, next to other apps (a WordPress site at
`/kachouri`, …). A browser treats everything on one domain as one origin, so **cookie `Path` and the base path are not
security boundaries**: a page of another app could call our API (the browser attaches our cookie because the URL is under
`/pdf-nova`) and read our pages in an iframe. **That risk is gone now that the site has its own domain**: no other app
shares the `pdf-nova.com` origin.

The code that mitigated it is **kept**, because the base path is still supported: with `NEXT_PUBLIC_BASE_PATH` set,
redirect targets must be `/pdf-nova` or below it (so a reset link cannot send the token to `/kachouri/?p=1`), and a
state-changing request whose `Referer` is another app's page is refused. Both are covered by tests with a folder setup.
They are best effort: a script on a sibling path can drop the `Referer` and use the shared `Origin`, so it passes both.
If PDF NOVA is ever put back into a folder of a domain with other apps, any XSS or compromised login on those apps can
act as a signed-in PDF NOVA user; use an own domain or subdomain instead.

### What the account page shows

Name (editable), email with a Verified / Not verified badge, initials avatar (provider pictures are not loaded, which
keeps the Content-Security-Policy `img-src` closed), current plan, "No subscription — payments are not enabled yet",
sign-in methods (connect/disconnect), active sessions (sign out one / all others), security (change password, or add one
for provider-only accounts; two-factor set-up, backup codes, turn off), cloud drives / storage usage / billing (each says
"Not available yet"), sign out, delete account (asks for the password, and for a code when two-factor is on; accounts
without a password need a sign-in from the last 10 minutes).

## Environment variables

All are read on the server only (`src/lib/env.ts`). Placeholders are in `.env.example`, `deploy/pdf-nova.com.env.example`
(the live setting), `deploy/subpath.env.example` (folder of another domain) and `deploy/production.env.example`.

| Variable                                                                                                  | Purpose                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AUTH_SECRET`                                                                                             | Turns accounts on. 32+ random characters. **Changing it signs everyone out and breaks two-factor** (secrets and backup codes are encrypted with it).               |
| `AUTH_DB_PATH`                                                                                            | SQLite file. Default `./data/auth.sqlite`. Docker sets `/app/data/auth.sqlite` (volume `auth_data`) itself.                                                        |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`                                                               | Google sign-in.                                                                                                                                                    |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET`                                                         | Microsoft sign-in (tenant `common`: work, school and personal accounts).                                                                                           |
| `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET`                                                           | Facebook sign-in.                                                                                                                                                  |
| `APPLE_CLIENT_ID` + (`APPLE_CLIENT_SECRET` **or** `APPLE_TEAM_ID` + `APPLE_KEY_ID` + `APPLE_PRIVATE_KEY`) | Apple sign-in. With the key details the secret JWT is generated and renewed automatically (Apple's own limit is 6 months).                                         |
| `SMTP_HOST`, `SMTP_FROM` (+ `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)                                        | Verification and password-reset email. Port 465 = implicit TLS, others use STARTTLS (required unless the host is localhost). OVH: see the checklist above.         |
| `RATE_LIMIT_AUTH_PER_MINUTE`                                                                              | Per-IP cap on `/api/auth` (default 120; `0` switches **all** auth rate limits off — only for tests or if a proxy already limits).                                  |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BASE_PATH`                                                           | Build-time. Live: `https://pdf-nova.com` and empty. They decide the trusted origin, cookie names/paths and the OAuth redirect addresses; a change needs a rebuild. |

No rebuild is needed for the others (the pages read them per request); restart the container after editing `.env`.

## OAuth app setup (for the owner)

The redirect URI is always `https://pdf-nova.com/api/auth/callback/<provider>` with `<provider>` one of
`google`, `microsoft`, `apple`, `facebook`. It must match exactly (https, no trailing slash, no `www`). All four use
full-page redirects, so the site's Content-Security-Policy did not need to change.

### Google

1. Open <https://console.cloud.google.com/> and create a project, for example "PDF NOVA".
2. Menu → **APIs & Services** → **OAuth consent screen** (newer console: **Google Auth Platform**). Choose **External**.
   App name "PDF NOVA", your support email, home page `https://pdf-nova.com/`, privacy policy
   `https://pdf-nova.com/privacy`, authorized domain `pdf-nova.com`, developer contact email. Save.
   The only scopes needed are `openid`, `email`, `profile` (no Google review needed). If Google asks you to verify
   the domain, add the TXT record it shows to the OVH DNS zone of pdf-nova.com (or use your Search Console verification).
3. **Audience** / "Publishing status": click **Publish app** (set it to _In production_). While it says _Testing_, only
   listed test users can sign in.
4. **Credentials** (or **Clients**) → **Create credentials** → **OAuth client ID** → application type **Web application**.
   - Authorized JavaScript origins: `https://pdf-nova.com`
   - Authorized redirect URIs: `https://pdf-nova.com/api/auth/callback/google`
5. Copy the **Client ID** into `GOOGLE_CLIENT_ID` and the **Client secret** into `GOOGLE_CLIENT_SECRET`. Restart.

### Microsoft (Entra ID)

1. Open <https://entra.microsoft.com/> → **Identity** → **Applications** → **App registrations** → **New registration**.
2. Name "PDF NOVA". **Supported account types**: choose _Accounts in any organizational directory (Any Microsoft
   Entra ID tenant – Multitenant) and personal Microsoft accounts_. (The site uses tenant `common`; a narrower choice
   makes sign-in fail.)
3. **Redirect URI**: platform **Web**, value `https://pdf-nova.com/api/auth/callback/microsoft`. **Register**.
4. On the overview page copy **Application (client) ID** into `MICROSOFT_CLIENT_ID`.
5. **Certificates & secrets** → **New client secret** → pick the longest lifetime → copy the **Value** (not the
   "Secret ID"; it is shown only once) into `MICROSOFT_CLIENT_SECRET`. Put the expiry date in your calendar: when it
   runs out Microsoft sign-in stops until you create a new secret.
6. **API permissions**: the default _Microsoft Graph → User.Read_ is enough (the site also asks for `openid profile email`).
7. Optional, under **Branding & properties**: home page `https://pdf-nova.com/`, privacy statement `https://pdf-nova.com/privacy`.
8. Restart.

### Facebook

1. Open <https://developers.facebook.com/> → **My Apps** → **Create App**. Use case **Authenticate and request data
   from users with Facebook Login** (older wording: _Consumer_). App name "PDF NOVA", your contact email.
2. In the app, open **Use cases** → **Facebook Login** → **Customize** (older: **Products → Facebook Login → Settings**):
   - **Valid OAuth Redirect URIs**: `https://pdf-nova.com/api/auth/callback/facebook`
   - Under permissions, add **email** (public_profile is there already).
3. **App settings** → **Basic**: copy **App ID** into `FACEBOOK_CLIENT_ID`, click **Show** next to **App secret** and copy it
   into `FACEBOOK_CLIENT_SECRET`. Fill in: **App domains** `pdf-nova.com`, **Privacy policy URL**
   `https://pdf-nova.com/privacy`, a category, and for **User data deletion** choose _Data deletion
   instructions URL_ → `https://pdf-nova.com/account` (people delete their own account there).
4. Switch the toggle at the top from **Development** to **Live**. In Development mode only you and listed testers can
   sign in. Restart.

### Apple

Needs a paid Apple Developer Program membership.

1. <https://developer.apple.com/account> → **Certificates, Identifiers & Profiles** → **Identifiers** → **+** → **App IDs**
   → **App**. Description "PDF NOVA", Bundle ID e.g. `com.pdf-nova.app` (any reverse-domain id you own). Tick the
   capability **Sign in with Apple**. **Continue → Register**.
2. **Identifiers** → **+** → **Services IDs**. Description "PDF NOVA web", identifier e.g. `com.pdf-nova.web`
   — **this is `APPLE_CLIENT_ID`**. Register, open it again, tick **Sign in with Apple**, click **Configure**:
   - Primary App ID: the one from step 1
   - Domains and subdomains: `pdf-nova.com`
   - Return URLs: `https://pdf-nova.com/api/auth/callback/apple`
   - **Next → Done → Continue → Save**. (If Apple asks you to verify the domain, it gives you a file named
     `apple-developer-domain-association.txt` that must be served at
     `https://pdf-nova.com/.well-known/apple-developer-domain-association.txt`. Ask me to add it to the site's `public/.well-known/` folder and redeploy.)
3. **Keys** → **+**. Name "PDF NOVA sign in", tick **Sign in with Apple** → **Configure** → choose the primary App ID →
   **Save → Continue → Register**. **Download** the `.p8` file now (Apple lets you do it once) and note the **Key ID**.
4. Your **Team ID** is on the **Membership details** page.
5. In `.env`:
   ```
   APPLE_CLIENT_ID=com.pdf-nova.web
   APPLE_TEAM_ID=ABCDE12345
   APPLE_KEY_ID=ABC123DEFG
   APPLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIGT...\n-----END PRIVATE KEY-----
   ```
   `APPLE_PRIVATE_KEY` is the `.p8` file on **one line**, each line break written as the two characters `\n`. The
   site makes and renews Apple's short-lived secret itself, so there is nothing to renew every six months.
6. Restart. Notes: Apple sends the person's name only the first time; people who choose "Hide my email" get a
   `…@privaterelay.appleid.com` address, and our emails to it only arrive if the sending domain is registered with
   Apple's private relay service.

## Email (SMTP)

Set `SMTP_HOST` and `SMTP_FROM` (and `SMTP_USER`, `SMTP_PASS`, `SMTP_PORT` as your provider says; 587 with STARTTLS is the
default, 465 uses TLS from the start). The recommended setup is a mailbox on the site's own domain, for example
`no-reply@pdf-nova.com` at OVH: `SMTP_HOST=ssl0.ovh.net`, `SMTP_PORT=465`, `SMTP_USER` = the full address. Make sure the
domain has SPF and DKIM records, otherwise the messages land in spam (steps in the [checklist](#1-mail-smtp--do-this-first)).

With SMTP configured:

- a new account must confirm its address (link valid 24 hours) before the first sign-in;
- "Forgot your password?" works (link valid 1 hour, single use, ends all other sessions);
- someone who tries to sign up with an existing address gets an email saying so (no leak on the page);
- a person who signed up with a provider can verify their address and then add a password.

Without SMTP: sign-up works (the person signs in right after it), the account shows **Not verified**, and the reset pages
say "not available yet". Failed sends are logged as `[auth] email could not be sent: <error name>` — never with the
address or the content. Mail is sent in the background so response times do not reveal whether an address exists.

## Backup and restore

The database is one SQLite file with sessions, password hashes and (encrypted) two-factor secrets. Treat backups like
secrets (encrypt them, keep them out of any web-served folder). A restored backup only works with the `AUTH_SECRET` it
was made under.

Simplest (a few seconds of downtime):

```bash
cd /var/www/pdf-nova
docker compose -f compose.shared.yml stop app
docker run --rm -v pdf-nova_auth_data:/data -v "$PWD":/backup alpine \
  tar czf /backup/auth-$(date +%F).tgz -C /data .
docker compose -f compose.shared.yml start app
```

Without stopping (SQLite makes a consistent copy of a live database):

```bash
F=backup-$(date +%F).sqlite
docker compose -f compose.shared.yml exec -T app node -e \
  "const {DatabaseSync}=require('node:sqlite'); new DatabaseSync('/app/data/auth.sqlite').exec(\"VACUUM INTO '/app/data/$F'\")"
docker compose -f compose.shared.yml cp app:/app/data/$F ./$F
docker compose -f compose.shared.yml exec -T app rm /app/data/$F
```

The volume is named `<compose project>_auth_data`; the project is `pdf-nova`, so `pdf-nova_auth_data` (check with
`docker volume ls`). Restore: stop the app, put the file back as `auth.sqlite` in the volume (delete `auth.sqlite-wal`
and `auth.sqlite-shm` first), start the app. Losing the database signs everyone out and removes all accounts; the
free tools keep working.

## Changing a plan by hand (testing only)

There is no billing, so the only way to give an account Pro or Enterprise is the database:

```bash
docker compose -f compose.shared.yml exec -T app node -e \
  "const {DatabaseSync}=require('node:sqlite'); new DatabaseSync('/app/data/auth.sqlite').prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise','someone@example.com')"
```

`enterprise` turns on the 4-device rule for that person's next sign-in. Signed-in users never get less than
`ANONYMOUS_PLAN` gives anonymous visitors.

## Tests

- Unit (Vitest): password policy, next-URL validation, device/IP/initials helpers, settings and provider gating, Apple
  secret, limit ticket, throttles, error messages (`src/lib/auth`, `src/services/auth`, `src/features/account`), the
  entitlement rule, and **real Better Auth on an in-memory SQLite**: sign-up/sign-in, generic errors, session limit
  (5th refused, expired not counted, per user, plan-dependent), cookies and base path, CSRF, disabled endpoints, mail
  verification and reset, deletion, no self-service plan changes, redirect targets limited to the app, the Referer rule,
  pre-registered Facebook identities, uniform sign-up, the forced session race and the mail cap (`auth.test.ts`), the
  redirect/Referer helpers, the `pdf-nova.com` root settings and the bounded counters (`config.test.ts`), plus the route
  wrapper (`handler.test.ts`: base path, throttle incl. byte-order-mark and content-type bypasses, IP cap, session-limit
  ticket and sign-out, IDOR).
- **Two-factor and passwords** (`two-factor.test.ts`, real Better Auth, in-memory SQLite, a test "phone" that computes
  the TOTP codes from the otpauth address: `tests/support/totp.ts`): set-up needs the password and a right code, secrets
  stored encrypted, the sign-in challenge (wrong/right code, backup code once, 5 tries per challenge, account lock, the
  hourly cap incl. recovery after the hour, a code works once: same code twice, older steps, two racing requests, and
  the next window's code works), identical answers for wrong passwords with and without two-factor,
  regenerated codes, turning off (password + code, backup code, count against the allowance, never-on case), Enterprise
  at 4 devices, deleting an account (a code is needed with two-factor on: wrong, missing, backup, replayed; password-only
  and provider-only accounts), Better Auth's own `/delete-user` closed, a database from before two-factor is upgraded in place, the social sign-in challenge (stubbed Google round trip incl. the redirect
  and cookies, plus accounts without two-factor untouched), ID-token sign-in refused, "trust device" refused, replaced
  routes not reachable over HTTP, adding a password (policy, fresh sign-in, verified email, once only), and the
  `https://pdf-nova.com` root (host-wide `__Secure-` cookies at `Path=/`, `www` and other origins refused).
- Browser (Playwright, `tests/e2e/account.spec.ts`, production build; the config starts the server with a throwaway
  `AUTH_SECRET` and database): header menu, sign-up → sign-in → account page → sign-out → sign-in → rename → delete, sessions
  across two browsers, the Enterprise 5th-session flow, open-redirect attempts, no tokens in JSON, noindex, buttons
  hidden for unconfigured providers; **two-factor end to end** (QR drawn locally with no outside request, key, wrong/right
  code, ten backup codes shown once with copy/download, second step on other devices, backup code once, new codes, turn
  off, no CSP errors), the two-factor/password routes' Origin and session checks, adding a password to a provider-only
  account (with the account made provider-only in the test database), and the second step opened straight from the URL.
  Also run with `NEXT_PUBLIC_BASE_PATH=/pdf-nova`: `NEXT_PUBLIC_BASE_PATH=/pdf-nova npm run build` then the same command
  with the variable set.

## Not done yet

- **Real provider sign-in is untested**: there are no OAuth keys on this machine, so the Google/Microsoft/Facebook/Apple
  round trips were not run. The linking, session-limit and two-factor paths around them are covered by tests (the Google
  callback with a stubbed token exchange); do one real sign-in per provider after configuring it, including one with a
  two-factor account.
- Cloud drives, storage usage and billing: the cards say "Not available yet" and there is no code behind them.
- Changing the email address and uploading an avatar.
- Two-factor: no "trust this device", no email/SMS codes, no passkeys.
- Account deletion has no confirmation email (it asks for the password, and for a code when two-factor is on, instead).
- Rate limits and the failed-sign-in/two-factor counters live in memory (single container); move to the database or the
  proxy before running several instances.
- No CAPTCHA and no breached-password (Have I Been Pwned) lookup; the blocklist is a short built-in list.
- "Last active" in the sessions list is updated about once a day.
