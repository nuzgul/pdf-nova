import type { Metadata } from 'next';
import { absoluteUrl, siteConfig } from '@/config/site';
import { DEFAULT_LOCALE, LOCALE_READY, LOCALES, localizePath, OG_LOCALES, type Locale } from '@/i18n/config';

export interface PageMetadataInput {
  /** Page title without the brand suffix (the root layout template appends it). */
  title: string;
  description: string;
  /** Locale-free canonical path, e.g. "/merge-pdf" (the locale prefix is added here). */
  path: string;
  /** The page's language. Default English. */
  locale?: Locale;
  /**
   * Languages this page is published in (hreflang alternates). Default: every ready locale. A page whose
   * own locale is not in the list is noindex (its text would fall back to English).
   */
  locales?: readonly Locale[];
  /** Exclude from search engines (still followable). */
  noindex?: boolean;
  /** Absolute or root-relative social image; defaults to the site card. */
  image?: string;
  /** Pixel size of `image`. Default: 1200×630, the social cards. null = unknown, no size is declared. */
  imageSize?: { width: number; height: number } | null;
  /** Open Graph type. Default website; blog guides are articles. */
  type?: 'website' | 'article';
  /** Use the title verbatim (no "| PDF NOVA" suffix) — for the homepage. */
  absoluteTitle?: boolean;
}

/** Size of the generated social cards (app/og/[file]/route.tsx). */
const CARD_SIZE = { width: 1200, height: 630 };

/** hreflang map for a locale-free path: every published locale plus x-default (the English URL). */
export function languageAlternates(path: string, locales: readonly Locale[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const locale of locales) map[locale] = absoluteUrl(localizePath(locale, path));
  map['x-default'] = absoluteUrl(localizePath(DEFAULT_LOCALE, path));
  return map;
}

/**
 * Builds consistent page metadata: canonical URL, hreflang alternates, Open Graph, Twitter card and
 * robots directives. Every public page should use this.
 */
export function buildMetadata({
  title,
  description,
  path,
  locale = DEFAULT_LOCALE,
  locales = LOCALES.filter((l) => LOCALE_READY[l]),
  noindex = false,
  image,
  imageSize = CARD_SIZE,
  type = 'website',
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(localizePath(locale, path));
  const published = !noindex && locales.includes(locale);
  const socialTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;
  // Nested metadata replaces root openGraph/twitter objects rather than merging their images.
  // Social cards are English for every language (see app/og/[file]/route.tsx).
  const socialImage = image ?? absoluteUrl('/og/site.png');
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      // hreflang only between pages that exist and are indexable in each language.
      ...(published ? { languages: languageAlternates(path, locales) } : {}),
    },
    robots:
      !published || !siteConfig.allowIndexing
        ? { index: false, follow: true, googleBot: { index: false, follow: true } }
        : {
            index: true,
            follow: true,
            googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
          },
    openGraph: {
      type,
      url,
      siteName: siteConfig.name,
      locale: OG_LOCALES[locale],
      ...(published
        ? { alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALES[l]) }
        : {}),
      title: socialTitle,
      description,
      images: [{ url: socialImage, ...(image ? imageSize : CARD_SIZE), alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      ...(siteConfig.twitterHandle ? { site: siteConfig.twitterHandle } : {}),
      images: [socialImage],
    },
  };
}
