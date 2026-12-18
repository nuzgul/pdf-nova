/**
 * Google AdSense (docs/ADVERTISING.md). Plain data so next.config.ts can build the CSP from it; server code reads
 * the publisher id through src/lib/env.ts. Client code may import the placement list and types.
 */

/** Where the site can show an ad unit. Each one gets its own AdSense ad unit (slot id) in the admin. */
export const AD_PLACEMENTS = ['tool-below', 'tools-directory', 'home-mid', 'article'] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];

export const AD_STATUSES = ['requested', 'filled', 'unfilled'] as const;
export type AdStatus = (typeof AD_STATUSES)[number];

/** What GET /api/ads/config answers: placement → ad unit id, or { client: null } (no ads for this visitor). */
export type AdsConfig =
  { client: string; placements: Partial<Record<AdPlacement, string>> } | { client: null };

const PUBLISHER = /^ca-pub-\d{16}$/;

/** The AdSense publisher id ("ca-pub-" + 16 digits) when it is set and well-formed, else null. */
export function adsensePublisherId(value: string | undefined): string | null {
  const id = value?.trim() ?? '';
  return PUBLISHER.test(id) ? id : null;
}

type Directive = 'script-src' | 'style-src' | 'img-src' | 'font-src' | 'frame-src' | 'connect-src';

/**
 * CSP additions when a publisher id is set at build time. Google documents only a nonce-based strict CSP for
 * AdSense (support.google.com/adsense/answer/16283098, "the domains that the AdSense ad code uses change over
 * time"); static pages can't carry per-request nonces, so this is the host list the ad code, its traffic-quality
 * checks and the Funding Choices consent message (Google's CMP) are known to use. Check the browser console for
 * CSP reports on the first real ad requests and add any new host here.
 */
export const ADSENSE_CSP: Record<Directive, string[]> = {
  'script-src': [
    'https://pagead2.googlesyndication.com',
    'https://*.googlesyndication.com',
    'https://adservice.google.com',
    'https://*.google.com',
    'https://*.gstatic.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
    'https://fundingchoicesmessages.google.com',
  ],
  // The consent message's styles and fonts.
  'style-src': ['https://fonts.googleapis.com'],
  'font-src': ['https://fonts.gstatic.com'],
  // Ad creatives come from many advertiser CDNs.
  'img-src': ['https:'],
  'frame-src': [
    'https://googleads.g.doubleclick.net',
    'https://tpc.googlesyndication.com',
    'https://*.googlesyndication.com',
    'https://*.google.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
    'https://fundingchoicesmessages.google.com',
  ],
  'connect-src': [
    'https://pagead2.googlesyndication.com',
    'https://*.googlesyndication.com',
    'https://*.google.com',
    'https://*.gstatic.com',
    'https://*.doubleclick.net',
    'https://*.adtrafficquality.google',
    'https://fundingchoicesmessages.google.com',
  ],
};
