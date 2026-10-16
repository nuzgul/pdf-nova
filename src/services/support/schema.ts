import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Support ticket tables, in the accounts database next to the admin tables. Idempotent (CREATE … IF NOT EXISTS),
 * applied at every start right after ensureAdminSchema (instance.ts). See docs/SUPPORT_TICKETS.md.
 *
 * - support_counter: one row per year; its `seq` is incremented inside the ticket's insert transaction, so refs
 *   (PN-2026-000123) are sequential per year and never reused. UNIQUE(year, seq) is the backstop.
 * - support_ticket: guests get a capability link; only the SHA-256 of its random token is stored.
 * - support_message: plain text; `internal` = staff note, never shown to the customer.
 * - support_attachment: files live on the data volume (support-files/) under random names.
 */
export function ensureSupportSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS support_counter (
      year INTEGER PRIMARY KEY,
      seq INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS support_ticket (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref TEXT NOT NULL UNIQUE,
      year INTEGER NOT NULL,
      seq INTEGER NOT NULL,
      user_id TEXT REFERENCES user(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      locale TEXT NOT NULL DEFAULT 'en',
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'open',
      assignee_id TEXT REFERENCES user(id) ON DELETE SET NULL,
      access_token_hash TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      last_customer_at INTEGER,
      last_staff_at INTEGER,
      closed_at INTEGER,
      UNIQUE (year, seq)
    );
    CREATE INDEX IF NOT EXISTS support_ticket_user ON support_ticket(user_id, updated_at);
    CREATE INDEX IF NOT EXISTS support_ticket_status ON support_ticket(status, updated_at);
    CREATE TABLE IF NOT EXISTS support_message (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES support_ticket(id) ON DELETE CASCADE,
      author_type TEXT NOT NULL CHECK (author_type IN ('customer', 'staff', 'system')),
      author_id TEXT,
      body TEXT NOT NULL,
      internal INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      email_status TEXT NOT NULL DEFAULT 'none'
    );
    CREATE INDEX IF NOT EXISTS support_message_ticket ON support_message(ticket_id, id);
    CREATE TABLE IF NOT EXISTS support_attachment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message_id INTEGER NOT NULL REFERENCES support_message(id) ON DELETE CASCADE,
      stored_name TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS support_attachment_message ON support_attachment(message_id);
  `);
}
