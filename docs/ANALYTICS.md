# Website analytics (admin → Analytics, admin → Visitor Logs)

First-party, cookieless usage statistics for pdf-nova.com:

- **/admin/analytics** — aggregated statistics (admin roles with `jobs.read`, incl. Read-only analyst).
- **/admin/visitors** — Visitor Logs with IP addresses and countries (`visitors.read`: **Super Admin and Admin
  only**). Server component only; there is no API that returns visitor logs.

Both are checked on the server by `adminPage` (services/admin/rbac.ts); 2FA is required like every admin page.
Built 2026-10-17 (statistics), extended 2026-10-17 evening (IP + country visitor log, sessions, countries).
**Data starts when each part was deployed — there is no earlier history, and none is invented.** Rows from before the
country release have no country ("Unknown") and no sessions.

## What is collected

| Beacon (browser → `POST /api/analytics`) | When                                                                                                                                                                                                                           | Body                                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| page view                                | every client-side navigation, except `/admin` pages (`PageViewBeacon` in `app/[lang]/layout.tsx`)                                                                                                                              | `{ kind: 'view', id: <random UUID>, path }` + on the first page of a visit `landing: true, ref: document.referrer, src: <utm_source or null>` |
| tool run                                 | a tool finishes a processing job (`useTask` success / error; on upload for PDF to Text, PDF to CSV, Read PDF Aloud)                                                                                                            | `{ kind: 'run', id: <random UUID>, tool: <registry slug>, outcome: 'ok' \| 'error' }`                                                         |
| Pro limit                                | `useTask` gets a plan refusal from the API instead of a failure (`reportLimit`): `UPGRADE_REQUIRED` → `upgrade`, `PAYLOAD_TOO_LARGE` + `api.fileTooLarge` → `file-size`, `RATE_LIMITED` without `api.rateLimited` → `ai-daily` | `{ kind: 'limit', limit, tool }` (not in the visitor log)                                                                                     |

The server (`app/api/analytics/route.ts` → `services/analytics/analytics.ts`) adds, from the request itself:

- **IP address**: `clientIp()` (services/api/rate-limit.ts) = the **last** `X-Forwarded-For` hop, i.e. the address
  Apache appends for the TCP peer. Earlier hops (which a browser can send) are ignored; no other client header is
  trusted. Without a proxy (local runs) Next fills in the socket address (loopback → country Unknown).
- **country**: `services/analytics/geoip.ts` looks the IP up in DB-IP's free **IP to Country Lite** database
  (CC BY 4.0, attribution "IP Geolocation by DB-IP" on both admin pages). The file
  `dbip-country-lite.csv.gz` (~4.5 MB) is downloaded from download.db-ip.com into the data folder next to the
  accounts DB (`/app/data` volume on the server) and refreshed when older than 32 days; lookups are in memory
  (binary search, ~2 s to load once, ~15 MB RAM). **No visitor IP is ever sent to a third party.** Reserved/private
  addresses, addresses not in the file, or no file (download failed, retried hourly / every minute at start) →
  null = "Unknown". A country is where the IP is registered, not where the person is (VPN, proxy, mobile carrier).
- **visitor id** (statistics only): guests = sha256(daily random salt | IP (/64 for IPv6) | User-Agent); signed-in =
  sha256(salt | account id). The salt lives in `analytics_salt` and is deleted at the end of the day.
- **account id + plan** (`free` / `pro` / `enterprise`) at the time of the event, from the session (never from the
  browser). Guests have neither.
- **page** = a known route only (`normalizePage`: `/`, tool slugs, top-level pages, `/blog/<slug>`; deeper paths →
  `/page/…`, unknown → `(other)`; query strings and hashes dropped) + **language** from the locale prefix;
  **source** = the referrer's host name only (`sourceOf`; our own site / none → `direct`), or the host name in the
  link's own label when there is one (`?utm_source=youtube.com`, `taggedSource`, since 2026-11-11: apps open links
  without a referrer; only a host-shaped value is kept, anything else is ignored; `utm_medium` / `utm_campaign`
  are not read). Our own posts use it on clickable links only (marketing project `marketing/links.py`); **device** =
  mobile / tablet / desktop from the User-Agent (`deviceOf`), once per visitor-day.

Never collected: file names, contents, extracted text, sizes, page counts, options, prompts, query strings, full
referrer URLs, the User-Agent (only hashed / device type). Dropped: crawlers/headless/preview user agents, `Sec-GPC: 1`, `DNT: 1`, requests without
our Origin (403), unknown tool slugs (400), **guests from data-center / crawler networks** (below). Rate limit 120/min
per IP. Nothing is recorded while accounts are off.

### Data-center networks (added 2026-10-18)

Some automated visitors run our JavaScript with a normal browser User-Agent, so the User-Agent filter misses them:
mail link scanners (e.g. `2607:f8b0:400d:c05::11`, Google, which opened /sign-in and /tools a minute after a sign-up
mail went out), link previews and headless browsers on cloud VMs (e.g. `34.123.170.104`, Google Cloud).
`services/analytics/datacenter.ts` checks the visitor IP against:

| Provider                       | File (downloaded into the data folder, refreshed weekly)                                   | Cached as             |
| ------------------------------ | ------------------------------------------------------------------------------------------ | --------------------- |
| Google (incl. Cloud, crawlers) | `https://www.gstatic.com/ipranges/goog.json` (all Google ranges; `cloud.json` is a subset) | `ipranges-google.txt` |
| Bing                           | `https://www.bing.com/toolbox/bingbot.json`                                                | `ipranges-bing.txt`   |
| AWS                            | `https://ip-ranges.amazonaws.com/ip-ranges.json` (IPv4 + IPv6)                             | `ipranges-aws.txt`    |
| Azure / Microsoft cloud        | Service Tags `AzureCloud` (weekly file name, found on download page id=56519)              | `ipranges-azure.txt`  |

A built-in list (`BUILT_IN`: 2607:f8b0::/32, 2001:4860::/32, 66.249.64.0/19, 34.64.0.0/10, 35.184.0.0/13, three
Bingbot /24s) always applies, also before the first download. A broken or failed download keeps the previous file
(retried hourly); lookups are in memory (binary search over merged ranges; IPv6 by its first 64 bits). Like DB-IP,
only the lists are fetched — **no visitor IP is sent anywhere**.

**Decision: drop, not flag.** Such beacons are dropped before anything is written (same as bot User-Agents), instead
of being stored as "bot" rows behind a "Show bots" filter, because: (1) it matches the existing bot rule, so all
counters, sessions, countries and the log stay consistent without a `bot` condition in every query; (2) storing IP
rows of non-human traffic would keep personal data for no statistical use (data minimization); (3) no schema or UI
change. The cost: a real guest on a cloud VPN / virtual desktop / Google or Microsoft corporate network is not
counted (numbers stay a lower bound). **Signed-in accounts are never dropped by this rule** (a verified account is
a person, even behind a cloud IP). Existing rows are not changed; the rule applies from the deploy on.

**The owner's / admins' own visits are never recorded** (owner rule 2026-10-17):

- Server: any request signed in as an admin team account (a row in `admin_member`, e.g. kamar.benarbia@gmail.com)
  is dropped (`isAdminAccount`), on every device.
- Browser: every admin page sets `localStorage['pdfnova:analytics-excluded'] = '1'` (`ExcludeThisBrowser` in the
  admin layout); from then on that browser sends no beacon at all, even signed out. So each device/browser is
  excluded after its first visit to /admin (owner's PC browsers and Galaxy S24 FE). Clearing site data, a private
  window, or a new browser removes the flag until /admin is opened there again.
- **Hidden addresses** (owner request 2026-11-18, `analytics_hidden`): admin → Visitor Logs → "Your own visits"
  hides an address — "Hide this device's address" (the request's own IP) or the Hide button on any row. An IPv4 is
  hidden as itself, an IPv6 by its /64 (`addressOf`, one home line or phone). Beacons from a hidden address are
  dropped (`isHiddenIp`, before anything is written) and its existing rows are left out of the log; nothing is
  deleted, and "Show again" undoes it (`POST /api/admin/visitors`, `visitors.read`, audited). The log stores no
  phone model (Chrome sends none), so a phone is recognised only by its address. A mobile-data IPv4 is usually
  shared (CGNAT): hiding it hides strangers too, and the phone gets a new address later, so the browser flag above
  is what keeps a phone out on mobile data.

## Tables (created / migrated at start-up by `ensureAnalyticsSchema`, same SQLite file as accounts)

- `analytics_salt(day PK, salt)` — today's key only.
- `analytics_hidden(address PK, at)` — the owner's hidden addresses (IPv4, or IPv6 `…::/64`).
- `visitor_day(day, visitor, user_id, plan, views, pricing, country, sessions, last_at)` — PK (day, visitor). No IP.
- `analytics_daily(day, dim, key, n)` — PK (day, dim, key): counters for `page` (views), `locale` (views), `source`
  (landings), `device` (new visitor-days).
- `limit_hit(day, visitor, kind, tool, user_id, plan, n)` — PK (day, visitor, kind, tool): one row per visitor and day,
  `n` = refusals. `visitor_day.pricing` = the visitor opened /pricing that day.
- `tool_run(id PK, at, day, tool, outcome, retry, visitor, user_id, plan, country)` — indexes `(day, tool)`,
  `(visitor, tool, at)`. No IP.
- `visitor_log(id, event UNIQUE, at, day, ip, country, user_id, plan, page, tool, status)` — one row per page view
  (`status = 'view'`) or run (`'ok'` / `'error'`); indexes `(day, at)`, `(ip)`, `(country, day)`. `event` =
  `view:<id>` / `run:<id>`: a resent beacon is ignored here **and everywhere else** (`INSERT OR IGNORE`, then
  nothing more is written). View beacons from pages loaded before this release have no id and are always counted.

The new columns are added with `ALTER TABLE … ADD COLUMN` when missing (existing rows kept).

**Retention:** `visitor_log` (identifiable: IP + account) **30 days** (`LOG_RETENTION_DAYS`); `visitor_day` and
`tool_run` (no IP) 400 days (~13 months). Rows are purged once a day by the first beacon. Days are calendar days in
**Europe/Paris** (`REPORT_TZ`); the log shows Paris time.

## Definitions (also shown on the page)

- **Page views**: view beacons. **Sessions**: page views by one visitor with < 30 min between hits (a tool run keeps
  a session alive; a session crossing midnight counts on both days). **Unique visitors**: distinct visitor ids (a
  guest is one browser per day; over several days the guest part counts visitor-days; an account is one visitor).
- **Anonymous visitors**: visitor ids without an account. **Active users** (authenticated): accounts that opened the
  site signed in during the range. **Registered users**: all accounts today. **New registrations**: `user.createdAt`
  in the range (Paris days).
- **Successful / failed runs**: `outcome`. **Retry**: a run within 10 minutes after a failed run of the same tool by
  the same visitor. Cancelled jobs are not counted; opening a tool or clicking is not a run.
- **Change**: successful runs vs the previous period of the same length.
- **Visitors by country**: unique visitors, page views, successful/failed runs and the most used tool per country.
- **Pro limits**: visitors refused by the plan (per limit and tool), and how many of them opened /pricing the same day
  (before or after). Refusals are not counted as failed runs.

Filters (Analytics): Today, Last 7 days, Last 30 days, custom From/To (swapped dates fixed, end capped at today, at
most 366 days). Weekly charts: last 8 weeks (Monday start). Visitor Logs: date range, IP (prefix), country (incl.
Unknown), user type, plan, tool, status; sortable date/IP/country/plan/page/status; 50 rows per page.
Each log row also shows device type, OS family and browser + major version ("Desktop", "Windows", "Chrome 141"),
derived from the User-Agent at record time (`deviceOf`/`osOf`/`browserOf`; the raw User-Agent is not stored; no OS
version since browsers freeze it), and "Came from" = the referring host (or Direct / unknown) on the first page of a
visit, "—" on other pages and runs. Rows logged before these columns existed show Unknown / —.

## Upgrade funnel

Three plain daily counters in `analytics_daily` with `dim = 'funnel'`, key `step|tool|product|source` (`-` = none,
`direct` = no known source): `paywall` (upgrade prompt shown, beacon `{kind:'funnel',step,tool?,product?,src?}`),
`buy` (Buy clicked, same beacon) and `checkout` (Stripe session created, recorded server-side by
`/api/billing/checkout`, which also puts `source`/`tool` in the session metadata). `tool` must be a known slug,
`product` a catalogue key, `src` a host (same sanitizer as the landing source, kept per browser session in
`sessionStorage` by `landingSource()`). No visitor id, IP or account is stored; admins, excluded browsers and
data-center guests are dropped as for other beacons. Admin → Analytics → "Upgrade funnel".

## Limits

- Blocked requests (ad blockers, GPC/DNT, no JavaScript, guests on data-center networks) are not counted, so numbers
  are a lower bound. Automated visitors on other networks (home/mobile IPs, small hosters) can still be counted.
- Guests behind one IP with the same browser version on the same day count as one visitor.
- A guest who signs up becomes a different visitor (account-keyed), so "limit → paid" cannot be followed through a
  sign-up; the funnel stops at "opened Pricing". Only the cloud/AI tools are plan-gated today (local tools are not).
- Server-side processing times and errors stay in `usage_event` (admin → PDF Tools / Processing Jobs / AI & APIs).
- The privacy page (`src/components/legal/privacy/<locale>.tsx`: Technical data and logs, legal bases, retention;
  English + 5 translations) describes the visitor log, DB-IP lookup, 30-day and 13-month retention.

## Tests

`src/services/analytics/analytics.test.ts` (validation, page normalization, sources, devices, limits, bot/GPC filter, Paris days incl. DST,
periods, unique visitors, sessions, guest/member/plan, countries + top tool, schema migration of first-release
tables, visitor log fields, dedupe of resent view/run beacons, log filters/sort/paging/LIKE escaping, 30-day log
purge vs 13-month stats, index use and 60k-row timing); `src/services/analytics/geoip.test.ts` (IPv4/IPv6 ranges and
edges, reserved/unknown/junk → null, download failure → null without retry storm);
`src/services/analytics/datacenter.test.ts` (live-log Google addresses, range edges, merging, provider formats,
download/cache/built-in fallback without a retry storm); `src/services/admin/rbac.test.ts` (visitors.read only for Super Admin/Admin); `tests/e2e/analytics.spec.ts` (real
merge run → stats + log row, beacon bodies carry no file data, last XFF hop + DB-IP country, resent beacons once,
foreign/unknown/bot and data-center guest beacons refused, customer and read-only analyst cannot open the log, country table, log filters
and sorting, 375 px layout, limit → pricing row, top pages). Pages/sources/devices/limits: also in
analytics.test.ts; refusal mapping: `src/features/analytics/beacon.test.ts`. Email alerts are separate: docs/ALERTS.md.
