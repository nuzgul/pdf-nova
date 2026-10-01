import type { Metadata } from 'next';
import { absoluteUrl, siteConfig } from '@/config/site';

export interface PageMetadataInput {
  /** Page title without the brand suffix (the root layout template appends it). */
  title: string;
  description: string;
  /** Canonical path, e.g. "/merge-pdf". */
  path: string;
  /** Exclude from search engines (still followable). */
  noindex?: boolean;
  /** Absolute or root-relative OG image; defaults to the site image. */
  image?: string;
  /** Leave image fields to a file-based image in this page's own route segment. */
  useFileImage?: boolean;
  /** Use the title verbatim (no "| PDF NOVA" suffix) — for the homepage. */
  absoluteTitle?: boolean;
}

/**
 * Builds consistent page metadata: canonical URL, Open Graph, Twitter card and
 * robots directives. Every public page should use this.
 */
export function buildMetadata({
  title,
  description,
  path,
  noindex = false,
  image,
  useFileImage = false,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;
  // Nested metadata replaces root openGraph/twitter objects rather than merging their images.
  const socialImage = image ?? (useFileImage ? undefined : absoluteUrl('/opengraph-image'));
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots:
      noindex || !siteConfig.allowIndexing
        ? { index: false, follow: true, googleBot: { index: false, follow: true } }
        : {
            index: true,
            follow: true,
            googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
          },
    openGraph: {
      type: 'website',
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      title: socialTitle,
      description,
      ...(socialImage ? { images: [{ url: socialImage, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      ...(siteConfig.twitterHandle ? { site: siteConfig.twitterHandle } : {}),
      ...(socialImage ? { images: [socialImage] } : {}),
    },
  };
}
