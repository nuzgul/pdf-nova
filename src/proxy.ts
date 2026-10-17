import { NextResponse, type NextRequest } from 'next/server';
import { isAdminLocale } from '@/features/admin/locales';
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';

/**
 * Locale routing. Every page lives under `app/[lang]/`; English keeps its unprefixed URLs.
 * - `/en` and `/en/…` → 308 to the unprefixed URL (one canonical English URL).
 * - `/fr/…` (any other locale prefix) → served as is.
 * - anything else → rewritten internally to `/en/…` (the browser URL does not change).
 * No Accept-Language or cookie redirects: crawlers and people see each URL as it is.
 * Unknown prefixes such as `/xx/merge-pdf` become `/en/xx/merge-pdf`, which does not exist → 404.
 * - `/es|de|it/admin…` → 307 to the English `/admin…` (query kept): the admin dashboard is en/fr/ar only.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split('/')[1] ?? '';

  if (first === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || '/';
    return NextResponse.redirect(url, 308);
  }
  if (isLocale(first)) {
    const rest = pathname.slice(first.length + 1);
    if (!isAdminLocale(first) && /^\/admin(\/|$)/.test(rest)) {
      const url = request.nextUrl.clone();
      url.pathname = rest;
      return NextResponse.redirect(url, 307);
    }
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip API routes, Next internals and any path with a file extension
  // (sitemap.xml, robots.txt, icons, /og/*.png, /tools-index/*.json, public/ assets).
  // '/' is listed on its own so the home page under a base path (/pdf-nova, no trailing slash) matches too.
  matcher: ['/', '/((?!api/|_next/|.*\\.[A-Za-z0-9]+$).*)'],
};
