import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { LOCALE_READY, LOCALES, type Locale } from '@/i18n/config';
import { pageLocales } from '@/i18n/dictionaries';
import { publicRoutes } from '@/lib/seo/public-routes';
import type { SeoData } from '@/services/content/model';
import { getPublished } from '@/services/content/read';
import { sitemapEntries, type SitemapPage } from '@/services/content/sitemap';

/**
 * Rendered per request: a build has no content database, so a prerendered sitemap would leave out the blog
 * articles (and keep SEO entries' noindex unapplied) until its first revalidation after every deploy.
 */
export const dynamic = 'force-dynamic';

/**
 * Every indexable page in every language it is published in, each entry listing its hreflang alternates
 * (including x-default = English): the registry + indexing policy, the published SEO entries (noindex,
 * sitemap exclusions) and the published blog articles.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteConfig.allowIndexing) return [];
  const ready = LOCALES.filter((l) => LOCALE_READY[l]);
  const [seoMaps, articleMaps] = await Promise.all([
    Promise.all(ready.map((l) => getPublished('seo', l))),
    Promise.all(ready.map((l) => getPublished('article', l))),
  ]);
  const seo = new Map(
    ready.map((l, i) => [l, new Map([...seoMaps[i]].map(([path, entry]) => [path, entry.data as SeoData]))]),
  );

  const pages: SitemapPage[] = [];
  for (const route of publicRoutes()) {
    pages.push({ ...route, locales: route.locales ?? (await pageLocales(route.tool)) });
  }
  const withArticles = ready.filter((_, i) => articleMaps[i].size > 0);
  if (withArticles.length > 0)
    pages.push({ path: '/blog', locales: withArticles, priority: 0.5, changeFrequency: 'weekly' });
  const slugs = new Set(articleMaps.flatMap((map) => [...map.keys()]));
  for (const slug of slugs) {
    const locales = ready.filter((_, i) => articleMaps[i].has(slug));
    const lastModified = Object.fromEntries(
      ready.flatMap((l, i) => {
        const entry = articleMaps[i].get(slug);
        return entry ? [[l, Math.max(entry.updatedAt, entry.publishedAt ?? 0)]] : [];
      }),
    );
    pages.push({ path: `/blog/${slug}`, locales, priority: 0.5, changeFrequency: 'monthly', lastModified });
  }
  return sitemapEntries(pages, (l: Locale) => seo.get(l) ?? new Map());
}
