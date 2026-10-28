import type { MetadataRoute } from 'next';
import { absoluteUrl, siteConfig } from '@/config/site';
import { withBasePath } from '@/config/base-path';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // API endpoints have no search value. App pages (/dashboard, /files, /settings)
        // stay crawlable so bots can see their `noindex` — a robots.txt block would
        // hide that and let the linked URLs be indexed without content.
        disallow: [withBasePath('/api/')],
      },
    ],
    ...(siteConfig.allowIndexing ? { sitemap: absoluteUrl('/sitemap.xml') } : {}),
  };
}
