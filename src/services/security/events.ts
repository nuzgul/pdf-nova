import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Security event counters for the admin Security page (docs/SECURITY.md).
 *
 * Privacy by design: one row per UTC day and event type with a count, nothing else. No IP address, e-mail,
 * account id, token, file name or request content is ever stored. Rows older than RETENTION_DAYS are deleted.
 * Without accounts (no database) nothing is recorded. Recording never throws and never slows a request.
 */
export const SECURITY_EVENT_TYPES = [
  /** Wrong password or unknown e-mail on sign-in. */
  'signin_failed',
  /** Sign-in refused because the e-mail or address hit the failure limit. */
  'signin_locked',
  /** Wrong 2FA or backup code. */
  'twofactor_failed',
  /** A request was refused by a rate limit (any bucket). */
  'rate_limited',
  /** Bot check missing or rejected. */
  'captcha_failed',
  /** Cloudflare could not be reached; the request was let through. */
  'captcha_unavailable',
  /** Hidden form field filled or form sent faster than a person can. */
  'spam_blocked',
  /** Request without an allowed Origin on a state-changing route. */
  'origin_rejected',
  /** /admin page or API opened without the needed role, 2FA or session. */
  'admin_denied',
  /** Upload refused: too large, wrong type or content. */
  'upload_rejected',
  /** Server-side conversion, processing or AI call failed. */
  'processing_error',
  /** Server busy: request refused because too many jobs were already running. */
  'capacity_full',
  /** Password changed, reset, 2FA turned on/off, sessions revoked. */
  'account_security_change',
  /** Sign-up or ticket refused because the address is blocked. */
  'blocked_email',
] as const;
export type SecurityEventType = (typeof SECURITY_EVENT_TYPES)[number];

const RETENTION_DAYS = 90;
let purgedDay = '';

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Counts one event of this type for today (UTC). Fire-and-forget. */
export function recordSecurityEvent(type: SecurityEventType, now = Date.now()): void {
  // Loaded lazily: routes that only count a rate-limit hit should not pull in the account module up front.
  void import('@/services/auth/instance')
    .then(({ getAppDatabase }) => getAppDatabase())
    .then((db) => {
      if (db) writeSecurityEvent(db, type, now);
    })
    .catch(() => {
      // Monitoring must never break a request.
    });
}

export function writeSecurityEvent(db: DatabaseSync, type: SecurityEventType, now = Date.now()): void {
  const day = utcDay(now);
  db.prepare(
    `INSERT INTO security_event (day, type, count, last_at) VALUES (?, ?, 1, ?)
     ON CONFLICT(day, type) DO UPDATE SET count = count + 1, last_at = excluded.last_at`,
  ).run(day, type, now);
  if (purgedDay !== day) {
    purgedDay = day;
    db.prepare('DELETE FROM security_event WHERE day < ?').run(utcDay(now - RETENTION_DAYS * 86_400_000));
  }
}

export interface SecurityEventRow {
  day: string;
  type: SecurityEventType;
  count: number;
  lastAt: number;
}

/** Counters of the last `days` days (today included), oldest first. */
export function readSecurityEvents(db: DatabaseSync, days: number, now = Date.now()): SecurityEventRow[] {
  const since = utcDay(now - (Math.max(1, Math.min(days, RETENTION_DAYS)) - 1) * 86_400_000);
  const rows = db
    .prepare('SELECT day, type, count, last_at FROM security_event WHERE day >= ? ORDER BY day, type')
    .all(since) as { day: string; type: string; count: number; last_at: number }[];
  return rows
    .filter((r): r is typeof r & { type: SecurityEventType } =>
      (SECURITY_EVENT_TYPES as readonly string[]).includes(r.type),
    )
    .map((r) => ({ day: r.day, type: r.type, count: r.count, lastAt: r.last_at }));
}
