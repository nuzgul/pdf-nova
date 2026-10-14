import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/config/site';
import { localizePath } from '@/i18n/config';
import { pageLocales } from '@/i18n/dictionaries';
import { publicRoutes } from '@/lib/seo/public-routes';
import { languageAlternates } from '@/lib/seo/metadata';

/**
 * Generated at build time from the tool registry + indexing policy: every indexable page in every language
 * it is published in, each entry listing its hreflang alternates (including x-default = English).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (const route of publicRoutes()) {
    const locales = route.locales ?? (await pageLocales(route.tool));
    const languages = languageAlternates(route.path, locales);
    for (const locale of locales) {
      entries.push({
        url: absoluteUrl(localizePath(locale, route.path)),
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: { languages },
      });
    }
  }
  return entries;
}
