import 'server-only';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Locale } from '@/i18n/config';
import type { ContentData } from './model';
import type { VisibleContent } from './store';

/**
 * The guides as `scripts/articles.mjs` publishes them (same parsing), read from `content/articles/<locale>`.
 * Only `next build` uses this: it has no database, and without it every prerendered tool page and the home page
 * lost their guide links. When Next's in-memory ISR cache drops a page it serves that build copy again, which
 * is how Googlebot was getting tool pages with no guide links (2026-12-11 crawl: 0 of 300 tool pages had them).
 * Dates are unknown here (null / 0); the pages that use them render at runtime.
 */
export function repoArticles(locale: Locale, dir = join(process.cwd(), 'content', 'articles')) {
  const map = new Map<string, VisibleContent<'article'>>();
  let files: string[];
  try {
    files = readdirSync(join(dir, locale)).filter((f) => f.endsWith('.md'));
  } catch {
    return map;
  }
  for (const file of files.sort()) {
    const source = readFileSync(join(dir, locale, file), 'utf8').replace(/\r\n?/g, '\n');
    const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
    if (!match) continue;
    const meta = Object.fromEntries(
      match[1].split('\n').map((line) => {
        const i = line.indexOf(':');
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }),
    );
    const data: ContentData['article'] = {
      title: meta.title,
      description: meta.description,
      body: match[2].trim(),
    };
    if (meta.image) data.image = meta.image;
    map.set(file.slice(0, -3), { data, publishedAt: null, updatedAt: 0 });
  }
  return map;
}
