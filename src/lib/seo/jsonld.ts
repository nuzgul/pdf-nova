import { absoluteUrl, siteConfig } from '@/config/site';
import type { ToolDefinition, ToolFaq } from '@/features/tools/types';
import { DEFAULT_LOCALE, localizePath, type Locale } from '@/i18n/config';

/**
 * JSON-LD builders. Only emit structured data that reflects real, visible page
 * content (Google guidelines): no ratings/reviews we don't have, FAQPage only
 * where the FAQ is rendered on the page. Text is passed in the page's language.
 */

export type JsonLdObject = Record<string, unknown>;

const ORG_ID = `${siteConfig.url}/#organization`;
const WEBSITE_ID = `${siteConfig.url}/#website`;

export function organizationJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: siteConfig.legalName,
    alternateName: siteConfig.alternateNames,
    description: siteConfig.description,
    url: siteConfig.url,
    logo: { '@type': 'ImageObject', url: absoluteUrl('/icon-512.png'), width: 512, height: 512 },
    email: siteConfig.contactEmail,
    sameAs: siteConfig.sameAs,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: siteConfig.supportEmail,
      url: siteConfig.url,
    },
  };
}

/** `description` in the page's language (common.description). */
export function websiteJsonLd(
  locale: Locale = DEFAULT_LOCALE,
  description: string = siteConfig.description,
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: siteConfig.name,
    alternateName: siteConfig.alternateNames,
    url: absoluteUrl(localizePath(locale, '/')),
    description,
    publisher: { '@id': ORG_ID },
    inLanguage: locale,
  };
}

export interface Crumb {
  name: string;
  /** Locale-free path. */
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[], locale: Locale = DEFAULT_LOCALE): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(localizePath(locale, c.path)),
    })),
  };
}

export function faqJsonLd(faqs: ToolFaq[], locale: Locale = DEFAULT_LOCALE): JsonLdObject | null {
  if (faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/** `tool` is the localized registry entry (name and description in the page's language). */
export function toolJsonLd(
  tool: ToolDefinition,
  isFree: boolean,
  locale: Locale = DEFAULT_LOCALE,
): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${tool.name} — ${siteConfig.name}`,
    url: absoluteUrl(localizePath(locale, `/${tool.slug}`)),
    description: tool.seo.description,
    inLanguage: locale,
    applicationCategory: 'UtilitiesApplication',
    // Language-neutral: the same value on every locale's page (browserRequirements was English prose everywhere).
    operatingSystem: 'Any',
    isAccessibleForFree: isFree,
    ...(isFree ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } } : {}),
    publisher: { '@id': ORG_ID },
  };
}

/** A tool's YouTube tutorial (shown on the page); null until the video is public (no id or no upload date). */
export function videoJsonLd(video: ToolDefinition['video']): JsonLdObject | null {
  if (!video?.youtubeId || !video.uploadDate) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: [absoluteUrl(video.poster)],
    uploadDate: video.uploadDate,
    duration: video.duration,
    embedUrl: `https://www.youtube.com/embed/${video.youtubeId}`,
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  };
}

/** A published blog article: visible headline, description and date; the organization as author/publisher. */
export function articleJsonLd(
  article: {
    slug: string;
    title: string;
    description: string;
    image?: string;
    publishedAt: number | null;
    updatedAt?: number;
  },
  locale: Locale = DEFAULT_LOCALE,
  /** Visible topic label of the article on the blog. */
  section?: string,
): JsonLdObject {
  const url = absoluteUrl(localizePath(locale, `/blog/${article.slug}`));
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    inLanguage: locale,
    ...(article.publishedAt ? { datePublished: new Date(article.publishedAt).toISOString() } : {}),
    ...(article.publishedAt && article.updatedAt
      ? { dateModified: new Date(Math.max(article.updatedAt, article.publishedAt)).toISOString() }
      : {}),
    ...(section ? { articleSection: section } : {}),
    ...(article.image ? { image: absoluteUrl(article.image) } : {}),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  };
}

/** Serialise for a <script type="application/ld+json"> tag, escaping "<" to prevent tag injection. */
export function serializeJsonLd(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
