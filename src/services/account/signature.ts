import type { DatabaseSync } from 'node:sqlite';

/** The most a saved signature may weigh (PNG bytes). */
export const MAX_SIGNATURE_BYTES = 200 * 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export interface SavedSignature {
  png: Uint8Array;
  width: number;
  height: number;
}

export type SignatureCheck = 'ok' | 'not-png' | 'too-large' | 'bad-size';

/** Is this a PNG within the size limits? The bytes are only ever served back as image/png and embedded by pdf-lib. */
export function checkSignature(png: Uint8Array, width: number, height: number): SignatureCheck {
  if (png.length < PNG_MAGIC.length || !PNG_MAGIC.every((b, i) => png[i] === b)) return 'not-png';
  if (png.length > MAX_SIGNATURE_BYTES) return 'too-large';
  const ok = (n: number) => Number.isInteger(n) && n > 0 && n <= 4000;
  return ok(width) && ok(height) ? 'ok' : 'bad-size';
}

export function getSignature(db: DatabaseSync, userId: string): SavedSignature | null {
  const row = db.prepare('SELECT png, width, height FROM user_signature WHERE user_id = ?').get(userId) as
    { png: Uint8Array; width: number; height: number } | undefined;
  return row ? { png: new Uint8Array(row.png), width: row.width, height: row.height } : null;
}

export function putSignature(db: DatabaseSync, userId: string, sig: SavedSignature, now = Date.now()): void {
  db.prepare(
    `INSERT INTO user_signature (user_id, png, width, height, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET png = excluded.png, width = excluded.width,
       height = excluded.height, updated_at = excluded.updated_at`,
  ).run(userId, sig.png, sig.width, sig.height, now);
}

export function removeSignature(db: DatabaseSync, userId: string): void {
  db.prepare('DELETE FROM user_signature WHERE user_id = ?').run(userId);
}
