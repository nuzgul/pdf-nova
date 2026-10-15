import { LOCALES } from '@/i18n/config';

/** Where to send someone after signing in when `next` is missing or unsafe (English; callers pass `localizePath(locale, '/account')`). */
const DEFAULT_NEXT = '/account';

/** Pages that must not be the destination of a sign-in (they would bounce straight back), in every language: `/sign-in`, `/fr/sign-in`. */
const AUTH_PAGES = new RegExp(
  `^/(?:(?:${LOCALES.join('|')})/)?(?:sign-in|sign-up|forgot-password|reset-password)(?:[/?#]|$)`,
);

/**
 * Validates the `?next=` parameter of the sign-in pages. Only same-site, root-relative page paths
 * (without the deployment's base path) are accepted, which rules out open redirects such as
 * `//evil.example`, `/\evil.example`, `https://evil.example`, `javascript:…` and encoded variants.
 * Returns the normalized path, or `fallback`.
 */
export function safeNextPath(next: string | null | undefined, fallback: string = DEFAULT_NEXT): string {
  if (typeof next !== 'string' || next.length === 0 || next.length > 512) return fallback;
  // Control characters, whitespace and backslashes are treated as path separators by some browsers.
  if (/[\u0000- \u007f\\]/.test(next)) return fallback;
  if (!next.startsWith('/') || next.startsWith('//')) return fallback;
  let url: URL;
  try {
    url = new URL(next, 'http://next.invalid');
  } catch {
    return fallback;
  }
  if (url.origin !== 'http://next.invalid') return fallback;
  const path = url.pathname + url.search + url.hash;
  // Dot segments or an encoded `//` must not turn a safe-looking path into a protocol-relative URL.
  if (!path.startsWith('/') || path.startsWith('//') || /^\/api(?:[/?#]|$)/.test(path)) return fallback;
  if (AUTH_PAGES.test(path)) return fallback;
  return path;
}
