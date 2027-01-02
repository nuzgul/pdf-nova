import type { DatabaseSync } from 'node:sqlite';

/**
 * Blocked email addresses (Admin → Users). A blocked address cannot sign up (email or social) and no account can
 * change its email to it (auth.ts hooks); blocking also suspends the account that uses it. Unblocking only
 * lifts the block: reactivating the account is a separate, explicit action.
 */
export interface BlockedEmail {
  email: string;
  reason: string | null;
  blockedBy: string | null;
  createdAt: number;
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function isEmailBlocked(db: DatabaseSync | null, email: unknown): boolean {
  if (!db || typeof email !== 'string') return false;
  try {
    return !!db.prepare('SELECT 1 FROM blocked_email WHERE email = ?').get(normalizeEmail(email));
  } catch {
    return false; // admin tables not created (yet)
  }
}

/** Blocks `email`. Returns the id of the account using it (the caller suspends it), if any. */
export function blockEmail(db: DatabaseSync, email: string, by: string, reason: string): string | null {
  const address = normalizeEmail(email);
  db.prepare(
    `INSERT INTO blocked_email (email, reason, blocked_by, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET reason = excluded.reason, blocked_by = excluded.blocked_by`,
  ).run(address, reason.slice(0, 300) || null, by, Date.now());
  const user = db.prepare('SELECT id FROM user WHERE lower(email) = ?').get(address) as
    { id: string } | undefined;
  return user?.id ?? null;
}

export function unblockEmail(db: DatabaseSync, email: string): boolean {
  return db.prepare('DELETE FROM blocked_email WHERE email = ?').run(normalizeEmail(email)).changes > 0;
}

export function listBlockedEmails(db: DatabaseSync): BlockedEmail[] {
  return db
    .prepare(
      `SELECT b.email, b.reason, u.email AS blockedBy, b.created_at AS createdAt
         FROM blocked_email b LEFT JOIN user u ON u.id = b.blocked_by ORDER BY b.created_at DESC LIMIT 500`,
    )
    .all() as unknown as BlockedEmail[];
}
