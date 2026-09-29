import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // API endpoints and signed-in app areas have no search value.
        disallow: ['/api/', '/dashboard', '/files', '/settings'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
