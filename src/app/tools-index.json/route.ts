import { ICON_PATHS } from '@/components/icons/paths';
import { getCategory, TOOLS, toolTier } from '@/features/tools/registry';
import type { ProcessingMode } from '@/features/tools/types';
import { isToolAvailable } from '@/lib/seo/indexing';

export const dynamic = 'force-static';

export interface ToolIndexEntry {
  slug: string;
  name: string;
  category: string;
  categoryId: string;
  summary: string;
  tier: 'free' | 'pro';
  processing: ProcessingMode;
  available: boolean;
  /** Material Symbols path data for the tool icon. */
  icon: string;
  /** Lower-case search text. */
  terms: string;
}

/**
 * Compact, static tool index used by client-side UI that would otherwise
 * need the registry in JS: the top-bar tool finder and the directory's list
 * view. Fetched lazily on first use and cached by the browser.
 */
export function GET() {
  const entries: ToolIndexEntry[] = TOOLS.map((t) => ({
    slug: t.slug,
    name: t.name,
    category: getCategory(t.category).name,
    categoryId: t.category,
    summary: t.summary,
    tier: toolTier(t),
    processing: t.processing,
    available: isToolAvailable(t),
    icon: ICON_PATHS[t.icon],
    terms: `${t.name} ${t.summary} ${t.slug.replace(/-/g, ' ')} ${t.seo.h1}`.toLowerCase(),
  }));
  return Response.json(entries, {
    headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
  });
}
