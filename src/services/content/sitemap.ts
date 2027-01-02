import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/config/site';
import { localizePath, type Locale } from '@/i18n/config';
import { languageAlternates } from '@/lib/seo/metadata';
import type { SeoData } from './model';

export interface SitemapPage {
  path: string;
  /** Languages the page is published in by default. */
  locales: readonly Locale[];
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Last change per language (blog articles), as epoch ms. */
  lastModified?: Partial<Record<Locale, number>>;
}

/**
 * sitemap.xml entries with the published SEO entries applied (pure, unit-tested): a language whose entry is
 * noindex is left out of the page's entries and of its hreflang alternates; `sitemap: false` leaves the URL out
 * but keeps it in the alternates of the other languages (it is still an indexable page).
 */
export function sitemapEntries(
  pages: SitemapPage[],
  seo: (locale: Locale) => ReadonlyMap<string, SeoData>,
): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of pages) {
    const indexable = page.locales.filter((l) => !seo(l).get(page.path)?.noindex);
    if (indexable.length === 0) continue;
    const languages = languageAlternates(page.path, indexable);
    for (const locale of indexable) {
      if (seo(locale).get(page.path)?.sitemap === false) continue;
      entries.push({
        url: absoluteUrl(localizePath(locale, page.path)),
        ...(page.lastModified?.[locale] ? { lastModified: new Date(page.lastModified[locale]) } : {}),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages },
      });
    }
  }
  return entries;
}
