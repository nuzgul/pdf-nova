# Website analytics (admin → Analytics)

First-party, cookieless usage statistics for pdf-nova.com, shown at **/admin/analytics** (admin roles with the
`jobs.read` permission, services/admin/rbac.ts; checked on the server by `adminPage`; 2FA required like every admin
page). Built 2026-10-17.
**Data starts on the day this is deployed — there is no earlier history, and none is invented.**

## What is collected

| Beacon (browser → `POST /api/analytics`) | When                                                                                                                | Body                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| page view                                | every client-side navigation, except `/admin` pages (`PageViewBeacon` in `app/[lang]/layout.tsx`)                   | `{ kind: 'view' }`                                                                    |
| tool run                                 | a tool finishes a processing job (`useTask` success / error; on upload for PDF to Text, PDF to CSV, Read PDF Aloud) | `{ kind: 'run', id: <random UUID>, tool: <registry slug>, outcome: 'ok' \| 'error' }` |

The server (`app/api/analytics/route.ts` → `services/analytics/analytics.ts`) adds, from the request itself:

- **visitor id**: guests = sha256(daily random salt | IP (/64 for IPv6) | User-Agent); signed-in = sha256(salt |
  account id). The salt lives in `analytics_salt` and is deleted at the end of the day. IP and User-Agent are never
  stored.
- **account id + plan** (`free` / `pro` / `enterprise`) at the time of the event, from the session (never from the
  browser). Guests have neither.

Never collected: file names, contents, extracted text, sizes, page counts, options, prompts, page URLs.
Dropped: crawlers/headless/preview user agents, `Sec-GPC: 1`, `DNT: 1`, requests without our Origin (403),
unknown tool slugs (400). Rate limit 120/min per IP. Nothing is recorded while accounts (the database) are off.

## Tables (created at start-up by `ensureAnalyticsSchema`, same SQLite file as accounts)

- `analytics_salt(day PK, salt)` — today's key only.
- `visitor_day(day, visitor, user_id, plan, views)` — PK (day, visitor): one row per visitor per day.
- `tool_run(id PK, at, day, tool, outcome, retry, visitor, user_id, plan)` — indexes `(day, tool)` and
  `(visitor, tool, at)`. `id` = the browser's random run id, so a resent beacon is ignored (`INSERT OR IGNORE`).

Days are calendar days in **Europe/Paris** (`REPORT_TZ`), computed when the row is written. Rows older than 400 days
(~13 months) are deleted once a day by the first beacon.

## Definitions (also shown on the page)

- **Page views**: beacons of kind view. **Unique visitors**: distinct visitor ids — a guest is one browser per day
  (over several days the guest part counts visitor-days), a signed-in user is one account. A guest who signs in counts
  once as a guest and once as a user that day.
- **Guest visitors**: visitor ids without an account. **Active users**: accounts that opened the site signed in during
  the range. **Registered users**: all accounts today. **New registrations**: `user.createdAt` in the range (Paris days).
- **Successful / failed runs**: `outcome`. **Retry**: a run within 10 minutes after a failed run of the same tool by
  the same visitor. Cancelled jobs are not counted; opening a tool or clicking is not a run.
- **Change**: successful runs vs the previous period of the same length.

Filters: Today, Last 7 days, Last 30 days, custom From/To (GET form; swapped dates are fixed, the end is capped at
today, at most 366 days). Weekly charts: the last 8 weeks (Monday start).

## Limits

- Blocked requests (ad blockers, GPC/DNT, no JavaScript) are not counted, so numbers are a lower bound.
- Guests behind one IP with the same browser version on the same day count as one visitor.
- Server-side processing times and errors stay in `usage_event` (admin → PDF Tools / Processing Jobs / AI & APIs).
- The privacy page (`src/components/legal/privacy/<locale>.tsx`: Technical data and logs, legal bases, retention,
  cookies; English + 5 translations) describes this; owner approval of that text is required before deploying.

## Tests

`src/services/analytics/analytics.test.ts` (validation, bot/GPC filter, Paris day boundaries incl. DST, periods,
unique visitors, guest/member/plan classification, dedupe, ok/failed/retry, previous period, weekly buckets, index use
and 60k-row timing); `tests/e2e/analytics.spec.ts` (real merge run → one run row, beacon bodies carry no file data,
foreign/unknown/bot beacons refused, admin-only page, filters, 375 px layout).
