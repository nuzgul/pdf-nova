import 'server-only';
import type { Metadata } from 'next';
import { draftMode, headers } from 'next/headers';
import { cache } from 'react';
import { absoluteUrl } from '@/config/site';
import { LOCALE_READY, LOCALES, type Locale } from '@/i18n/config';
import { buildMetadata, type PageMetadataInput } from '@/lib/seo/metadata';
import { getAdminGate } from '@/services/admin/guard';
import { can } from '@/services/admin/rbac';
import { getAppDatabase } from '@/services/auth/instance';
import type { ContentKind, SeoData } from './model';
import { repoArticles } from './repo-articles';
import { visibleContent, type VisibleContent } from './store';

/**
 * Public read side of the content store, cached per request. Pages see published entries only; while Next's
 * draft mode is on (set by /api/admin/content/preview) AND the request comes from an admin with content.read,
 * they see drafts. Draft-mode responses are never cached by Next (private, no-store).
 */

const READY = LOCALES.filter((l) => LOCALE_READY[l]);

/** Draft content is shown only to a verified admin, re-checked on every request (not just the cookie). */
export const isPreview = cache(async (): Promise<boolean> => {
  if (!(await draftMode()).isEnabled) return false;
  const gate = await getAdminGate(new Headers(await headers()));
  return gate.state === 'ok' && can(gate.admin.role, 'content.read');
});

/** The accounts database, or null (accounts off, or `next build`: builds bake in the defaults). */
export async function contentDatabase() {
  if (process.env.NEXT_PHASE === 'phase-production-build') return null;
  try {
    return await getAppDatabase();
  } catch {
    return null;
  }
}

const load = cache(
  async <K extends ContentKind>(
    kind: K,
    locale: Locale,
    preview: boolean,
  ): Promise<Map<string, VisibleContent<K>>> => {
    const db = await contentDatabase();
    // The build bakes the repo's guides into prerendered pages (repo-articles.ts says why).
    if (!db && kind === 'article' && process.env.NEXT_PHASE === 'phase-production-build')
      return repoArticles(locale) as Map<string, VisibleContent<K>>;
    if (!db) return new Map();
    try {
      return visibleContent(db, kind, locale, preview);
    } catch {
      return new Map(); // the content store must never take a public page down
    }
  },
);

/** Entries of `kind` a page in `locale` shows (published, or drafts in an admin preview). */
export async function getVisible<K extends ContentKind>(
  kind: K,
  locale: Locale,
): Promise<Map<string, VisibleContent<K>>> {
  return load(kind, locale, await isPreview());
}

/** Published entries only (sitemap, hreflang). */
export function getPublished<K extends ContentKind>(
  kind: K,
  locale: Locale,
): Promise<Map<string, VisibleContent<K>>> {
  return load(kind, locale, false);
}

/**
 * buildMetadata() with the page's SEO entry applied: title, description, social image, noindex. Languages
 * whose entry says noindex are also dropped from the hreflang alternates of every language.
 */
export async function pageMetadata(input: PageMetadataInput): Promise<Metadata> {
  const locale = input.locale ?? 'en';
  const [own, ...published] = await Promise.all([
    getVisible('seo', locale),
    ...READY.map((l) => getPublished('seo', l)),
  ]);
  const seo: SeoData | undefined = own.get(input.path)?.data;
  const noindexIn = new Set(READY.filter((_, i) => published[i].get(input.path)?.data.noindex));
  if (seo?.noindex) noindexIn.add(locale);
  return buildMetadata({
    ...input,
    title: seo?.title ?? input.title,
    description: seo?.description ?? input.description,
    image: seo?.image ? absoluteUrl(seo.image) : input.image,
    // An image chosen in Admin → Content & SEO has no known size.
    imageSize: seo?.image ? null : input.imageSize,
    noindex: Boolean(input.noindex || seo?.noindex),
    locales: (input.locales ?? READY).filter((l) => !noindexIn.has(l)),
  });
}

export interface ArticleSummary {
  slug: string;
  title: string;
  description: string;
  image?: string;
  body: string;
  /** First publication (null for a never-published draft in a preview). */
  publishedAt: number | null;
  /** Last change of the entry. */
  updatedAt: number;
}

/** The blog's articles in `locale`, newest first. */
export async function listArticles(locale: Locale): Promise<ArticleSummary[]> {
  const entries = await getVisible('article', locale);
  return [...entries]
    .sort(([, a], [, b]) => (b.publishedAt ?? b.updatedAt) - (a.publishedAt ?? a.updatedAt))
    .map(([slug, { data, publishedAt, updatedAt }]) => ({ slug, ...data, publishedAt, updatedAt }));
}

export async function getArticle(slug: string, locale: Locale): Promise<ArticleSummary | null> {
  const entry = (await getVisible('article', locale)).get(slug);
  return entry ? { slug, ...entry.data, publishedAt: entry.publishedAt, updatedAt: entry.updatedAt } : null;
}

/** Ready languages in which the article `slug` is published (or with any article when no slug is given). */
export async function articleLocales(slug?: string): Promise<Locale[]> {
  const maps = await Promise.all(READY.map((l) => getPublished('article', l)));
  return READY.filter((_, i) => (slug ? maps[i].has(slug) : maps[i].size > 0));
}
