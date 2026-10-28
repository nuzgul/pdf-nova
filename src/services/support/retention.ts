import 'server-only';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

/**
 * How long support data is kept (owner decision 2026-10-19, privacy policy "How long we keep data"):
 * attachment files 90 days after the ticket was closed, the whole ticket 2 years after it was closed, and
 * everything of an account at once when the account is deleted. A reopened ticket starts again (closed_at = null).
 */
const DAY_MS = 24 * 60 * 60 * 1000;
const ATTACHMENT_DAYS_AFTER_CLOSE = 90;
const TICKET_DAYS_AFTER_CLOSE = 730;

/** Tables that record activity by account; the rows stay (counts), the link to the account goes. */
const USAGE_TABLES = ['usage_event', 'visitor_day', 'visitor_log', 'tool_run', 'limit_hit'] as const;

const STORED_NAME = /^[0-9a-f]{32}$/;

function removeFiles(dir: string, rows: { stored_name: string }[]): void {
  for (const { stored_name } of rows)
    if (STORED_NAME.test(stored_name)) rmSync(join(dir, stored_name), { force: true });
}

/** Deletes tickets (with their messages and attachment rows, by cascade) and their files. */
function deleteTickets(db: DatabaseSync, dir: string, where: string, ...args: (string | number)[]): number {
  const files = db
    .prepare(
      `SELECT a.stored_name FROM support_attachment a
       JOIN support_message m ON m.id = a.message_id JOIN support_ticket t ON t.id = m.ticket_id WHERE ${where}`,
    )
    .all(...args) as { stored_name: string }[];
  const deleted = Number(db.prepare(`DELETE FROM support_ticket AS t WHERE ${where}`).run(...args).changes);
  removeFiles(dir, files);
  return deleted;
}

/**
 * Everything the site keeps about an account it is deleting (called by the Better Auth user-delete hook, so
 * self-service and admin deletion both erase): its support tickets and files are deleted, its staff messages
 * lose their author, and usage/visit statistics lose the account id. Billing records stay (legal obligation).
 * Guest tickets (no account) sent from the account's email address go too, but only when that address is
 * verified: an unverified sign-up with someone else's address must not be able to wipe their tickets.
 */
export function eraseUserData(db: DatabaseSync, dir: string, userId: string): void {
  deleteTickets(db, dir, 't.user_id = ?', userId);
  const owner = db.prepare('SELECT email, emailVerified FROM user WHERE id = ?').get(userId) as
    { email: string; emailVerified: number } | undefined;
  if (owner?.emailVerified)
    deleteTickets(db, dir, 't.user_id IS NULL AND lower(t.email) = lower(?)', owner.email);
  db.prepare('UPDATE support_message SET author_id = NULL WHERE author_id = ?').run(userId);
  for (const table of USAGE_TABLES)
    db.prepare(`UPDATE ${table} SET user_id = NULL WHERE user_id = ?`).run(userId);
}

/** Applies the retention periods above. Returns what was removed. */
export function purgeExpiredSupportData(
  db: DatabaseSync,
  dir: string,
  now = Date.now(),
): { tickets: number; attachments: number } {
  const tickets = deleteTickets(
    db,
    dir,
    "t.status = 'closed' AND t.closed_at < ?",
    now - TICKET_DAYS_AFTER_CLOSE * DAY_MS,
  );
  const old = `message_id IN (SELECT m.id FROM support_message m JOIN support_ticket t ON t.id = m.ticket_id
    WHERE t.status = 'closed' AND t.closed_at < ?)`;
  const cutoff = now - ATTACHMENT_DAYS_AFTER_CLOSE * DAY_MS;
  const files = db.prepare(`SELECT stored_name FROM support_attachment WHERE ${old}`).all(cutoff) as {
    stored_name: string;
  }[];
  db.prepare(`DELETE FROM support_attachment WHERE ${old}`).run(cutoff);
  removeFiles(dir, files);
  return { tickets, attachments: files.length };
}

/** Runs `purgeExpiredSupportData` now and then every 24 h, outside any request. Errors are logged by type only. */
export function scheduleSupportRetention(db: DatabaseSync, dir: string): void {
  const run = () => {
    try {
      purgeExpiredSupportData(db, dir);
    } catch (error) {
      console.error(`[support] retention failed: ${error instanceof Error ? error.name : typeof error}`);
    }
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, DAY_MS).unref();
}
