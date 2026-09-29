import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/config/site';
import { publicRoutes } from '@/lib/seo/public-routes';

/** Generated at build time from the tool registry + indexing policy. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes().map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
