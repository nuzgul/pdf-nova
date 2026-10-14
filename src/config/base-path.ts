/**
 * Optional URL prefix when the site lives in a folder of another domain (e.g. `/pdf-nova`).
 * Empty = domain root. Set NEXT_PUBLIC_BASE_PATH at build time; Next.js applies it to
 * links, the router and redirects, so only hand-built URLs (fetch, workers, assets) need `withBasePath`.
 */
export function normalizeBasePath(value?: string): string {
  const path = value?.trim().replace(/\/+$/, '') ?? '';
  if (path && !/^(\/[A-Za-z0-9._~-]+)+$/.test(path))
    throw new Error('NEXT_PUBLIC_BASE_PATH must look like /pdf-nova (letters, digits, . _ ~ - and / only).');
  return path;
}

// Direct env reference so Next.js inlines it into client bundles and workers.
export const BASE_PATH = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/** `/vendor/x` → `/pdf-nova/vendor/x`. Use for root-relative URLs that Next.js does not rewrite. */
export function withBasePath(path: string): string {
  return BASE_PATH + path;
}

/**
 * Base URL of a public/vendor folder, versioned by the lockfile so it can be cached as immutable:
 * `tessdata` → `/vendor/tessdata/v/<version>` (next.config rewrites it back to /vendor/tessdata).
 */
export function vendorPath(dir: string): string {
  return withBasePath(`/vendor/${dir}/v/${process.env.VENDOR_VERSION ?? 'dev'}`);
}

/** `/pdf-nova/merge-pdf` → `/merge-pdf` (for router.push, which adds the prefix itself). */
export function stripBasePath(pathname: string): string {
  if (!BASE_PATH) return pathname;
  if (pathname === BASE_PATH) return '/';
  return pathname.startsWith(`${BASE_PATH}/`) ? pathname.slice(BASE_PATH.length) : pathname;
}
