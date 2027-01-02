import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NextConfig } from 'next';
import { normalizeBasePath } from './src/config/base-path';
import { configuredDrives, driveCspSources, needsPopupOpener } from './src/config/cloud-drives';
import { ADSENSE_CSP, adsensePublisherId } from './src/config/ads';

const isProd = process.env.NODE_ENV === 'production';
const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/** Cloud drives configured for this build (docs/CLOUD_DRIVES.md): each adds only the origins its SDK needs. */
const drives = configuredDrives(process.env);
const driveSources: Partial<Record<string, string[]>> = driveCspSources(drives);
/** Google AdSense (docs/ADVERTISING.md): its origins are added only when the publisher id is set for the build. */
const adSources: Partial<Record<string, string[]>> = adsensePublisherId(process.env.ADSENSE_PUBLISHER_ID)
  ? ADSENSE_CSP
  : {};
/** Cloudflare Turnstile (docs/SECURITY.md): its script and iframe origin, only when the site key is set for the build. */
const captchaSources: Partial<Record<string, string[]>> = process.env.TURNSTILE_SITE_KEY?.trim()
  ? {
      'script-src': ['https://challenges.cloudflare.com'],
      'frame-src': ['https://challenges.cloudflare.com'],
    }
  : {};
const directive = (name: string, base: string) =>
  [
    ...new Set([
      name,
      base,
      ...(driveSources[name] ?? []),
      ...(adSources[name] ?? []),
      ...(captchaSources[name] ?? []),
    ]),
  ].join(' ');

/**
 * Content Security Policy. Static pages can't use per-request nonces without
 * giving up static generation (SEO/perf), so inline scripts are allowed but all
 * sources are same-origin only, plus the exact origins of configured cloud drives
 * (src/config/cloud-drives.ts). 'wasm-unsafe-eval' is required by pdf.js image
 * decoders. Add analytics/AI origins here when they are introduced.
 */
const csp = [
  "default-src 'self'",
  directive('script-src', "'self' 'unsafe-inline' 'wasm-unsafe-eval'"),
  directive('style-src', "'self' 'unsafe-inline'"),
  directive('img-src', "'self' blob: data:"),
  directive('font-src', "'self' data:"),
  directive('connect-src', "'self' blob: data:"),
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  // youtube-nocookie.com: tool tutorial videos, framed only after the visitor presses play (ToolVideo).
  directive('frame-src', "'self' blob: https://www.youtube-nocookie.com"),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  directive('form-action', "'self'"),
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  // Google's and Dropbox's pickers need the link to the pop-up they open (see needsPopupOpener).
  {
    key: 'Cross-Origin-Opener-Policy',
    value: needsPopupOpener(drives) ? 'same-origin-allow-popups' : 'same-origin',
  },
  // Camera is used by Scan to PDF only; everything else is denied.
  { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()' },
  ...(isProd
    ? [
        { key: 'Content-Security-Policy', value: csp },
        // In a folder of a shared domain the app doesn't control its subdomains (e.g. www without a certificate),
        // so no includeSubDomains. Sending this also clears the flag in browsers that got it earlier.
        {
          key: 'Strict-Transport-Security',
          value: basePath ? 'max-age=63072000' : 'max-age=63072000; includeSubDomains',
        },
      ]
    : []),
];

/**
 * public/vendor is copied from npm packages (scripts/copy-vendor-assets.mjs), so its content only changes with
 * the lockfile. Client code requests it under /vendor/<dir>/v/<this>/… (see vendorPath), which lets browsers
 * keep it for a year and still fetch new files after a dependency update.
 */
const vendorVersion = (() => {
  try {
    return createHash('sha256').update(readFileSync('package-lock.json')).digest('hex').slice(0, 10);
  } catch {
    return 'dev'; // standalone runtime: the value was already inlined into the client code at build time
  }
})();

/** Non-hashed public files: fresh for a day, then served from cache while revalidating for a month. */
const revalidatingCache = [
  { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' },
];

const nextConfig: NextConfig = {
  // The Docker image runs the minimal standalone server (see Dockerfile); `npm start` stays as is.
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  basePath,
  // Content & SEO regenerates pages at runtime (ISR). The production container is read-only (only /tmp is
  // writable), so regenerated pages live in memory only; after a restart the first request regenerates them.
  experimental: { isrFlushToDisk: false },
  cacheMaxMemorySize: 256 * 1024 * 1024,
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    // The qpdf WASM glue (Protect/Unlock) requires `fs`/`path` only when running under Node.
    resolveAlias: {
      fs: { browser: './src/lib/empty-module.ts' },
      path: { browser: './src/lib/empty-module.ts' },
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  env: { VENDOR_VERSION: vendorVersion },
  // The Resume, Invoice & Report Maker was split into two tools (2026-11-24); reports live in Create PDF.
  async redirects() {
    return [
      { source: '/resume-invoice-report-maker', destination: '/resume-builder', permanent: true },
      {
        source: '/:lang(fr|es|de|it|ar)/resume-invoice-report-maker',
        destination: '/:lang/resume-builder',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [{ source: '/vendor/:dir/v/:version/:path*', destination: '/vendor/:dir/:path*' }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/:dir(images|fonts|videos)/:path*', headers: revalidatingCache },
      { source: '/icon-:size(\\d+).png', headers: revalidatingCache },
      // Social cards are rendered at build time; crawlers re-fetched them on every share (max-age=0).
      { source: '/og/:file*', headers: revalidatingCache },
      {
        source: '/vendor/:dir/v/:version/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
