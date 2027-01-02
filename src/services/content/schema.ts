import 'server-only';
import type { DatabaseSync } from 'node:sqlite';

/**
 * Content & SEO overrides (docs/CONTENT_CMS.md), next to the other tables in the accounts SQLite file.
 * Idempotent; applied at every start from createMigratedAuth (instance.ts).
 * One row per (kind, key, locale): `draft` is the editor's latest version, `published` what visitors see
 * (NULL = never published or unpublished: the code/translation defaults apply). Both are validated JSON.
 * status: 'draft' (not published), 'published' (draft = published) or 'changed' (published, newer draft).
 */
export function ensureContentSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_entry (
      kind TEXT NOT NULL,
      key TEXT NOT NULL,
      locale TEXT NOT NULL,
      draft TEXT NOT NULL,
      published TEXT,
      status TEXT NOT NULL,
      updated_at INTEGER NOT NULL,
      updated_by TEXT,
      published_at INTEGER,
      published_by TEXT,
      PRIMARY KEY (kind, key, locale)
    );
  `);
  // When the PUBLISHED content last changed (publishEntry): public dates (article "Updated", dateModified,
  // sitemap lastmod) use it, so saving a draft does not move them. Older rows: the last save while no draft
  // was pending, else the first publication.
  const columns = db.prepare('PRAGMA table_info(content_entry)').all() as { name: string }[];
  if (!columns.some((c) => c.name === 'published_updated_at')) {
    db.exec('ALTER TABLE content_entry ADD COLUMN published_updated_at INTEGER');
    db.exec(`UPDATE content_entry SET published_updated_at =
      CASE WHEN status = 'published' THEN updated_at ELSE COALESCE(published_at, updated_at) END
      WHERE published IS NOT NULL`);
  }
}
