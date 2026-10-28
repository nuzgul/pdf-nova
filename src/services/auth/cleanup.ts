import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/** Sign-ups that never confirmed their address are deleted this long after they were made. */
const UNVERIFIED_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Tables of the site's own features that point at a user. An account named in any of them is never cleaned up,
 * whatever it looks like (admin team, billing, support, usage and visit statistics, the audit log).
 */
const USER_REFERENCES = [
  ['admin_member', 'user_id'],
  ['admin_audit', 'actor_id'],
  ['admin_audit', 'target_id'],
  ['usage_event', 'user_id'],
  ['billing_customer', 'user_id'],
  ['billing_subscription', 'user_id'],
  ['billing_payment', 'user_id'],
  ['entitlement_grant', 'user_id'],
  ['support_ticket', 'user_id'],
  ['support_ticket', 'assignee_id'],
  ['support_message', 'author_id'],
  ['visitor_day', 'user_id'],
  ['visitor_log', 'user_id'],
  ['tool_run', 'user_id'],
  ['limit_hit', 'user_id'],
] as const;

/**
 * Deletes junk sign-ups: an unconfirmed email, made more than 7 days ago, never signed in now (no session), no
 * provider connected, and not referenced by any table of the site. Only for sites with mail (without mail nobody
 * can ever confirm, so "unconfirmed" says nothing). Returns how many accounts were deleted.
 */
export function purgeUnverifiedAccounts(db: DatabaseSync, now = Date.now()): number {
  const unreferenced = USER_REFERENCES.map(
    ([table, column]) => `AND NOT EXISTS (SELECT 1 FROM ${table} r WHERE r.${column} = u.id)`,
  ).join(' ');
  const ids = db
    .prepare(
      `SELECT u.id FROM user u
       WHERE u.emailVerified = 0 AND u.createdAt < ?
         AND NOT EXISTS (SELECT 1 FROM session s WHERE s.userId = u.id)
         AND NOT EXISTS (SELECT 1 FROM account a WHERE a.userId = u.id AND a.providerId <> 'credential')
         ${unreferenced}`,
    )
    .all(new Date(now - UNVERIFIED_MAX_AGE_MS).toISOString()) as { id: string }[];
  const deleteAccounts = db.prepare('DELETE FROM account WHERE userId = ?');
  const deleteTwoFactor = db.prepare('DELETE FROM twoFactor WHERE userId = ?');
  const deleteUser = db.prepare('DELETE FROM user WHERE id = ?');
  for (const { id } of ids) {
    deleteAccounts.run(id);
    deleteTwoFactor.run(id);
    deleteUser.run(id);
  }
  return ids.length;
}

let lastRunDay = '';

/**
 * Runs `purgeUnverifiedAccounts` at most once per UTC day, after the current request (never inside it).
 * Called at start-up and from every sign-up. Errors are logged by type only and never reach a request.
 */
export function purgeUnverifiedAccountsDaily(db: DatabaseSync, now = Date.now()): void {
  const day = new Date(now).toISOString().slice(0, 10);
  if (day === lastRunDay) return;
  lastRunDay = day;
  setImmediate(() => {
    try {
      purgeUnverifiedAccounts(db, now);
    } catch (error) {
      console.error(`[auth] cleanup failed: ${error instanceof Error ? error.name : typeof error}`);
    }
  });
}
