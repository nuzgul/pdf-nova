import { NextResponse, type NextRequest } from 'next/server';
import { isAdminLocale } from '@/features/admin/locales';
import { DEFAULT_LOCALE, isLocale, LANG_COOKIE, localizePath, pickLocale, type Locale } from '@/i18n/config';
import { GUEST_KEY_MAX_AGE, GUEST_TICKET_PATH, guestKeyCookie } from '@/lib/support-guest-key';

// Never sent to the browser language: admin pages (their own switch links to /admin for English) and the legal
// pages (the English text is the binding version, and the Android app links /privacy|/terms for English on purpose).
const NO_LANGUAGE_REDIRECT = /^\/(admin|privacy|terms|delete-account)(\/|$)/;
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|headless/i;

/**
 * The language a person opening an unprefixed (English) URL should see: their saved choice (LANG_COOKIE),
 * else their browser's language. Only full page loads by people: crawlers, prefetches and in-app (RSC)
 * navigations always get the URL as it is, so every URL stays crawlable and indexable once.
 */
function preferredLocale(request: NextRequest): Locale | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const h = request.headers;
  if (h.has('rsc') || h.has('next-router-prefetch') || h.get('purpose') === 'prefetch') return null;
  if (BOT.test(h.get('user-agent') ?? '')) return null;
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return pickLocale(h.get('accept-language'));
}

/**
 * Locale routing. Every page lives under `app/[lang]/`; English keeps its unprefixed URLs.
 * - `/en` and `/en/…` → 308 to the unprefixed URL (one canonical English URL).
 * - `/fr/…` (any other locale prefix) → served as is (shared and search links are never redirected).
 * - unprefixed URL opened by a person whose saved or browser language is another published locale →
 *   307 to that locale (temporary, so nothing is cached); see `preferredLocale`.
 *   Never for `/admin…` and the legal pages (`NO_LANGUAGE_REDIRECT`).
 * - anything else → rewritten internally to `/en/…` (the browser URL does not change).
 * Unknown prefixes such as `/xx/merge-pdf` become `/en/xx/merge-pdf`, which does not exist → 404.
 * - `/es|de|it/admin…` → 307 to the English `/admin…` (query kept): the admin dashboard is en/fr/ar only.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split('/')[1] ?? '';

  // A guest ticket link: keep its key in a cookie, not in the address bar (lib/support-guest-key.ts).
  const ticketRef = request.method === 'GET' && GUEST_TICKET_PATH.exec(pathname)?.[1];
  const guestKey = request.nextUrl.searchParams.get('key');
  if (ticketRef && guestKey) {
    const url = request.nextUrl.clone();
    url.searchParams.delete('key');
    const response = NextResponse.redirect(url, 303);
    response.cookies.set(guestKeyCookie(ticketRef), guestKey.slice(0, 200), {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: GUEST_KEY_MAX_AGE,
    });
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    return response;
  }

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

  const preferred = preferredLocale(request);
  if (preferred && preferred !== DEFAULT_LOCALE && !NO_LANGUAGE_REDIRECT.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(preferred, pathname);
    const response = NextResponse.redirect(url, 307);
    response.headers.set('Vary', 'Accept-Language, Cookie');
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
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
