import 'server-only';
import { siteConfig } from '@/config/site';
import type { Locale } from '@/i18n/config';
import { TOOLS } from '@/features/tools/registry';
import { isToolIndexable } from './indexing';

export interface PublicRoute {
  path: string;
  priority: number;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  /** Tool slug for tool pages (their languages depend on the tool's translations). */
  tool?: string;
  /** Languages the page is published in, when not every ready one. */
  locales?: Locale[];
}

/** Static marketing/content pages that should be indexed. */
const STATIC_ROUTES: PublicRoute[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/tools', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/pricing', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.5, changeFrequency: 'yearly' },
  { path: '/contact', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/privacy', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/delete-account', priority: 0.2, changeFrequency: 'yearly' },
];

/**
 * Every indexable URL — the single source for sitemap.xml. Tool pages are
 * included only when the tool works in this deployment (see indexing.ts).
 */
export function publicRoutes(): PublicRoute[] {
  if (!siteConfig.allowIndexing) return [];
  const tools = TOOLS.filter(isToolIndexable).map<PublicRoute>((t) => ({
    path: `/${t.slug}`,
    tool: t.slug,
    priority: t.featured ? 0.9 : 0.8,
    changeFrequency: 'monthly',
  }));
  return [...STATIC_ROUTES, ...tools];
}
