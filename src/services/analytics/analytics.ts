import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { isLocale, type Locale } from '@/i18n/config';
import { parsePlanId, PLAN_ORDER, type PlanId } from '@/lib/entitlements/plans';
import { addressOf } from '@/services/api/rate-limit';
import { isProductKey } from '@/services/billing/catalog';

/**
 * First-party, cookieless website analytics (docs/ANALYTICS.md). Collected from the release of this module on;
 * there is no older history and none is invented.
 *
 * - Visitors: the browser sends one beacon per page view. Nothing is stored on the device. The server derives a
 *   visitor id = sha256(daily random salt | IP (/64 for IPv6) | User-Agent) for guests and sha256(salt | account
 *   id) for signed-in visitors, who also carry their account id and plan. The salt is deleted when the day ends,
 *   so guest ids cannot be linked across days or reversed.
 * - Tool runs: one beacon per finished processing job (useTask) with the tool slug, ok/error and a random run id
 *   (a resent beacon is ignored). Never file names, contents, text, page counts or options.
 * - Page views also carry the page (normalized to a known route, never a query string), the language and, on the
 *   first page of a visit, the referring site's host name; the device type comes from the User-Agent. These are
 *   kept only as daily counters (analytics_daily).
 * - Pro limits: when a Free user or guest is refused by a plan (a Pro tool, the plan's file size, the daily AI cap),
 *   useTask sends a limit beacon instead of a failed run (limit_hit: one row per visitor, day, limit and tool), so
 *   "hit a limit → opened Pricing that day" can be counted (visitor_day.pricing).
 * - Country (services/analytics/geoip.ts, local DB-IP database) is stored with each visitor-day and run.
 * - Visitor log: one row per page view / run with the full IP address, country, device type, operating system,
 *   browser, referring site (first page of a visit), account, plan and page or tool,
 *   for admins with `visitors.read`. Kept LOG_RETENTION_DAYS only; the statistics above never hold an IP.
 * - Days are calendar days in REPORT_TZ. Rows older than RETENTION_DAYS are deleted.
 */
export const REPORT_TZ = 'Europe/Paris';
const RETENTION_DAYS = 400;
/** Identifiable visitor log (IP addresses): 30 days. */
export const LOG_RETENTION_DAYS = 30;
/** A page view more than this after the visitor's previous hit starts a new session. */
const SESSION_GAP_MS = 30 * 60_000;
/** A run that follows a failed run of the same tool by the same visitor within this window is a retry. */
const RETRY_WINDOW_MS = 10 * 60_000;
const DAY_MS = 86_400_000;

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: REPORT_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
/** YYYY-MM-DD of an instant in REPORT_TZ. */
export const dayOf = (ms: number) => dayFormat.format(ms);
export const todayInReport = () => dayOf(Date.now());
export const addDays = (day: string, n: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
const spanDays = (p: Period) => Math.round((Date.parse(p.to) - Date.parse(p.from)) / DAY_MS) + 1;

export function ensureAnalyticsSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS analytics_salt (day TEXT PRIMARY KEY, salt TEXT NOT NULL) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS visitor_day (
      day TEXT NOT NULL,
      visitor TEXT NOT NULL,
      user_id TEXT,
      plan TEXT,
      views INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, visitor)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS tool_run (
      id TEXT PRIMARY KEY,
      at INTEGER NOT NULL,
      day TEXT NOT NULL,
      tool TEXT NOT NULL,
      outcome TEXT NOT NULL,
      retry INTEGER NOT NULL DEFAULT 0,
      visitor TEXT NOT NULL,
      user_id TEXT,
      plan TEXT
    );
    CREATE INDEX IF NOT EXISTS tool_run_day ON tool_run(day, tool);
    CREATE INDEX IF NOT EXISTS tool_run_visitor ON tool_run(visitor, tool, at);
    CREATE TABLE IF NOT EXISTS analytics_daily (
      day TEXT NOT NULL,
      dim TEXT NOT NULL,
      key TEXT NOT NULL,
      n INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, dim, key)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS limit_hit (
      day TEXT NOT NULL,
      visitor TEXT NOT NULL,
      kind TEXT NOT NULL,
      tool TEXT NOT NULL,
      user_id TEXT,
      plan TEXT,
      n INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, visitor, kind, tool)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS visitor_log (
      id INTEGER PRIMARY KEY,
      event TEXT UNIQUE,
      at INTEGER NOT NULL,
      day TEXT NOT NULL,
      ip TEXT,
      country TEXT,
      user_id TEXT,
      plan TEXT,
      page TEXT,
      tool TEXT,
      status TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS visitor_log_day ON visitor_log(day, at);
    CREATE INDEX IF NOT EXISTS visitor_log_ip ON visitor_log(ip);
    CREATE INDEX IF NOT EXISTS visitor_log_country ON visitor_log(country, day);
    CREATE TABLE IF NOT EXISTS analytics_hidden (address TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID;
  `);
  // Columns added after the first release; older rows keep the defaults. visitor_day.pricing = this visitor opened
  // the Pricing page that day.
  addColumns(db, 'visitor_day', {
    pricing: 'INTEGER NOT NULL DEFAULT 0',
    country: 'TEXT',
    sessions: 'INTEGER NOT NULL DEFAULT 0',
    last_at: 'INTEGER',
  });
  addColumns(db, 'tool_run', { country: 'TEXT' });
  addColumns(db, 'visitor_log', { device: 'TEXT', os: 'TEXT', browser: 'TEXT', source: 'TEXT' });
}

function addColumns(db: DatabaseSync, table: string, columns: Record<string, string>) {
  const have = new Set(
    (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name),
  );
  for (const [name, type] of Object.entries(columns))
    if (!have.has(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
}

/** `id`: random per beacon so a resent one is ignored (view beacons from pages loaded before 2026-10-18 have none). */
export type Hit =
  | { kind: 'view'; id: string | null; path: string; locale: Locale; source: string | null }
  | { kind: 'run'; id: string; tool: string; outcome: 'ok' | 'error' }
  | { kind: 'limit'; limit: LimitKind; tool: string }
  | {
      kind: 'funnel';
      step: 'paywall' | 'buy';
      tool: string | null;
      product: string | null;
      source: string | null;
    };

/** Plan refusals (features/analytics/beacon.tsx decides which API errors are which). */
const LIMIT_KINDS = ['upgrade', 'file-size', 'ai-daily'] as const;
export type LimitKind = (typeof LIMIT_KINDS)[number];

const RUN_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/** Top-level pages besides tools (app/[lang]); anything deeper than one level is cut to "/page/…". */
const PAGES = new Set([
  'tools',
  'pricing',
  'blog',
  'account',
  'dashboard',
  'files',
  'settings',
  'support',
  'privacy',
  'terms',
  'delete-account',
  'sign-in',
  'sign-up',
  'forgot-password',
  'reset-password',
]);

/**
 * The page as a known route: "/", "/merge-pdf", "/blog/<article>", "/support/…" (ids, tokens and query strings are
 * never kept); anything unknown is "(other)". The language comes from the locale prefix.
 */
export function normalizePage(
  pathname: string,
  isTool: (slug: string) => boolean,
): { path: string; locale: Locale } {
  const parts = pathname.slice(0, 300).split(/[?#]/)[0].split('/').filter(Boolean);
  const locale: Locale = isLocale(parts[0]) ? (parts.shift() as Locale) : 'en';
  const [first, second] = parts;
  if (!first) return { path: '/', locale };
  if (first === 'blog' && parts.length === 2 && /^[a-z0-9-]{1,100}$/.test(second))
    return { path: `/blog/${second}`, locale };
  if (parts.length === 1 && (PAGES.has(first) || isTool(first))) return { path: `/${first}`, locale };
  if (PAGES.has(first)) return { path: `/${first}/…`, locale };
  return { path: '(other)', locale };
}

/** The referring site's host name ("google.com"); null for none, our own site or anything unparseable. */
export function sourceOf(referrer: unknown, ownHost: string): string | null {
  if (typeof referrer !== 'string' || !referrer) return null;
  try {
    const url = new URL(referrer.slice(0, 500));
    const host = (url.protocol === 'android-app:' ? url.host : url.hostname)
      .toLowerCase()
      .replace(/^www\./, '');
    return host && host !== ownHost.toLowerCase().replace(/^www\./, '') ? host.slice(0, 100) : null;
  } catch {
    return null;
  }
}

/**
 * The site named by a link's own label (`?utm_source=youtube.com`), for links opened from apps, which send no
 * referrer. Only a host name is accepted, so what is stored stays "the website the visit came from".
 */
export const taggedSource = (tag: unknown, ownHost: string) =>
  typeof tag === 'string' && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(tag)
    ? sourceOf(`https://${tag}`, ownHost)
    : null;

export const deviceOf = (userAgent: string) =>
  /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(userAgent)
    ? 'tablet'
    : /Mobi|iPhone|iPod/i.test(userAgent)
      ? 'mobile'
      : 'desktop';

/** Operating system family from the User-Agent, or null. No version: browsers freeze it (Windows 11 says 10). */
export const osOf = (userAgent: string) =>
  /Windows/i.test(userAgent)
    ? 'Windows'
    : /iPhone|iPod/i.test(userAgent)
      ? 'iOS'
      : /iPad/i.test(userAgent)
        ? 'iPadOS'
        : /CrOS/.test(userAgent)
          ? 'ChromeOS'
          : /Android/i.test(userAgent)
            ? 'Android'
            : /Macintosh|Mac OS X/i.test(userAgent)
              ? 'macOS'
              : /Linux/i.test(userAgent)
                ? 'Linux'
                : null;

/** First match wins: Edge, Opera, Samsung and in-app browsers also say "Chrome", and Chrome also says "Safari". */
const BROWSERS: [string, RegExp][] = [
  ['Edge', /Edg(?:e|A|iOS)?\/(\d+)/],
  ['Opera', /(?:OPR|OPT)\/(\d+)/],
  ['Samsung Internet', /SamsungBrowser\/(\d+)/],
  ['Yandex', /YaBrowser\/(\d+)/],
  ['Facebook', /FBAV\/(\d+)/],
  ['Instagram', /Instagram (\d+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/],
  ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
  ['Safari', /Version\/(\d+)[\d.]* (?:Mobile\/\S+ )?Safari\//],
];

/** Browser name and major version from the User-Agent ("Chrome 141"), or null. */
export function browserOf(userAgent: string) {
  for (const [name, re] of BROWSERS) {
    const m = re.exec(userAgent);
    if (m) return `${name} ${m[1]}`;
  }
  return null;
}

/** The beacon body, or null when it is malformed or names a tool `isTool` does not know. */
export function parseHit(body: unknown, isTool: (slug: string) => boolean, ownHost = ''): Hit | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  if (b.kind === 'view' && typeof b.path === 'string')
    return {
      kind: 'view',
      id: typeof b.id === 'string' && RUN_ID.test(b.id) ? b.id : null,
      ...normalizePage(b.path, isTool),
      source:
        b.landing === true ? (taggedSource(b.src, ownHost) ?? sourceOf(b.ref, ownHost) ?? 'direct') : null,
    };
  if (b.kind === 'funnel' && (b.step === 'paywall' || b.step === 'buy')) {
    const tool = b.tool === undefined ? null : typeof b.tool === 'string' && isTool(b.tool) ? b.tool : false;
    const product = b.product === undefined ? null : isProductKey(b.product) ? b.product : false;
    return tool === false || product === false
      ? null
      : { kind: 'funnel', step: b.step, tool, product, source: taggedSource(b.src, ownHost) };
  }
  if (
    b.kind === 'limit' &&
    LIMIT_KINDS.includes(b.limit as LimitKind) &&
    typeof b.tool === 'string' &&
    isTool(b.tool)
  )
    return { kind: 'limit', limit: b.limit as LimitKind, tool: b.tool };
  if (
    b.kind === 'run' &&
    typeof b.id === 'string' &&
    RUN_ID.test(b.id) &&
    typeof b.tool === 'string' &&
    isTool(b.tool) &&
    (b.outcome === 'ok' || b.outcome === 'error')
  )
    return { kind: 'run', id: b.id, tool: b.tool, outcome: b.outcome };
  return null;
}

/**
 * Upgrade funnel counter (docs/ANALYTICS.md): analytics_daily dim 'funnel', key "step|tool|product|source" with
 * "-" for none and "direct" for no known source. No visitor id, no identity.
 */
export function recordFunnel(
  db: DatabaseSync,
  step: 'paywall' | 'buy' | 'checkout',
  detail: { tool?: string | null; product?: string | null; source?: string | null } = {},
  now = Date.now(),
): void {
  db.prepare(
    `INSERT INTO analytics_daily (day, dim, key, n) VALUES (?, 'funnel', ?, 1)
     ON CONFLICT(day, dim, key) DO UPDATE SET n = n + 1`,
  ).run(dayOf(now), [step, detail.tool || '-', detail.product || '-', detail.source || 'direct'].join('|'));
}

/** Funnel steps over `p`, biggest first. */
export function funnelReport(db: DatabaseSync, p: Period) {
  const order = ['paywall', 'buy', 'checkout'];
  return topCounts(db, p, 'funnel', 200)
    .map(({ key, n }) => {
      const [step, tool, product, source] = key.split('|');
      return { step, tool, product, source, n };
    })
    .sort((a, b) => order.indexOf(a.step) - order.indexOf(b.step));
}

/** Admin team accounts (owner rule 2026-10-17): their visits and runs are never recorded, on any device. */
export const isAdminAccount = (db: DatabaseSync, userId: string | null) =>
  !!userId && !!db.prepare('SELECT 1 FROM admin_member WHERE user_id = ?').get(userId);

/**
 * The owner's own addresses (owner request 2026-11-18, admin → Visitor Logs → Hide): an IPv4 or an IPv6 /64
 * (addressOf). Hits from them are not recorded and their past rows are left out of the visitor log.
 */
export const hiddenAddresses = (db: DatabaseSync) =>
  (db.prepare('SELECT address FROM analytics_hidden ORDER BY at').all() as { address: string }[]).map(
    (r) => r.address,
  );

export const isHiddenIp = (db: DatabaseSync, ip: string | null) =>
  !!ip && !!db.prepare('SELECT 1 FROM analytics_hidden WHERE address = ?').get(addressOf(ip));

/** Hides (or shows again) one address; returns false when nothing changed. */
export function setHiddenAddress(db: DatabaseSync, address: string, hidden: boolean, now = Date.now()) {
  const r = hidden
    ? db.prepare('INSERT OR IGNORE INTO analytics_hidden (address, at) VALUES (?, ?)').run(address, now)
    : db.prepare('DELETE FROM analytics_hidden WHERE address = ?').run(address);
  return r.changes > 0;
}

/** Crawlers, previews and monitors; also requests that ask not to be tracked (GPC / Do Not Track). */
export function skipRequest(headers: Headers): boolean {
  const ua = headers.get('user-agent') ?? '';
  return (
    !ua ||
    /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor/i.test(ua) ||
    headers.get('sec-gpc') === '1' ||
    headers.get('dnt') === '1'
  );
}

export interface Requester {
  /** Client address as rate-limit.ts groups it (IPv6 /64). Only ever hashed, never stored. */
  address: string;
  /** Full client IP from the proxy (visitor log only), or null. */
  ip: string | null;
  /** ISO country of `ip`, or null when unknown. */
  country: string | null;
  userAgent: string;
  userId: string | null;
  plan: PlanId | null;
}

let purgedOn = '';

export function recordHit(db: DatabaseSync, hit: Hit, who: Requester, now = Date.now()): void {
  if (hit.kind === 'funnel') return recordFunnel(db, hit.step, hit, now);
  const day = dayOf(now);
  if (purgedOn !== day) {
    db.prepare('DELETE FROM analytics_salt WHERE day < ?').run(day);
    const cutoff = addDays(day, -RETENTION_DAYS);
    db.prepare('DELETE FROM visitor_day WHERE day < ?').run(cutoff);
    db.prepare('DELETE FROM tool_run WHERE day < ?').run(cutoff);
    db.prepare('DELETE FROM analytics_daily WHERE day < ?').run(cutoff);
    db.prepare('DELETE FROM limit_hit WHERE day < ?').run(cutoff);
    db.prepare('DELETE FROM visitor_log WHERE day < ?').run(addDays(day, -LOG_RETENTION_DAYS));
    purgedOn = day;
  }
  db.prepare('INSERT OR IGNORE INTO analytics_salt (day, salt) VALUES (?, ?)').run(
    day,
    randomBytes(16).toString('hex'),
  );
  const { salt } = db.prepare('SELECT salt FROM analytics_salt WHERE day = ?').get(day) as { salt: string };
  // Signed-in visitors are keyed by account (exact across devices and shared IPs), guests by browser.
  const visitor = createHash('sha256')
    .update(who.userId ? `${salt}|user|${who.userId}` : `${salt}|${who.address}|${who.userAgent}`)
    .digest('hex')
    .slice(0, 32);
  // Views and runs go to the visitor log first: a resent beacon (same id) is ignored there and changes nothing else.
  if (hit.kind !== 'limit') {
    const logged = db
      .prepare(
        `INSERT OR IGNORE INTO visitor_log
           (event, at, day, ip, country, device, os, browser, source, user_id, plan, page, tool, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        hit.kind === 'run' ? `run:${hit.id}` : hit.id && `view:${hit.id}`,
        now,
        day,
        who.ip,
        who.country,
        deviceOf(who.userAgent),
        osOf(who.userAgent),
        browserOf(who.userAgent),
        hit.kind === 'view' ? hit.source : null,
        who.userId,
        who.plan,
        hit.kind === 'view' ? hit.path : null,
        hit.kind === 'run' ? hit.tool : null,
        hit.kind === 'run' ? hit.outcome : 'view',
      );
    if (!logged.changes) return;
  }
  const count = (dim: string, key: string) =>
    db
      .prepare(
        `INSERT INTO analytics_daily (day, dim, key, n) VALUES (?, ?, ?, 1)
         ON CONFLICT(day, dim, key) DO UPDATE SET n = n + 1`,
      )
      .run(day, dim, key);
  if (!db.prepare('SELECT 1 FROM visitor_day WHERE day = ? AND visitor = ?').get(day, visitor))
    count('device', deviceOf(who.userAgent));
  const view = hit.kind === 'view';
  db.prepare(
    `INSERT INTO visitor_day (day, visitor, user_id, plan, views, pricing, country, sessions, last_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(day, visitor) DO UPDATE SET views = views + excluded.views, plan = excluded.plan,
       pricing = MAX(pricing, excluded.pricing), country = COALESCE(country, excluded.country),
       sessions = sessions + (excluded.sessions AND (last_at IS NULL OR excluded.last_at - last_at > ?)),
       last_at = excluded.last_at`,
  ).run(
    day,
    visitor,
    who.userId,
    who.plan,
    view ? 1 : 0,
    view && hit.path === '/pricing' ? 1 : 0,
    who.country,
    view ? 1 : 0,
    now,
    SESSION_GAP_MS,
  );
  if (hit.kind === 'view') {
    count('page', hit.path);
    count('locale', hit.locale);
    if (hit.source) count('source', hit.source);
    return;
  }
  if (hit.kind === 'limit') {
    db.prepare(
      `INSERT INTO limit_hit (day, visitor, kind, tool, user_id, plan, n) VALUES (?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT(day, visitor, kind, tool) DO UPDATE SET n = n + 1, plan = excluded.plan`,
    ).run(day, visitor, hit.limit, hit.tool, who.userId, who.plan);
    return;
  }
  const retry = db
    .prepare(
      "SELECT 1 FROM tool_run WHERE visitor = ? AND tool = ? AND outcome = 'error' AND at >= ? LIMIT 1",
    )
    .get(visitor, hit.tool, now - RETRY_WINDOW_MS)
    ? 1
    : 0;
  db.prepare(
    `INSERT OR IGNORE INTO tool_run (id, at, day, tool, outcome, retry, visitor, user_id, plan, country)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(hit.id, now, day, hit.tool, hit.outcome, retry, visitor, who.userId, who.plan, who.country);
}

// ---------------------------------------------------------------------------------------------- reporting

/** Inclusive calendar days in REPORT_TZ. */
export interface Period {
  from: string;
  to: string;
}
export type RangeKey = 'today' | '7d' | '30d' | 'custom';
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_SPAN = 366;

/** The period asked for in the page's search params; anything invalid falls back to the last 7 days. */
export function resolvePeriod(
  q: { range?: string; from?: string; to?: string },
  now = Date.now(),
): Period & { key: RangeKey } {
  const today = dayOf(now);
  if (q.range === 'today') return { key: 'today', from: today, to: today };
  if (q.range === '30d') return { key: '30d', from: addDays(today, -29), to: today };
  const valid = (d?: string): d is string => !!d && DAY_RE.test(d) && addDays(d, 0) === d;
  if (q.range === 'custom' && valid(q.from) && valid(q.to)) {
    let [from, to] = q.from <= q.to ? [q.from, q.to] : [q.to, q.from];
    if (to > today) to = today;
    if (from > to) from = to;
    if (spanDays({ from, to }) > MAX_SPAN) from = addDays(to, -(MAX_SPAN - 1));
    return { key: 'custom', from, to };
  }
  return { key: '7d', from: addDays(today, -6), to: today };
}

/** The period of the same length just before `p`. */
export const previousPeriod = (p: Period): Period => ({
  from: addDays(p.from, -spanDays(p)),
  to: addDays(p.from, -1),
});

function daysIn(p: Period): string[] {
  const out: string[] = [];
  for (let d = p.from; d <= p.to; d = addDays(d, 1)) out.push(d);
  return out;
}

const fill = (days: string[], rows: { day: string; n: number }[]) => {
  const map = new Map(rows.map((r) => [r.day, r.n]));
  return days.map((day) => ({ day, value: map.get(day) ?? 0 }));
};

export type Segment = 'guest' | PlanId;
export const SEGMENTS: readonly Segment[] = ['guest', ...PLAN_ORDER];

function visitorTotals(db: DatabaseSync, p: Period) {
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(views), 0) AS views, COALESCE(SUM(sessions), 0) AS sessions,
         COUNT(DISTINCT visitor) AS visitors,
         COUNT(DISTINCT CASE WHEN user_id IS NULL THEN visitor END) AS guests,
         COUNT(DISTINCT user_id) AS members
       FROM visitor_day WHERE day BETWEEN ? AND ?`,
    )
    .get(p.from, p.to) as {
    views: number;
    sessions: number;
    visitors: number;
    guests: number;
    members: number;
  };
  return { ...row };
}

/** Accounts created per REPORT_TZ day within `p` (createdAt is an ISO string or a timestamp). */
function registrations(db: DatabaseSync, p: Period): Map<string, number> {
  const since = new Date(Date.parse(`${p.from}T00:00:00Z`) - 2 * DAY_MS).toISOString();
  const counts = new Map<string, number>();
  for (const { createdAt } of db.prepare('SELECT createdAt FROM user WHERE createdAt >= ?').all(since) as {
    createdAt: string | number;
  }[]) {
    const ms = typeof createdAt === 'number' ? createdAt : Date.parse(createdAt);
    if (!Number.isFinite(ms)) continue;
    const day = dayOf(ms);
    if (day >= p.from && day <= p.to) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}
const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);

export function visitorReport(db: DatabaseSync, p: Period) {
  const prev = previousPeriod(p);
  const daily = db
    .prepare('SELECT day, COUNT(*) AS n FROM visitor_day WHERE day BETWEEN ? AND ? GROUP BY day')
    .all(p.from, p.to) as { day: string; n: number }[];
  const activeByPlan = Object.fromEntries(PLAN_ORDER.map((id) => [id, 0])) as Record<PlanId, number>;
  for (const row of db
    .prepare(
      `SELECT plan, COUNT(DISTINCT user_id) AS n FROM visitor_day
       WHERE day BETWEEN ? AND ? AND user_id IS NOT NULL GROUP BY plan`,
    )
    .all(p.from, p.to) as { plan: unknown; n: number }[])
    activeByPlan[parsePlanId(row.plan)] += row.n;
  const accountsByPlan = Object.fromEntries(PLAN_ORDER.map((id) => [id, 0])) as Record<PlanId, number>;
  for (const row of db.prepare('SELECT plan, COUNT(*) AS n FROM user GROUP BY plan').all() as {
    plan: unknown;
    n: number;
  }[])
    accountsByPlan[parsePlanId(row.plan)] += row.n;
  return {
    now: visitorTotals(db, p),
    prev: visitorTotals(db, prev),
    newAccounts: sum(registrations(db, p)),
    newAccountsPrev: sum(registrations(db, prev)),
    accounts: Object.values(accountsByPlan).reduce((a, b) => a + b, 0),
    accountsByPlan,
    activeByPlan,
    dailyVisitors: fill(daysIn(p), daily),
  };
}

interface ToolRow {
  tool: string;
  ok: number;
  failed: number;
  retries: number;
  /** Distinct visitor ids with a successful run (a guest counts once per day). */
  visitors: number;
  /** Distinct accounts with a successful run. */
  members: number;
  bySegment: Record<Segment, number>;
  /** Successful runs in the previous period of the same length. */
  prevOk: number;
}

export function toolReport(db: DatabaseSync, p: Period) {
  const prev = previousPeriod(p);
  const rows = db
    .prepare(
      `SELECT tool, SUM(outcome = 'ok') AS ok, SUM(outcome = 'error') AS failed, SUM(retry) AS retries,
         COUNT(DISTINCT CASE WHEN outcome = 'ok' THEN visitor END) AS visitors,
         COUNT(DISTINCT CASE WHEN outcome = 'ok' THEN user_id END) AS members,
         SUM(outcome = 'ok' AND user_id IS NULL) AS guest,
         SUM(outcome = 'ok' AND user_id IS NOT NULL AND plan = 'pro') AS pro,
         SUM(outcome = 'ok' AND user_id IS NOT NULL AND plan = 'enterprise') AS enterprise,
         SUM(outcome = 'ok' AND user_id IS NOT NULL AND COALESCE(plan, 'free') NOT IN ('pro', 'enterprise')) AS free
       FROM tool_run WHERE day BETWEEN ? AND ? GROUP BY tool`,
    )
    .all(p.from, p.to) as (Omit<ToolRow, 'bySegment' | 'prevOk'> & Record<Segment, number>)[];
  const prevOk = new Map(
    (
      db
        .prepare(
          "SELECT tool, SUM(outcome = 'ok') AS n FROM tool_run WHERE day BETWEEN ? AND ? GROUP BY tool",
        )
        .all(prev.from, prev.to) as { tool: string; n: number }[]
    ).map((r) => [r.tool, r.n]),
  );
  const tools: ToolRow[] = rows
    .map((r) => ({
      tool: r.tool,
      ok: r.ok,
      failed: r.failed,
      retries: r.retries,
      visitors: r.visitors,
      members: r.members,
      bySegment: { guest: r.guest, free: r.free, pro: r.pro, enterprise: r.enterprise },
      prevOk: prevOk.get(r.tool) ?? 0,
    }))
    .sort((a, b) => b.ok - a.ok || a.failed - b.failed || a.tool.localeCompare(b.tool));
  const daily = db
    .prepare(
      `SELECT day, SUM(outcome = 'ok') AS ok, SUM(outcome = 'error') AS failed
       FROM tool_run WHERE day BETWEEN ? AND ? GROUP BY day`,
    )
    .all(p.from, p.to) as { day: string; ok: number; failed: number }[];
  const days = daysIn(p);
  const total = (k: 'ok' | 'failed' | 'retries') => tools.reduce((s, t) => s + t[k], 0);
  const seg = Object.fromEntries(
    SEGMENTS.map((s) => [s, tools.reduce((n, t) => n + t.bySegment[s], 0)]),
  ) as Record<Segment, number>;
  return {
    tools,
    ok: total('ok'),
    failed: total('failed'),
    retries: total('retries'),
    prevOk: [...prevOk.values()].reduce((a, b) => a + b, 0),
    bySegment: seg,
    daily: {
      ok: fill(
        days,
        daily.map((d) => ({ day: d.day, n: d.ok })),
      ),
      failed: fill(
        days,
        daily.map((d) => ({ day: d.day, n: d.failed })),
      ),
    },
  };
}

/** The tool with the most successful runs in `p` (ties: alphabetical), or null when nothing ran. */
export function topTool(db: DatabaseSync, p: Period): { tool: string; ok: number } | null {
  const row = db
    .prepare(
      `SELECT tool, SUM(outcome = 'ok') AS ok FROM tool_run WHERE day BETWEEN ? AND ?
       GROUP BY tool HAVING ok > 0 ORDER BY ok DESC, tool LIMIT 1`,
    )
    .get(p.from, p.to) as { tool: string; ok: number } | undefined;
  return row ?? null;
}

/** Unique visitors and successful runs per week (Monday start), the last `weeks` weeks up to `today`. */
export function weeklyTrend(db: DatabaseSync, today: string, weeks = 8) {
  const monday = (day: string) => addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7));
  const starts = Array.from({ length: weeks }, (_, i) => addDays(monday(today), -7 * (weeks - 1 - i)));
  const week = `date(day, '-' || ((CAST(strftime('%w', day) AS INTEGER) + 6) % 7) || ' days')`;
  const visitors = db
    .prepare(
      `SELECT ${week} AS day, COUNT(DISTINCT visitor) AS n FROM visitor_day WHERE day BETWEEN ? AND ? GROUP BY 1`,
    )
    .all(starts[0], today) as { day: string; n: number }[];
  const runs = db
    .prepare(
      `SELECT ${week} AS day, SUM(outcome = 'ok') AS n FROM tool_run WHERE day BETWEEN ? AND ? GROUP BY 1`,
    )
    .all(starts[0], today) as { day: string; n: number }[];
  return { visitors: fill(starts, visitors), runs: fill(starts, runs) };
}

/**
 * Visitors, page views and tool runs per country (null = unknown; rows from before countries were recorded are
 * unknown too), with each country's most used tool. Most visitors first, Unknown last among equals.
 */
export function countryReport(db: DatabaseSync, p: Period) {
  const out = new Map<
    string | null,
    {
      country: string | null;
      visitors: number;
      views: number;
      ok: number;
      failed: number;
      top: string | null;
    }
  >();
  const row = (country: string | null) => {
    let r = out.get(country);
    if (!r) out.set(country, (r = { country, visitors: 0, views: 0, ok: 0, failed: 0, top: null }));
    return r;
  };
  for (const r of db
    .prepare(
      `SELECT country, COUNT(DISTINCT visitor) AS visitors, SUM(views) AS views FROM visitor_day
       WHERE day BETWEEN ? AND ? GROUP BY country`,
    )
    .all(p.from, p.to) as { country: string | null; visitors: number; views: number }[])
    Object.assign(row(r.country), { visitors: r.visitors, views: r.views });
  const best = new Map<string | null, number>();
  for (const r of db
    .prepare(
      `SELECT country, tool, SUM(outcome = 'ok') AS ok, SUM(outcome = 'error') AS failed FROM tool_run
       WHERE day BETWEEN ? AND ? GROUP BY country, tool ORDER BY ok DESC, tool`,
    )
    .all(p.from, p.to) as { country: string | null; tool: string; ok: number; failed: number }[]) {
    const c = row(r.country);
    c.ok += r.ok;
    c.failed += r.failed;
    if (r.ok > (best.get(r.country) ?? 0)) {
      best.set(r.country, r.ok);
      c.top = r.tool;
    }
  }
  return [...out.values()].sort(
    (a, b) =>
      b.visitors - a.visitors ||
      b.ok + b.failed - (a.ok + a.failed) ||
      Number(a.country === null) - Number(b.country === null),
  );
}

export const LOG_SORTS = ['at', 'ip', 'country', 'plan', 'page', 'status'] as const;
export type LogSort = (typeof LOG_SORTS)[number];
export interface LogFilter {
  from: string;
  to: string;
  /** IP address or its beginning (e.g. `203.0.113.`). */
  ip?: string;
  /** ISO code, or `unknown`. */
  country?: string;
  type?: 'guest' | 'registered';
  plan?: PlanId;
  tool?: string;
  status?: 'view' | 'ok' | 'error';
  sort: LogSort;
  desc: boolean;
  page: number;
  pageSize: number;
}

/** One page of the visitor log, newest first by default. Admin-only (`visitors.read`). */
export function visitorLog(db: DatabaseSync, f: LogFilter) {
  const where = ['l.day BETWEEN ? AND ?'];
  const args: (string | number)[] = [f.from, f.to];
  if (f.ip) {
    where.push("l.ip LIKE ? ESCAPE '\\'");
    args.push(`${f.ip.replace(/[\\%_]/g, '\\$&')}%`);
  }
  if (f.country === 'unknown') where.push('l.country IS NULL');
  else if (f.country) {
    where.push('l.country = ?');
    args.push(f.country);
  }
  if (f.type === 'guest') where.push('l.user_id IS NULL');
  if (f.type === 'registered') where.push('l.user_id IS NOT NULL');
  if (f.plan === 'free')
    where.push("l.user_id IS NOT NULL AND COALESCE(l.plan, 'free') NOT IN ('pro', 'enterprise')");
  else if (f.plan) {
    where.push('l.user_id IS NOT NULL AND l.plan = ?');
    args.push(f.plan);
  }
  if (f.tool) {
    where.push('l.tool = ?');
    args.push(f.tool);
  }
  if (f.status) {
    where.push('l.status = ?');
    args.push(f.status);
  }
  const hidden = new Set(hiddenAddresses(db));
  if (hidden.size) {
    // Few distinct IPs (30-day log), so match them here: one address covers every IP of an IPv6 /64.
    const ips = (
      db.prepare('SELECT DISTINCT ip FROM visitor_log WHERE ip IS NOT NULL').all() as { ip: string }[]
    )
      .map((r) => r.ip)
      .filter((ip) => hidden.has(addressOf(ip)));
    if (ips.length) {
      where.push(`(l.ip IS NULL OR l.ip NOT IN (${ips.map(() => '?').join(', ')}))`);
      args.push(...ips);
    }
  }
  const sql = where.join(' AND ');
  const order = {
    at: 'l.at',
    ip: 'l.ip',
    country: 'l.country',
    plan: 'l.plan',
    page: 'COALESCE(l.tool, l.page)',
    status: 'l.status',
  }[f.sort];
  const dir = f.desc ? 'DESC' : 'ASC';
  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM visitor_log l WHERE ${sql}`).get(...args) as { n: number }
  ).n;
  const rows = db
    .prepare(
      `SELECT l.id, l.at, l.ip, l.country, l.device, l.os, l.browser, l.source, l.user_id AS userId, u.email, l.plan, l.page, l.tool, l.status
       FROM visitor_log l LEFT JOIN user u ON u.id = l.user_id
       WHERE ${sql} ORDER BY ${order} ${dir}, l.id ${dir} LIMIT ? OFFSET ?`,
    )
    .all(...args, f.pageSize, (f.page - 1) * f.pageSize) as {
    id: number;
    at: number;
    ip: string | null;
    country: string | null;
    /** desktop / mobile / tablet, null on rows logged before 2026-11-11. */
    device: string | null;
    os: string | null;
    /** "Chrome 141"; null on rows logged before 2026-11-11 10:00 UTC. */
    browser: string | null;
    /** Referring host or 'direct' on the first page of a visit; null on other pages and runs. */
    source: string | null;
    userId: string | null;
    email: string | null;
    plan: string | null;
    page: string | null;
    tool: string | null;
    status: 'view' | 'ok' | 'error';
  }[];
  return { rows, total };
}

/** Countries present in the visitor log (for the filter). */
export const logCountries = (db: DatabaseSync) =>
  (
    db
      .prepare('SELECT DISTINCT country FROM visitor_log WHERE country IS NOT NULL ORDER BY country')
      .all() as {
      country: string;
    }[]
  ).map((r) => r.country);

/** First day with any analytics row, or null before the first beacon. */
export function collectingSince(db: DatabaseSync): string | null {
  return (db.prepare('SELECT MIN(day) AS d FROM visitor_day').get() as { d: string | null }).d;
}

/** Daily counters summed over `p`, biggest first. */
function topCounts(db: DatabaseSync, p: Period, dim: string, limit: number) {
  return db
    .prepare(
      `SELECT key, SUM(n) AS n FROM analytics_daily WHERE day BETWEEN ? AND ? AND dim = ?
       GROUP BY key ORDER BY n DESC, key LIMIT ?`,
    )
    .all(p.from, p.to, dim, limit) as { key: string; n: number }[];
}

/** Top pages (views), traffic sources (visits that started there), languages (views), devices (visitors). */
export function audienceReport(db: DatabaseSync, p: Period) {
  return {
    pages: topCounts(db, p, 'page', 20),
    sources: topCounts(db, p, 'source', 15),
    locales: topCounts(db, p, 'locale', 10),
    devices: topCounts(db, p, 'device', 5),
  };
}

/** Plan refusals per limit and tool, and how many of those visitors opened Pricing the same day. */
export function limitReport(db: DatabaseSync, p: Period) {
  const rows = db
    .prepare(
      `SELECT l.kind AS kind, l.tool AS tool, SUM(l.n) AS hits, COUNT(*) AS visitors,
         SUM(l.user_id IS NULL) AS guests, SUM(COALESCE(v.pricing, 0)) AS pricing
       FROM limit_hit l LEFT JOIN visitor_day v ON v.day = l.day AND v.visitor = l.visitor
       WHERE l.day BETWEEN ? AND ? GROUP BY l.kind, l.tool ORDER BY visitors DESC, hits DESC`,
    )
    .all(p.from, p.to) as {
    kind: LimitKind;
    tool: string;
    hits: number;
    visitors: number;
    guests: number;
    pricing: number;
  }[];
  const total = db
    .prepare(
      `SELECT COUNT(*) AS visitors, SUM(COALESCE(v.pricing, 0)) AS pricing FROM
         (SELECT DISTINCT day, visitor FROM limit_hit WHERE day BETWEEN ? AND ?) l
       LEFT JOIN visitor_day v ON v.day = l.day AND v.visitor = l.visitor`,
    )
    .get(p.from, p.to) as { visitors: number; pricing: number | null };
  const pricingVisitors = (
    db
      .prepare('SELECT COUNT(*) AS n FROM visitor_day WHERE day BETWEEN ? AND ? AND pricing = 1')
      .get(p.from, p.to) as { n: number }
  ).n;
  return { rows, visitors: total.visitors, toPricing: total.pricing ?? 0, pricingVisitors };
}
