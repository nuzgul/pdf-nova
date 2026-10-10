import { absoluteUrl, siteConfig } from '@/config/site';
import type { ToolDefinition, ToolFaq } from '@/features/tools/types';

/**
 * JSON-LD builders. Only emit structured data that reflects real, visible page
 * content (Google guidelines): no ratings/reviews we don't have, FAQPage only
 * where the FAQ is rendered on the page.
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
    url: siteConfig.url,
    logo: absoluteUrl('/icon-512.png'),
  };
}

export function websiteJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function faqJsonLd(faqs: ToolFaq[]): JsonLdObject | null {
  if (faqs.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function toolJsonLd(tool: ToolDefinition, isFree: boolean): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${tool.name} — ${siteConfig.name}`,
    url: absoluteUrl(`/${tool.slug}`),
    description: tool.seo.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (web browser)',
    browserRequirements: 'Requires a modern browser with JavaScript enabled.',
    isAccessibleForFree: isFree,
    ...(isFree ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } } : {}),
    publisher: { '@id': ORG_ID },
  };
}

/** Serialise for a <script type="application/ld+json"> tag, escaping "<" to prevent tag injection. */
export function serializeJsonLd(data: JsonLdObject | JsonLdObject[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
