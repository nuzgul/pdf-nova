import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/** Daily security counters (events.ts). Idempotent; applied at every start (instance.ts). */
export function ensureSecurityEventSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS security_event (
      day TEXT NOT NULL,
      type TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      last_at INTEGER NOT NULL,
      PRIMARY KEY (day, type)
    );
  `);
}
