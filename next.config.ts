import type { NextConfig } from 'next';
import { normalizeBasePath } from './src/config/base-path';

const isProd = process.env.NODE_ENV === 'production';
const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/**
 * Content Security Policy. Static pages can't use per-request nonces without
 * giving up static generation (SEO/perf), so inline scripts are allowed but all
 * sources are same-origin only. 'wasm-unsafe-eval' is required by pdf.js image
 * decoders. Add analytics/AI origins here when they are introduced.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self' data:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "frame-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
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

const nextConfig: NextConfig = {
  // The Docker image runs the minimal standalone server (see Dockerfile); `npm start` stays as is.
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  basePath,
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
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
