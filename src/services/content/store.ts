import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import type { ContentData, ContentKind } from './model';

/** Reads and writes of content_entry (schema.ts). Callers validate data first (model.ts validateContent). */

export type ContentStatus = 'draft' | 'published' | 'changed';

export interface ContentEntry<K extends ContentKind = ContentKind> {
  kind: K;
  key: string;
  locale: string;
  draft: ContentData[K];
  published: ContentData[K] | null;
  status: ContentStatus;
  updatedAt: number;
  updatedBy: string | null;
  publishedAt: number | null;
  /** When the published content last changed (not moved by saving a draft). */
  publishedUpdatedAt: number | null;
}

interface Row {
  kind: string;
  key: string;
  locale: string;
  draft: string;
  published: string | null;
  status: string;
  updated_at: number;
  updated_by: string | null;
  published_at: number | null;
  published_updated_at: number | null;
}

const parse = (json: string | null): unknown => {
  if (json === null) return null;
  try {
    return JSON.parse(json);
  } catch {
    return null; // a corrupted row behaves as "no override"
  }
};

const toEntry = (row: Row): ContentEntry =>
  ({
    kind: row.kind,
    key: row.key,
    locale: row.locale,
    draft: parse(row.draft) ?? {},
    published: parse(row.published),
    status: row.status,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
    publishedAt: row.published_at,
    publishedUpdatedAt: row.published_updated_at,
  }) as ContentEntry;

export function getEntry<K extends ContentKind>(
  db: DatabaseSync,
  kind: K,
  key: string,
  locale: string,
): ContentEntry<K> | null {
  const row = db
    .prepare('SELECT * FROM content_entry WHERE kind = ? AND key = ? AND locale = ?')
    .get(kind, key, locale) as Row | undefined;
  return row ? (toEntry(row) as ContentEntry<K>) : null;
}

/** Every entry of a kind (all languages unless `locale`), newest first. */
export function listEntries<K extends ContentKind>(
  db: DatabaseSync,
  kind: K,
  locale?: string,
): ContentEntry<K>[] {
  const rows = (locale
    ? db
        .prepare('SELECT * FROM content_entry WHERE kind = ? AND locale = ? ORDER BY updated_at DESC')
        .all(kind, locale)
    : db
        .prepare('SELECT * FROM content_entry WHERE kind = ? ORDER BY updated_at DESC')
        .all(kind)) as unknown as Row[];
  return rows.map(toEntry) as ContentEntry<K>[];
}

export interface VisibleContent<K extends ContentKind> {
  data: ContentData[K];
  publishedAt: number | null;
  updatedAt: number;
}

/**
 * What a page shows for one kind and language, by key: the published version, or — only for a verified admin
 * preview — the draft (including never-published entries).
 */
export function visibleContent<K extends ContentKind>(
  db: DatabaseSync,
  kind: K,
  locale: string,
  preview: boolean,
): Map<string, VisibleContent<K>> {
  const map = new Map<string, VisibleContent<K>>();
  for (const entry of listEntries(db, kind, locale)) {
    const data = preview ? entry.draft : entry.published;
    if (!data) continue;
    // Visitors see the date of the last PUBLISH; only a preview (the draft) uses the last save.
    const updatedAt = preview
      ? entry.updatedAt
      : (entry.publishedUpdatedAt ?? entry.publishedAt ?? entry.updatedAt);
    map.set(entry.key, { data, publishedAt: entry.publishedAt, updatedAt });
  }
  return map;
}

/** Saves the editor's draft (published content is unchanged until publishEntry). */
export function saveDraft<K extends ContentKind>(
  db: DatabaseSync,
  kind: K,
  key: string,
  locale: string,
  data: ContentData[K],
  actorId: string,
): ContentStatus {
  const json = JSON.stringify(data);
  db.prepare(
    `INSERT INTO content_entry (kind, key, locale, draft, published, status, updated_at, updated_by)
     VALUES (?, ?, ?, ?, NULL, 'draft', ?, ?)
     ON CONFLICT(kind, key, locale) DO UPDATE SET
       draft = excluded.draft,
       status = CASE WHEN published IS NULL THEN 'draft' WHEN published = excluded.draft THEN 'published' ELSE 'changed' END,
       updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).run(kind, key, locale, json, Date.now(), actorId);
  return getEntry(db, kind, key, locale)!.status;
}

/** Publishes the draft. The first publication date is kept on later publications. False when there is none. */
export function publishEntry(
  db: DatabaseSync,
  kind: ContentKind,
  key: string,
  locale: string,
  actorId: string,
): boolean {
  const now = Date.now();
  const result = db
    .prepare(
      `UPDATE content_entry SET published = draft, status = 'published',
         published_at = COALESCE(published_at, ?), published_by = ?,
         published_updated_at = CASE WHEN published IS draft THEN COALESCE(published_updated_at, ?) ELSE ? END
       WHERE kind = ? AND key = ? AND locale = ?`,
    )
    .run(now, actorId, now, now, kind, key, locale);
  return result.changes > 0;
}

/** Back to the defaults (or, for an article, off the site); the draft is kept. */
export function unpublishEntry(db: DatabaseSync, kind: ContentKind, key: string, locale: string): boolean {
  const result = db
    .prepare(
      `UPDATE content_entry SET published = NULL, status = 'draft'
       WHERE kind = ? AND key = ? AND locale = ? AND published IS NOT NULL`,
    )
    .run(kind, key, locale);
  return result.changes > 0;
}

/** Deletes the entry (draft and published): the defaults apply again; an article disappears. */
export function deleteEntry(db: DatabaseSync, kind: ContentKind, key: string, locale: string): boolean {
  return (
    db.prepare('DELETE FROM content_entry WHERE kind = ? AND key = ? AND locale = ?').run(kind, key, locale)
      .changes > 0
  );
}
