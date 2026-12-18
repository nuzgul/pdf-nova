import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/** Server-side processing errors by error code (usage_event has no file names or personal data). */
export function processingErrorsByCode(db: DatabaseSync, days = 7, now = Date.now()) {
  return db
    .prepare(
      `SELECT COALESCE(error_code, '-') AS code, COUNT(*) AS n FROM usage_event
       WHERE outcome = 'error' AND at >= ? GROUP BY code ORDER BY n DESC LIMIT 15`,
    )
    .all(now - days * 86_400_000) as { code: string; n: number }[];
}

/** The latest admin actions that were refused or failed. */
export function refusedAdminActions(db: DatabaseSync, limit = 20) {
  return db
    .prepare(
      `SELECT id, at, actor_email, action, result FROM admin_audit WHERE result != 'ok' ORDER BY id DESC LIMIT ?`,
    )
    .all(limit) as { id: number; at: number; actor_email: string | null; action: string; result: string }[];
}
