/**
 * Global site configuration. Brand strings live here so a rename is one edit.
 *
 * NOTE: Stitch screens use the wordmark "PDF NOW". The product brief also says
 * "PDF NOVA" — confirm the final brand and change `name` / `legalName` here.
 */
export const siteConfig = {
  name: 'PDF NOW',
  legalName: 'PDF NOW',
  shortDescription: 'Free online PDF tools that run in your browser',
  description:
    'Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.',
  /**
   * Canonical origin. Must be set in production via NEXT_PUBLIC_SITE_URL
   * (e.g. https://www.example.com — no trailing slash).
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  locale: 'en_US',
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE || undefined,
  /** Max size for a single file in local (in-browser) tools. Browser memory is the practical limit. */
  localMaxFileMb: 500,
} as const;

export function absoluteUrl(pathname = '/'): string {
  if (/^https?:\/\//.test(pathname)) return pathname;
  return `${siteConfig.url}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}
