# Accounts

Real sign-in for PDF NOVA: email + password, optional Google / Microsoft / Apple / Facebook, database sessions,
an account page, and the Enterprise "4 devices" rule. Every free tool still works without an account.
Built on [Better Auth](https://www.better-auth.com) 1.7 with a SQLite file. No payment or cloud-drive code exists yet.

Accounts are **off** until `AUTH_SECRET` is set. Without it the sign-in pages say "Accounts are not set up on this
site yet", the header menu offers only "Continue as guest", and nothing touches a database.

## What the owner has to do (short version)

1. Put `AUTH_SECRET` in `.env` (`openssl rand -base64 48`). This turns accounts on.
2. Deploy as usual: `docker compose -f compose.shared.yml up -d --build`. The first start creates the volume
   `auth_data` and the database tables by itself. There is no separate migration step.
3. Optional, any time (no rebuild, only a restart: `docker compose -f compose.shared.yml up -d`): add the provider
   keys below, and the SMTP settings. A sign-in button appears only for a provider whose id **and** secret are set.
4. Back up the `auth_data` volume (see [Backup](#backup-and-restore)).

Before opening accounts to the public:

- **Configure SMTP (strongly recommended).** Without it nobody can confirm an address or reset a password, every account
  stays "Not verified", and an address can be pre-registered by anyone. Verification mail is what makes pre-registration
  harmless (see [Linking accounts](#linking-accounts)).
- **Rotate the credentials of the other apps on `mwt-services.fr`** (WordPress admin accounts, application passwords,
  plugin API keys) and keep them patched: they share our origin (see
  [Shared domain](#shared-domain-what-is-and-is-not-protected)). A flaw there is a flaw here.
- **Prefer a subdomain** (`pdf.mwt-services.fr`) for PDF NOVA over the `/pdf-nova` folder. It removes the shared-origin
  risks above that no code in this app can remove.

## Architecture

| Piece                                                                                            | What it does                                                                                                                               |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/api/auth/[...all]/route.ts`                                                             | Serves Better Auth at `/api/auth` (`/pdf-nova/api/auth` in production).                                                                    |
| `src/services/auth/handler.ts`                                                                   | Wraps it: per-IP cap, trusted client IP, per-email failed-sign-in throttle (sign-in is JSON-only), session-limit ticket cookie, base path. |
| `src/services/auth/auth.ts`                                                                      | **All policy**: password rules, linking rules, session limit, rate limits, cookie attributes, disabled endpoints.                          |
| `src/services/auth/config.ts`                                                                    | Reads env into settings (which providers exist, mail, origins). Pure and unit-tested.                                                      |
| `src/services/auth/instance.ts`, `database.ts`                                                   | One shared instance per process; opens the SQLite file (`node:sqlite`, no native module) and applies the schema (idempotent).              |
| `src/instrumentation.ts`                                                                         | Opens the database and migrates at server start, so problems show in the start-up log.                                                     |
| `src/services/auth/session.ts`, `sessions.ts`                                                    | Reads the session on the server; lists and revokes sessions **without exposing tokens**.                                                   |
| `src/services/api/subject.ts`                                                                    | `resolveSubject()` now returns the signed-in user's plan (anonymous visitors: `ANONYMOUS_PLAN`). Async.                                    |
| `src/lib/entitlements/*`                                                                         | `maxSessions` lives in the plan limits (Free/Pro: none, Enterprise: 4); `EntitlementService.sessionLimitReached()` decides.                |
| `src/app/api/account/{me,sessions,session-limit}`                                                | Small JSON routes for the header menu, the sessions list and the "sign one out" step of the session limit.                                 |
| `src/components/layout/AccountMenu.tsx`                                                          | The person-icon menu (client island; the headers around it stay Server Components and the pages stay static).                              |
| `src/app/(site)/{sign-in,sign-up,forgot-password,reset-password}`, `src/app/(workspace)/account` | The pages. All `noindex`, none in the sitemap, all rendered per request.                                                                   |

Why `node:sqlite`: it ships inside Node 22 (22.13+ without a flag), so the Docker build needs no compiler or native
module. Node 22 still marks it experimental and prints a one-line `ExperimentalWarning` at start. The data is a plain
SQLite file, so moving to `better-sqlite3` later only touches `database.ts` and the `database` option.

Data: tables `user`, `session`, `account`, `verification` (created by Better Auth). The user table has one extra column,
`plan` (`free` by default; users cannot set it). `account` holds the password hash (scrypt) and linked providers; OAuth
access and refresh tokens are encrypted at rest and never used (PDF NOVA only asks the provider who you are).

### Base path

Production serves the site under `/pdf-nova`. Cookies get `Path=/pdf-nova`, so the session cookie is not even sent to
the other sites on `mwt-services.fr`. Next.js removes the folder from `request.url`; the auth route puts it back before
calling Better Auth (`withBasePathInUrl`, tested). Everything works at the domain root locally.

### Sessions and cookies

- Database sessions, 7 days, renewed about once a day while in use. Cookie `pdfnova.session_token`
  (`__Secure-pdfnova.session_token` on https): `HttpOnly`, `SameSite=Lax`, `Secure` on https, `Path` = the folder.
- A new token is created at every sign-in (no session fixation); sign-out and password reset delete sessions on the server.
- Better Auth endpoints that return tokens to the browser (`/get-session`, `/list-sessions`, `/get-access-token`, …) are
  switched off. The page's JavaScript never sees a session token: `/api/account/me` returns only name and email.
- Origin/CSRF checks are on in every environment (tests included). State-changing `/api/account/*` routes also require
  the site's own `Origin` header.
- The site shares `mwt-services.fr` with other apps, so "same origin" is not "same app". See
  [Shared domain](#shared-domain-what-is-and-is-not-protected): redirect targets must be pages of this app, and a
  state-changing request whose `Referer` is another app's page is refused.

### Enterprise: at most 4 devices

Nobody is on Enterprise yet (there is no billing). The rule is enforced on the **server**, in the one place a session is
created (a Better Auth database hook), for password, social and post-verification sign-ins alike.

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
- Better Auth's per-endpoint limits on top: sign-in 10/min, sign-up 15 per 10 min, password reset and verification mail
  3/min, change password 5/min, delete account 5/min. In memory, per process.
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
- Outgoing auth emails (verification, reset, "you already have an account") are capped at 5 per recipient per hour, in
  memory, with the same bounded table. Past the cap the message is silently not sent and the page answers as usual.
- The client address is the **last** `X-Forwarded-For` entry (the one Apache/Caddy appended). The auth route copies it
  into a header Better Auth trusts and overwrites any client-supplied value, so a forged header buys nothing.
- Sign-in answers "Incorrect email or password." for a wrong password and for an unknown address alike (same code,
  similar timing). Password reset always answers the same.
- Passwords: 10–128 characters, not a common password, not one/two repeated characters, not the name or email.
  Hashed by Better Auth (scrypt, per-user salt). The policy runs for sign-up, change, reset.
- Sign-up never signs anyone in (`autoSignIn` is off) and answers the same for a new and an existing address, with or
  without SMTP. With SMTP the owner of an existing address gets an email; without it nothing is sent. The sign-up page
  then says "sign in with this email and your password", which is true for both cases. (Earlier, without SMTP the
  duplicate answer was "An account with this email already exists", which let anyone test whether an address is registered.)

### Shared domain: what is and is not protected

PDF NOVA lives at `https://mwt-services.fr/pdf-nova`, and other apps (a WordPress site at `/kachouri`, …) live on the same
origin. A browser treats everything on `mwt-services.fr` as one origin, so **cookie `Path=/pdf-nova` and the base path
are not security boundaries**: a page of another app can `fetch()` our API (the browser attaches our cookie because the
request URL is under `/pdf-nova`) and can read our pages through an iframe. What the code does about it:

- **Redirect targets** (`callbackURL`, `redirectTo`, `errorCallbackURL`, `newUserCallbackURL`, in the body or the query,
  every repeated value) must be pages of this app: a root-relative path or an absolute URL of our own origin that, after
  dot segments are resolved, is `/pdf-nova` or below it (`isAppRedirect` in `config.ts`, enforced in the Better Auth
  `before` hook). Backslashes, `//`, whitespace/control characters and encoded characters in the path are refused. Without
  this, `POST /request-password-reset {"email": victim, "redirectTo": "/kachouri/?p=1"}` made the emailed link redirect
  to `/kachouri/?p=1&token=<reset token>`, handing the token to another app (account takeover). At the domain root
  (local development) any root-relative path of the site is accepted.
- **Referer**: a state-changing request (`POST`/`DELETE`…) to `/api/auth/*` or `/api/account/*` whose `Referer` is a
  page of this origin outside `/pdf-nova` is refused (403), next to Better Auth's own Origin check.
- Not covered, by design: a script on a sibling path can send requests without a `Referer`
  (`fetch(url, {referrerPolicy: 'no-referrer'})`) and with the shared `Origin`, so it passes both checks; it can also
  read any of our pages and our CSRF-free JSON routes. **Any XSS, malicious plugin or compromised login on another app
  under `mwt-services.fr` can act as a signed-in PDF NOVA user.** The real fix is to serve PDF NOVA from its own
  origin: a subdomain such as `pdf.mwt-services.fr` (cookies then never leave it, no sibling script shares its origin).
  Moving needs the base path removed, new OAuth redirect URIs, and `NEXT_PUBLIC_SITE_URL` updated.

### What the account page shows

Name (editable), email with a Verified / Not verified badge, initials avatar (provider pictures are not loaded, which
keeps the Content-Security-Policy `img-src` closed), current plan, "No subscription — payments are not enabled yet",
sign-in methods (connect/disconnect), active sessions (sign out one / all others), change password, two-factor
("Not available yet"), cloud drives / storage usage / billing (each says "Not available yet"), sign out, delete account
(asks for the password; accounts without one need a sign-in from the last 10 minutes).

## Environment variables

All are read on the server only (`src/lib/env.ts`). Placeholders are in `.env.example`, `deploy/subpath.env.example`
and `deploy/production.env.example`.

| Variable                                                                                                  | Purpose                                                                                                                           |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `AUTH_SECRET`                                                                                             | Turns accounts on. 32+ random characters. Changing it signs everyone out (passwords are unaffected).                              |
| `AUTH_DB_PATH`                                                                                            | SQLite file. Default `./data/auth.sqlite`. Docker sets `/app/data/auth.sqlite` (volume `auth_data`) itself.                       |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`                                                               | Google sign-in.                                                                                                                   |
| `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET`                                                         | Microsoft sign-in (tenant `common`: work, school and personal accounts).                                                          |
| `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET`                                                           | Facebook sign-in.                                                                                                                 |
| `APPLE_CLIENT_ID` + (`APPLE_CLIENT_SECRET` **or** `APPLE_TEAM_ID` + `APPLE_KEY_ID` + `APPLE_PRIVATE_KEY`) | Apple sign-in. With the key details the secret JWT is generated and renewed automatically (Apple's own limit is 6 months).        |
| `SMTP_HOST`, `SMTP_FROM` (+ `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`)                                        | Verification and password-reset email. Port 465 = implicit TLS, others use STARTTLS (required unless the host is localhost).      |
| `RATE_LIMIT_AUTH_PER_MINUTE`                                                                              | Per-IP cap on `/api/auth` (default 120; `0` switches **all** auth rate limits off — only for tests or if a proxy already limits). |

No rebuild is needed for any of these (the pages read them per request); restart the container after editing `.env`.

## OAuth app setup (for the owner)

The redirect URI is always `https://mwt-services.fr/pdf-nova/api/auth/callback/<provider>` with `<provider>` one of
`google`, `microsoft`, `apple`, `facebook`. It must match exactly, including `/pdf-nova`. All four use full-page
redirects, so the site's Content-Security-Policy did not need to change.

### Google

1. Open <https://console.cloud.google.com/> and create a project, for example "PDF NOVA".
2. Menu → **APIs & Services** → **OAuth consent screen** (newer console: **Google Auth Platform**). Choose **External**.
   App name "PDF NOVA", your support email, authorized domain `mwt-services.fr`, developer contact email. Save.
   The only scopes needed are `openid`, `email`, `profile` (no Google review needed).
3. **Audience** / "Publishing status": click **Publish app** (set it to _In production_). While it says _Testing_, only
   listed test users can sign in.
4. **Credentials** (or **Clients**) → **Create credentials** → **OAuth client ID** → application type **Web application**.
   - Authorized JavaScript origins: `https://mwt-services.fr`
   - Authorized redirect URIs: `https://mwt-services.fr/pdf-nova/api/auth/callback/google`
5. Copy the **Client ID** into `GOOGLE_CLIENT_ID` and the **Client secret** into `GOOGLE_CLIENT_SECRET`. Restart.

### Microsoft (Entra ID)

1. Open <https://entra.microsoft.com/> → **Identity** → **Applications** → **App registrations** → **New registration**.
2. Name "PDF NOVA". **Supported account types**: choose _Accounts in any organizational directory (Any Microsoft
   Entra ID tenant – Multitenant) and personal Microsoft accounts_. (The site uses tenant `common`; a narrower choice
   makes sign-in fail.)
3. **Redirect URI**: platform **Web**, value `https://mwt-services.fr/pdf-nova/api/auth/callback/microsoft`. **Register**.
4. On the overview page copy **Application (client) ID** into `MICROSOFT_CLIENT_ID`.
5. **Certificates & secrets** → **New client secret** → pick the longest lifetime → copy the **Value** (not the
   "Secret ID"; it is shown only once) into `MICROSOFT_CLIENT_SECRET`. Put the expiry date in your calendar: when it
   runs out Microsoft sign-in stops until you create a new secret.
6. **API permissions**: the default _Microsoft Graph → User.Read_ is enough (the site also asks for `openid profile email`).
7. Restart.

### Facebook

1. Open <https://developers.facebook.com/> → **My Apps** → **Create App**. Use case **Authenticate and request data
   from users with Facebook Login** (older wording: _Consumer_). App name "PDF NOVA", your contact email.
2. In the app, open **Use cases** → **Facebook Login** → **Customize** (older: **Products → Facebook Login → Settings**):
   - **Valid OAuth Redirect URIs**: `https://mwt-services.fr/pdf-nova/api/auth/callback/facebook`
   - Under permissions, add **email** (public_profile is there already).
3. **App settings** → **Basic**: copy **App ID** into `FACEBOOK_CLIENT_ID`, click **Show** next to **App secret** and copy it
   into `FACEBOOK_CLIENT_SECRET`. Fill in: **App domains** `mwt-services.fr`, **Privacy policy URL**
   `https://mwt-services.fr/pdf-nova/privacy`, a category, and for **User data deletion** choose _Data deletion
   instructions URL_ → `https://mwt-services.fr/pdf-nova/account` (people delete their own account there).
4. Switch the toggle at the top from **Development** to **Live**. In Development mode only you and listed testers can
   sign in. Restart.

### Apple

Needs a paid Apple Developer Program membership.

1. <https://developer.apple.com/account> → **Certificates, Identifiers & Profiles** → **Identifiers** → **+** → **App IDs**
   → **App**. Description "PDF NOVA", Bundle ID e.g. `fr.mwt-services.pdfnova`. Tick the capability **Sign in with
   Apple**. **Continue → Register**.
2. **Identifiers** → **+** → **Services IDs**. Description "PDF NOVA web", identifier e.g. `fr.mwt-services.pdfnova.web`
   — **this is `APPLE_CLIENT_ID`**. Register, open it again, tick **Sign in with Apple**, click **Configure**:
   - Primary App ID: the one from step 1
   - Domains and subdomains: `mwt-services.fr`
   - Return URLs: `https://mwt-services.fr/pdf-nova/api/auth/callback/apple`
   - **Next → Done → Continue → Save**. (If Apple asks you to verify the domain, it gives you a file that must be
     served from the root of `mwt-services.fr`, which belongs to the main site.)
3. **Keys** → **+**. Name "PDF NOVA sign in", tick **Sign in with Apple** → **Configure** → choose the primary App ID →
   **Save → Continue → Register**. **Download** the `.p8` file now (Apple lets you do it once) and note the **Key ID**.
4. Your **Team ID** is on the **Membership details** page.
5. In `.env`:
   ```
   APPLE_CLIENT_ID=fr.mwt-services.pdfnova.web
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
default, 465 uses TLS from the start). Use the mailbox or relay of a domain you control, for example an OVH e-mail address
on `mwt-services.fr`, and make sure the domain has SPF and DKIM records, otherwise the messages land in spam.

With SMTP configured:

- a new account must confirm its address (link valid 24 hours) before the first sign-in;
- "Forgot your password?" works (link valid 1 hour, single use, ends all other sessions);
- someone who tries to sign up with an existing address gets an email saying so (no leak on the page).

Without SMTP: sign-up works (the person signs in right after it), the account shows **Not verified**, and the reset pages
say "not available yet". Failed sends are logged as `[auth] email could not be sent: <error name>` — never with the
address or the content. Mail is sent in the background so response times do not reveal whether an address exists.

## Backup and restore

The database is one SQLite file with sessions and password hashes. Treat backups like secrets (encrypt them, keep
them out of any web-served folder).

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
  secret, limit ticket, throttle, error messages (`src/lib/auth`, `src/services/auth`, `src/features/account`), the
  entitlement rule, and **real Better Auth on an in-memory SQLite**: sign-up/sign-in, generic errors, session limit
  (5th refused, expired not counted, per user, plan-dependent), cookies and base path, CSRF, disabled endpoints, mail
  verification and reset, deletion, no self-service plan changes, redirect targets limited to the app, the Referer rule,
  pre-registered Facebook identities, uniform sign-up, the forced session race and the mail cap (`auth.test.ts`), the
  redirect/Referer helpers and the bounded counters (`config.test.ts`), plus the route wrapper (`handler.test.ts`: base
  path, throttle incl. byte-order-mark and content-type bypasses, IP cap, session-limit ticket and sign-out, IDOR).
- Browser (Playwright, `tests/e2e/account.spec.ts`, production build; the config starts the server with a throwaway
  `AUTH_SECRET` and database): header menu, sign-up → sign-in → account page → sign-out → sign-in → rename → delete, sessions
  across two browsers, the Enterprise 5th-session flow, open-redirect attempts, no tokens in JSON, noindex, buttons
  hidden for unconfigured providers. Also run with `NEXT_PUBLIC_BASE_PATH=/pdf-nova`:
  `NEXT_PUBLIC_BASE_PATH=/pdf-nova npm run build` then the same command with the variable set.

## Not done yet

- **Real provider sign-in is untested**: there are no OAuth keys on this machine, so the Google/Microsoft/Facebook/Apple
  round trips were not run. The linking and session-limit paths around them are covered by tests; do one real sign-in
  per provider after configuring it.
- Two-factor authentication (Better Auth has a plugin; not enabled).
- Cloud drives, storage usage and billing: the cards say "Not available yet" and there is no code behind them.
- Changing the email address, uploading an avatar, adding a password to a social-only account without email.
- Account deletion has no confirmation email (it asks for the password instead).
- Rate limits and the failed-sign-in counter live in memory (single container); move to the database or the proxy
  before running several instances.
- No CAPTCHA and no breached-password (Have I Been Pwned) lookup; the blocklist is a short built-in list.
- "Last active" in the sessions list is updated about once a day.
- No subdomain: see [Shared domain](#shared-domain-what-is-and-is-not-protected) for what that leaves open.
