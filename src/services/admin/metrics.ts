import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { parsePlanId, PLAN_ORDER, type PlanId } from '@/lib/entitlements/plans';
import type { SiteSettings } from './settings';

/**
 * Admin numbers, all computed from the database: Better Auth's user/session tables (complete history) and
 * usage_event (collected from 2026-10-16 on — no older history exists, and none is invented).
 */
export const RANGES = { '7d': 7, '30d': 30, '90d': 90 } as const;
export type RangeKey = keyof typeof RANGES;
export const parseRange = (value: unknown): RangeKey => (value === '7d' || value === '90d' ? value : '30d');

const DAY = 86_400_000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The last `days` UTC days up to today, oldest first, with the counts found (missing days = 0). */
export function fillDays(
  days: number,
  counts: Map<string, number>,
  now = Date.now(),
): { day: string; value: number }[] {
  const out: { day: string; value: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = isoDay(now - i * DAY);
    out.push({ day, value: counts.get(day) ?? 0 });
  }
  return out;
}

/** Start of the range in ms: midnight UTC `days - 1` days ago (so the range is `days` whole calendar days). */
export function rangeStart(days: number, now = Date.now()): number {
  return Date.parse(`${isoDay(now - (days - 1) * DAY)}T00:00:00.000Z`);
}

export function userMetrics(db: DatabaseSync, days: number) {
  const from = rangeStart(days);
  const prevFrom = from - days * DAY;
  const iso = (ms: number) => new Date(ms).toISOString();
  const one = (sql: string, ...args: string[]) => (db.prepare(sql).get(...args) as { n: number }).n;
  const byPlan = Object.fromEntries(PLAN_ORDER.map((p) => [p, 0])) as Record<PlanId, number>;
  for (const row of db.prepare('SELECT plan, COUNT(*) AS n FROM user GROUP BY plan').all() as {
    plan: unknown;
    n: number;
  }[])
    byPlan[parsePlanId(row.plan)] += row.n;
  const daily = db
    .prepare(
      'SELECT substr(createdAt, 1, 10) AS day, COUNT(*) AS n FROM user WHERE createdAt >= ? GROUP BY day',
    )
    .all(iso(from)) as { day: string; n: number }[];
  return {
    total: one('SELECT COUNT(*) AS n FROM user'),
    verified: one('SELECT COUNT(*) AS n FROM user WHERE emailVerified = 1'),
    twoFactor: one('SELECT COUNT(*) AS n FROM user WHERE twoFactorEnabled = 1'),
    suspended: one('SELECT COUNT(*) AS n FROM user WHERE suspended = 1'),
    newInRange: one('SELECT COUNT(*) AS n FROM user WHERE createdAt >= ?', iso(from)),
    newPrevRange: one(
      'SELECT COUNT(*) AS n FROM user WHERE createdAt >= ? AND createdAt < ?',
      iso(prevFrom),
      iso(from),
    ),
    // Sessions are refreshed at most once a day (updateAge), so this means "signed in during the range".
    activeInRange: one('SELECT COUNT(DISTINCT userId) AS n FROM session WHERE updatedAt >= ?', iso(from)),
    byPlan,
    registrations: fillDays(days, new Map(daily.map((r) => [r.day, r.n]))),
  };
}

export type UsageKindFilter = 'ai' | 'convert' | 'process';

export function usageMetrics(db: DatabaseSync, days: number, kinds: UsageKindFilter[]) {
  const from = rangeStart(days);
  const where = `at >= ? AND kind IN (${kinds.map(() => '?').join(',')})`;
  const args = [from, ...kinds];
  const total = db
    .prepare(
      `SELECT COUNT(*) AS n, SUM(outcome = 'error') AS errors, AVG(duration_ms) AS avgMs,
       SUM(input_tokens) AS inTok, SUM(output_tokens) AS outTok FROM usage_event WHERE ${where}`,
    )
    .get(...args) as Record<string, number | null>;
  const daily = db
    .prepare(
      `SELECT strftime('%Y-%m-%d', at / 1000, 'unixepoch') AS day, COUNT(*) AS n, SUM(outcome = 'error') AS e
       FROM usage_event WHERE ${where} GROUP BY day`,
    )
    .all(...args) as { day: string; n: number; e: number }[];
  const since = (db.prepare('SELECT MIN(at) AS at FROM usage_event').get() as { at: number | null }).at;
  return {
    since,
    requests: total.n ?? 0,
    errors: total.errors ?? 0,
    avgMs: total.avgMs === null || total.avgMs === undefined ? null : Math.round(total.avgMs),
    inputTokens: total.inTok ?? 0,
    outputTokens: total.outTok ?? 0,
    daily: fillDays(days, new Map(daily.map((d) => [d.day, d.n]))),
    dailyErrors: fillDays(days, new Map(daily.map((d) => [d.day, d.e]))),
    byTool: db
      .prepare(
        `SELECT tool, COUNT(*) AS n, SUM(outcome = 'error') AS errors, AVG(duration_ms) AS avgMs
         FROM usage_event WHERE ${where} GROUP BY tool ORDER BY n DESC LIMIT 25`,
      )
      .all(...args) as { tool: string; n: number; errors: number; avgMs: number }[],
    byModel: db
      .prepare(
        `SELECT COALESCE(provider, '') AS provider, COALESCE(model, '') AS model, COUNT(*) AS n,
         SUM(outcome = 'error') AS errors, SUM(input_tokens) AS inTok, SUM(output_tokens) AS outTok
         FROM usage_event WHERE ${where} GROUP BY provider, model ORDER BY n DESC`,
      )
      .all(...args) as {
      provider: string;
      model: string;
      n: number;
      errors: number;
      inTok: number;
      outTok: number;
    }[],
    errorCodes: db
      .prepare(
        `SELECT COALESCE(error_code, 'UNKNOWN') AS code, COUNT(*) AS n FROM usage_event
         WHERE ${where} AND outcome = 'error' GROUP BY code ORDER BY n DESC`,
      )
      .all(...args) as { code: string; n: number }[],
  };
}

/** Estimated cost in USD from the admin's own price table; null when no price is set for the model. */
export function estimateCost(
  prices: SiteSettings['aiPrices'],
  model: string,
  inputTokens: number,
  outputTokens: number,
): number | null {
  const price = prices[model];
  if (!price) return null;
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

export function topAiUsers(db: DatabaseSync, days: number) {
  return db
    .prepare(
      `SELECT e.user_id AS userId, u.email AS email, COUNT(*) AS n, SUM(e.input_tokens + e.output_tokens) AS tokens
       FROM usage_event e LEFT JOIN user u ON u.id = e.user_id
       WHERE e.kind = 'ai' AND e.at >= ? AND e.user_id IS NOT NULL
       GROUP BY e.user_id ORDER BY n DESC LIMIT 10`,
    )
    .all(rangeStart(days)) as { userId: string; email: string | null; n: number; tokens: number }[];
}

export interface JobRow {
  id: number;
  at: number;
  kind: string;
  tool: string;
  provider: string | null;
  model: string | null;
  outcome: string;
  errorCode: string | null;
  durationMs: number;
}

export function listJobs(
  db: DatabaseSync,
  { page, pageSize, outcome, kind }: { page: number; pageSize: number; outcome?: string; kind?: string },
): { rows: JobRow[]; total: number } {
  const where: string[] = [];
  const args: string[] = [];
  if (outcome === 'ok' || outcome === 'error') {
    where.push('outcome = ?');
    args.push(outcome);
  }
  if (kind === 'ai' || kind === 'convert' || kind === 'process') {
    where.push('kind = ?');
    args.push(kind);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM usage_event ${clause}`).get(...args) as { n: number })
    .n;
  const rows = db
    .prepare(
      `SELECT id, at, kind, tool, provider, model, outcome, error_code AS errorCode, duration_ms AS durationMs
       FROM usage_event ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, pageSize, (page - 1) * pageSize) as unknown as JobRow[];
  return { rows, total };
}

/** Server requests by the requester's plan ('visitor' when the plan was not recorded). */
export function usageByPlan(db: DatabaseSync, days: number) {
  return db
    .prepare(
      `SELECT COALESCE(plan, 'visitor') AS plan, COUNT(*) AS n FROM usage_event
       WHERE at >= ? GROUP BY plan ORDER BY n DESC`,
    )
    .all(rangeStart(days)) as { plan: string; n: number }[];
}
