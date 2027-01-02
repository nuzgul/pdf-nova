import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Daily free-plan allowances (Edit PDF downloads, plans.ts `dailyEditExports`). Counted per UTC day for:
 * - signed-in visitors: their account;
 * - guests: the same daily code the website statistics use (sha256 of the day's random salt, the IP address
 *   (/64 for IPv6) and the browser version; the salt is deleted when the day ends, see analytics.ts).
 * No IP address, file or document data is stored. Rows older than yesterday are deleted.
 */
function ensureFreeQuotaSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS free_quota (
      day TEXT NOT NULL, subject TEXT NOT NULL, tool TEXT NOT NULL, used INTEGER NOT NULL,
      PRIMARY KEY (day, subject, tool)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS analytics_salt (day TEXT PRIMARY KEY, salt TEXT NOT NULL) WITHOUT ROWID;
  `);
}

const dayOf = (now: number) => new Date(now).toISOString().slice(0, 10);

/** The counting key for this visitor today (never the address itself). */
export function quotaSubject(
  db: DatabaseSync,
  who: { userId: string | null; address: string; userAgent: string },
  now = Date.now(),
): string {
  ensureFreeQuotaSchema(db);
  const day = dayOf(now);
  db.prepare('INSERT OR IGNORE INTO analytics_salt (day, salt) VALUES (?, ?)').run(
    day,
    randomBytes(16).toString('hex'),
  );
  const { salt } = db.prepare('SELECT salt FROM analytics_salt WHERE day = ?').get(day) as { salt: string };
  return createHash('sha256')
    .update(who.userId ? `${salt}|quota|user|${who.userId}` : `${salt}|quota|${who.address}|${who.userAgent}`)
    .digest('hex')
    .slice(0, 32);
}

export interface QuotaState {
  used: number;
  /** null = no limit. */
  limit: number | null;
}

/** How much of today's allowance `subject` used. */
export function quotaState(
  db: DatabaseSync,
  subject: string,
  tool: string,
  limit: number | null,
  now = Date.now(),
): QuotaState {
  ensureFreeQuotaSchema(db);
  const row = db
    .prepare('SELECT used FROM free_quota WHERE day = ? AND subject = ? AND tool = ?')
    .get(dayOf(now), subject, tool) as { used: number } | undefined;
  return { used: row?.used ?? 0, limit };
}

/**
 * Takes one use of today's allowance. Returns the state after the claim and whether it was allowed; a refused
 * claim changes nothing. `limit` null = unlimited (nothing is counted).
 */
export function claimQuota(
  db: DatabaseSync,
  subject: string,
  tool: string,
  limit: number | null,
  now = Date.now(),
): QuotaState & { allowed: boolean } {
  if (limit === null) return { allowed: true, used: 0, limit };
  ensureFreeQuotaSchema(db);
  const day = dayOf(now);
  db.prepare('DELETE FROM free_quota WHERE day < ?').run(dayOf(now - 86_400_000));
  const { used } = quotaState(db, subject, tool, limit, now);
  if (used >= limit) return { allowed: false, used, limit };
  db.prepare(
    `INSERT INTO free_quota (day, subject, tool, used) VALUES (?, ?, ?, 1)
     ON CONFLICT(day, subject, tool) DO UPDATE SET used = used + 1`,
  ).run(day, subject, tool);
  return { allowed: true, used: used + 1, limit };
}
