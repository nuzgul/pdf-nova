import 'server-only';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Opens (and creates) the SQLite file for accounts and sessions with `node:sqlite`, which ships with
 * Node 22 — no native module to compile. WAL keeps readers and the single writer from blocking each
 * other; foreign keys make deleting a user remove the sessions and sign-in methods that belong to it.
 * Use ":memory:" for tests.
 */
export function openAuthDatabase(path: string): DatabaseSync {
  const file = path === ':memory:' ? path : resolve(path);
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(
    'PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;',
  );
  return db;
}
