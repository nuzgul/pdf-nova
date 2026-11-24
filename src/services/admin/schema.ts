import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Admin tables, next to Better Auth's tables in the same SQLite file. Idempotent (CREATE … IF NOT EXISTS),
 * applied at every start right after Better Auth's own migrations (instance.ts).
 *
 * - admin_member: who may open /admin and with which role. A row is only ever written by a Super Admin
 *   (or the one-time ADMIN_BOOTSTRAP_EMAIL bootstrap) — never by sign-up.
 * - admin_audit: append-only log of admin actions; triggers refuse UPDATE and DELETE.
 * - usage_event: privacy-safe operational metadata of server work (AI calls, conversions, processing):
 *   tool, provider, outcome, duration, token counts. Never file names, contents, text or prompts.
 * - site_setting: typed site switches (settings.ts), JSON values.
 * - blocked_email: addresses that may not create an account or switch to (blocklist.ts), lower-case.
 * - user_signature: the Pro invoice signature (PNG) saved to the account; removed with the account (cascade).
 */
export function ensureAdminSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_member (
      user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL,
      created_by TEXT,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL,
      actor_id TEXT,
      actor_email TEXT,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      result TEXT NOT NULL,
      summary TEXT
    );
    CREATE INDEX IF NOT EXISTS admin_audit_at ON admin_audit(at);
    CREATE TRIGGER IF NOT EXISTS admin_audit_no_update BEFORE UPDATE ON admin_audit
      BEGIN SELECT RAISE(ABORT, 'admin_audit is append-only'); END;
    CREATE TRIGGER IF NOT EXISTS admin_audit_no_delete BEFORE DELETE ON admin_audit
      BEGIN SELECT RAISE(ABORT, 'admin_audit is append-only'); END;
    CREATE TABLE IF NOT EXISTS usage_event (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL,
      kind TEXT NOT NULL,
      tool TEXT NOT NULL,
      provider TEXT,
      model TEXT,
      outcome TEXT NOT NULL,
      error_code TEXT,
      duration_ms INTEGER NOT NULL,
      input_tokens INTEGER NOT NULL DEFAULT 0,
      output_tokens INTEGER NOT NULL DEFAULT 0,
      user_id TEXT,
      plan TEXT
    );
    CREATE INDEX IF NOT EXISTS usage_event_at ON usage_event(at);
    CREATE INDEX IF NOT EXISTS usage_event_user ON usage_event(user_id, kind, at);
    CREATE TABLE IF NOT EXISTS site_setting (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      updated_by TEXT
    );
    CREATE TABLE IF NOT EXISTS blocked_email (
      email TEXT PRIMARY KEY,
      reason TEXT,
      blocked_by TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_signature (
      user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
      png BLOB NOT NULL,
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
}
