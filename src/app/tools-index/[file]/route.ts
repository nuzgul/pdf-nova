import { ICON_PATHS } from '@/components/icons/icon-map';
import { toolTier } from '@/features/tools/registry';
import { SEARCH_SYNONYMS } from '@/features/tools/search-synonyms';
import { normalizeSearch } from '@/features/tools/tool-search';
import type { ProcessingMode } from '@/features/tools/types';
import { LOCALES, isLocale } from '@/i18n/config';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { isToolAvailable } from '@/lib/seo/indexing';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ file: `${locale}.json` }));
}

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
  /**
   * Folded search text (`normalizeSearch`): the page's language plus English, so English searches still work,
   * and the search-only synonyms of the tool.
   */
  terms: string;
}

/**
 * Compact, static tool index per locale (`/tools-index/fr.json`) used by client-side UI that would
 * otherwise need the registry in JS: the top-bar tool finder and the directory's list view. Fetched
 * lazily on first use and cached by the browser.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(/\.json$/, '');
  if (!isLocale(locale)) return new Response('Not found', { status: 404 });
  const [tools, english] = await Promise.all([getLocalizedTools(locale), getLocalizedTools('en')]);
  const entries: ToolIndexEntry[] = tools.list.map((t) => {
    const en = english.require(t.slug);
    return {
      slug: t.slug,
      name: t.name,
      category: tools.category(t.category).name,
      categoryId: t.category,
      summary: t.summary,
      tier: toolTier(t),
      processing: t.processing,
      available: isToolAvailable(t),
      icon: ICON_PATHS[t.icon],
      terms: normalizeSearch(
        [
          ...new Set([
            t.name,
            t.summary,
            t.seo.h1,
            en.name,
            en.summary,
            en.seo.h1,
            t.slug.replace(/-/g, ' '),
          ]),
          SEARCH_SYNONYMS[t.slug] ?? '',
        ].join(' '),
      ),
    };
  });
  return Response.json(entries, {
    headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' },
  });
}
