import { BASE_PATH } from './base-path';
import { resolveSiteUrl } from './site-url';

// Direct env references are required for Next.js to inline these public build-time settings.
const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NEXT_PUBLIC_ALLOW_INDEXING);

/**
 * Global site configuration. Brand strings live here so a rename is one edit.
 *
 * The confirmed product name is PDF NOVA. Historical design exports retain their original text.
 */
export const siteConfig = {
  name: 'PDF NOVA',
  legalName: 'PDF NOVA',
  /** Other spellings people search for (schema.org alternateName). Not "novaPDF", which is another product. */
  alternateNames: ['PDF-Nova', 'PDFNova', 'pdf-nova.com'],
  /**
   * Official profiles and pages about PDF NOVA (schema.org sameAs): they tell search engines which site the
   * "PDF NOVA" brand belongs to. Only public, owned pages that are live.
   */
  sameAs: [
    'https://hanoon-labs.com/en/work/pdf-nova/',
    'https://www.youtube.com/@hanoonlabsapps',
    'https://www.facebook.com/1485836464606100',
    'https://www.tiktok.com/@hanoonlabs',
  ],
  shortDescription: 'Free online PDF tools that run in your browser',
  description:
    'Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.',
  /**
   * Canonical site URL: the origin from NEXT_PUBLIC_SITE_URL (e.g. https://www.example.com) plus
   * NEXT_PUBLIC_BASE_PATH when the site lives in a folder. No trailing slash.
   */
  url: siteUrl.url + BASE_PATH,
  /** False for local builds and explicitly disabled previews, regardless of individual page status. */
  allowIndexing: siteUrl.allowIndexing,
  locale: 'en_US',
  /** Public mailboxes (OVH, pdf-nova.com). Links to them go through websiteMailto() in src/lib/contact.ts. */
  contactEmail: 'contact@pdf-nova.com',
  supportEmail: 'support@pdf-nova.com',
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE || undefined,
  /** Max size for a single file in local (in-browser) tools. Browser memory is the practical limit. */
  localMaxFileMb: 500,
} as const;

export function absoluteUrl(pathname = '/'): string {
  if (/^https?:\/\//.test(pathname)) return pathname;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  // Under a base path the home page is /pdf-nova; Next.js redirects /pdf-nova/ there.
  return BASE_PATH && path === '/' ? siteConfig.url : `${siteConfig.url}${path}`;
}
