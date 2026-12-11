import type { MetadataRoute } from 'next';
import { absoluteUrl, siteConfig } from '@/config/site';
import { withBasePath } from '@/config/base-path';

const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
  'cohere-ai',
  'cohere-training-data-crawler',
  'Diffbot',
  'omgili',
  'ImagesiftBot',
];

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
      // Owner request (2026-12-12): opt out of AI-training crawlers. Search and answer bots
      // (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot) stay allowed; Google-Extended
      // and Applebot-Extended only control AI training, not search ranking. Polite bots only.
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    ...(siteConfig.allowIndexing ? { sitemap: absoluteUrl('/sitemap.xml') } : {}),
  };
}
