import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

export interface AuditEntry {
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  result: 'ok' | 'denied' | 'error';
  /** Safe before/after summary. Never passwords, tokens, keys or document data. */
  summary?: string;
}

export interface AuditRow extends AuditEntry {
  id: number;
  at: number;
}

/** Appends one entry. The table refuses updates and deletes (schema.ts triggers). */
export function writeAudit(db: DatabaseSync, entry: AuditEntry): void {
  db.prepare(
    `INSERT INTO admin_audit (at, actor_id, actor_email, action, target_type, target_id, result, summary)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    Date.now(),
    entry.actorId,
    entry.actorEmail,
    entry.action,
    entry.targetType ?? null,
    entry.targetId ?? null,
    entry.result,
    entry.summary?.slice(0, 1000) ?? null,
  );
}

export function listAudit(
  db: DatabaseSync,
  { page, pageSize, action, actor }: { page: number; pageSize: number; action?: string; actor?: string },
): { rows: AuditRow[]; total: number } {
  const where: string[] = [];
  const args: string[] = [];
  if (action) {
    where.push('action LIKE ?');
    args.push(`${action}%`);
  }
  if (actor) {
    where.push('actor_email LIKE ?');
    args.push(`%${actor}%`);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM admin_audit ${clause}`).get(...args) as { n: number })
    .n;
  const rows = db
    .prepare(
      `SELECT id, at, actor_id, actor_email, action, target_type, target_id, result, summary
       FROM admin_audit ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, pageSize, (page - 1) * pageSize) as Record<string, unknown>[];
  return {
    total,
    rows: rows.map((r) => ({
      id: Number(r.id),
      at: Number(r.at),
      actorId: (r.actor_id as string) ?? null,
      actorEmail: (r.actor_email as string) ?? null,
      action: String(r.action),
      targetType: (r.target_type as string) ?? undefined,
      targetId: (r.target_id as string) ?? undefined,
      result: r.result as AuditEntry['result'],
      summary: (r.summary as string) ?? undefined,
    })),
  };
}
