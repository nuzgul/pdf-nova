import { getCategory, TOOLS, toolTier } from '@/features/tools/registry';

export const dynamic = 'force-static';

export interface ToolIndexEntry {
  slug: string;
  name: string;
  category: string;
  summary: string;
  tier: 'free' | 'pro';
  /** Space-separated extra search terms. */
  terms: string;
}

/**
 * Compact, static search index for the app top-bar tool finder. Fetched lazily
 * the first time the search dialog opens, so no page ships the registry in JS.
 */
export function GET() {
  const entries: ToolIndexEntry[] = TOOLS.map((t) => ({
    slug: t.slug,
    name: t.name,
    category: getCategory(t.category).name,
    summary: t.summary,
    tier: toolTier(t),
    terms: `${t.slug.replace(/-/g, ' ')} ${t.seo.h1}`.toLowerCase(),
  }));
  return Response.json(entries, {
    headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
  });
}
