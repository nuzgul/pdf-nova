import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getServerEnv } from '@/lib/env';

/**
 * Short-lived server storage for cloud jobs that cannot finish inside one
 * request (large files, async provider callbacks, resumable uploads).
 *
 * Retention rules:
 * - Every file expires TEMP_STORAGE_TTL_MINUTES after it is written (default 30).
 * - Expired files are swept on every write and by `sweepExpired()` (call it from a
 *   scheduled job in production; see docs/BACKEND_REQUIRED.md).
 * - Callers delete their files as soon as a job finishes (`remove`).
 * - Names are random UUIDs; original file names are never written to disk or logs.
 *
 * The synchronous routes shipped today (convert, process, ai) work in memory and
 * do not use this store. On multi-instance hosting replace the filesystem
 * directory with object storage + a lifecycle rule (S3_* variables).
 */
const ID = /^[0-9a-f-]{36}$/;

export interface TempStoreOptions {
  dir?: string;
  ttlMs?: number;
  now?: () => number;
}

export function createTempStore({ dir, ttlMs, now = Date.now }: TempStoreOptions = {}) {
  const root = dir ?? join(tmpdir(), 'pdfnow-jobs');
  const ttl = ttlMs ?? Math.max(1, Number(getServerEnv().TEMP_STORAGE_TTL_MINUTES ?? 30) || 30) * 60_000;
  const path = (id: string) => {
    if (!ID.test(id)) throw new Error('Invalid temp file id');
    return join(root, id);
  };

  async function sweepExpired(): Promise<number> {
    let removed = 0;
    let names: string[] = [];
    try {
      names = await readdir(root);
    } catch {
      return 0;
    }
    for (const name of names) {
      if (!ID.test(name)) continue;
      try {
        const info = await stat(join(root, name));
        if (now() - info.mtimeMs > ttl) {
          await rm(join(root, name), { force: true });
          removed++;
        }
      } catch {
        // Already gone — another sweep won the race.
      }
    }
    return removed;
  }

  return {
    ttlMs: ttl,
    async put(bytes: Uint8Array): Promise<string> {
      await mkdir(root, { recursive: true, mode: 0o700 });
      await sweepExpired();
      const id = randomUUID();
      await writeFile(path(id), bytes, { mode: 0o600 });
      return id;
    },
    /** Returns null for unknown or expired files. */
    async get(id: string): Promise<Uint8Array | null> {
      try {
        const info = await stat(path(id));
        if (now() - info.mtimeMs > ttl) {
          await rm(path(id), { force: true });
          return null;
        }
        return new Uint8Array(await readFile(path(id)));
      } catch {
        return null;
      }
    },
    async remove(id: string): Promise<void> {
      await rm(path(id), { force: true });
    },
    sweepExpired,
  };
}
