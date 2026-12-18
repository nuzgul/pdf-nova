import 'server-only';
import type { ServerEnv } from '@/lib/env';
import { type SocialProviderId } from '@/lib/auth/providers';
import { createAppleSecretSource } from './apple-secret';

const MIN_SECRET_LENGTH = 32;

interface OAuthCredentials {
  clientId: string;
  /** Apple's secret is derived from its key and refreshed over time, so it is read through a function. */
  clientSecret: () => string;
}

export interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
}

export interface AuthSettings {
  secret: string;
  dbPath: string;
  /** Public origin, e.g. https://mwt-services.fr (no path). */
  origin: string;
  /** Deployment folder, e.g. /pdf-nova, or "" at the domain root. */
  basePath: string;
  /** Path of the auth API: `${basePath}/api/auth`. */
  authPath: string;
  secureCookies: boolean;
  /** Also accept http://localhost and 127.0.0.1 origins (only when the site itself is a local build). */
  allowLoopbackOrigins: boolean;
  providers: Partial<Record<SocialProviderId, OAuthCredentials>>;
  smtp?: SmtpSettings;
  /** False only when RATE_LIMIT_AUTH_PER_MINUTE=0 (tests, or a proxy that already limits): turns off every auth rate limit. */
  rateLimit: boolean;
}

export type AuthStatus =
  | { configured: true; settings: AuthSettings }
  | { configured: false; reason: 'missing-secret' | 'weak-secret' };

const DEFAULT_DB_PATH = './data/auth.sqlite';

function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

function resolveSmtp(env: ServerEnv): SmtpSettings | undefined {
  if (!env.SMTP_HOST || !env.SMTP_FROM) return undefined;
  const port = Number(env.SMTP_PORT ?? 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return undefined;
  const hasLogin = Boolean(env.SMTP_USER && env.SMTP_PASS);
  return {
    host: env.SMTP_HOST,
    port,
    // Port 465 is implicit TLS; the others upgrade with STARTTLS (required by the transport).
    secure: port === 465,
    ...(hasLogin ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : {}),
    from: env.SMTP_FROM,
  };
}

function resolveProviders(env: ServerEnv): AuthSettings['providers'] {
  const providers: AuthSettings['providers'] = {};
  const fixed = (id: string | undefined, secret: string | undefined): OAuthCredentials | undefined =>
    id && secret ? { clientId: id, clientSecret: () => secret } : undefined;

  const google = fixed(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET);
  if (google) providers.google = google;
  const microsoft = fixed(env.MICROSOFT_CLIENT_ID, env.MICROSOFT_CLIENT_SECRET);
  if (microsoft) providers.microsoft = microsoft;
  const facebook = fixed(env.FACEBOOK_CLIENT_ID, env.FACEBOOK_CLIENT_SECRET);
  if (facebook) providers.facebook = facebook;

  if (env.APPLE_CLIENT_ID) {
    if (env.APPLE_CLIENT_SECRET) {
      providers.apple = fixed(env.APPLE_CLIENT_ID, env.APPLE_CLIENT_SECRET);
    } else if (env.APPLE_TEAM_ID && env.APPLE_KEY_ID && env.APPLE_PRIVATE_KEY) {
      providers.apple = {
        clientId: env.APPLE_CLIENT_ID,
        clientSecret: createAppleSecretSource({
          clientId: env.APPLE_CLIENT_ID,
          teamId: env.APPLE_TEAM_ID,
          keyId: env.APPLE_KEY_ID,
          privateKey: env.APPLE_PRIVATE_KEY,
        }),
      };
    }
  }
  return providers;
}

/**
 * Turns environment settings into the account system's settings. Accounts are on only when a long
 * AUTH_SECRET is set; everything else (providers, mail) is optional and only enabled when complete.
 * `site` is the canonical site (origin + base path) from src/config/site.ts.
 */
export function resolveAuthSettings(env: ServerEnv, site: { url: string; basePath: string }): AuthStatus {
  if (!env.AUTH_SECRET) return { configured: false, reason: 'missing-secret' };
  if (env.AUTH_SECRET.length < MIN_SECRET_LENGTH) return { configured: false, reason: 'weak-secret' };

  const origin = new URL(site.url).origin;
  return {
    configured: true,
    settings: {
      secret: env.AUTH_SECRET,
      dbPath: env.AUTH_DB_PATH ?? DEFAULT_DB_PATH,
      origin,
      basePath: site.basePath,
      authPath: `${site.basePath}/api/auth`,
      secureCookies: origin.startsWith('https:'),
      allowLoopbackOrigins: isLoopbackHost(new URL(origin).hostname),
      providers: resolveProviders(env),
      smtp: resolveSmtp(env),
      rateLimit: env.RATE_LIMIT_AUTH_PER_MINUTE !== '0',
    },
  };
}

/**
 * Origins allowed to make state-changing requests (Better Auth's CSRF/origin check). `ownOnly` leaves out the
 * providers that post back to Better Auth's own handler: the site's other routes accept only the site itself.
 */
export function trustedOriginsFor(settings: AuthSettings, request?: Request, ownOnly = false): string[] {
  const origins = [settings.origin];
  if (settings.providers.apple && !ownOnly) origins.push('https://appleid.apple.com'); // Apple posts the sign-in result back.
  if (settings.allowLoopbackOrigins && request) {
    // A local production build on another port (e.g. the end-to-end tests) still has to work.
    try {
      const own = new URL(request.url);
      if (isLoopbackHost(own.hostname)) origins.push(own.origin);
    } catch {
      /* ignore an unparseable URL */
    }
  }
  return origins;
}

const insideBasePath = (pathname: string, basePath: string) =>
  basePath === '' || pathname === basePath || pathname.startsWith(`${basePath}/`);

/**
 * Whether a callback / redirect target of an auth request stays inside THIS app. An origin is not
 * enough: the site shares `mwt-services.fr` with other apps, and a reset link that redirects to
 * `/other-app/?token=…` hands the token to them. So the target must be a root-relative path (or an
 * absolute URL of our own origin) that, once dot segments are resolved, is the base path or below it.
 * Backslashes, whitespace/control characters, `//`, encoded dots/slashes/percent/control characters in the path and
 * anything that is not a string are refused outright. Empty values mean "no target" and are the caller's business.
 */
export function isAppRedirect(value: unknown, settings: Pick<AuthSettings, 'origin' | 'basePath'>): boolean {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return false;
  if (/[\x00-\x20\x7f-\x9f\\]/.test(value)) return false;
  const relative = value.startsWith(`${settings.origin}/`) ? value.slice(settings.origin.length) : value;
  if (!relative.startsWith('/') || relative.startsWith('//')) return false;
  // `%2e` (dot), `%2f` (slash), `%5c` (backslash), `%25` (percent), control characters: decoded further down the
  // line they turn into other paths. Other escapes (`%C3%A9`) are plain characters and stay allowed.
  if (/%(?:2[5ef]|5c|[01][0-9a-f]|7f|(?![0-9a-f]{2}))/i.test(relative.split(/[?#]/, 1)[0]!)) return false;
  try {
    const url = new URL(relative, settings.origin);
    return url.origin === settings.origin && insideBasePath(url.pathname, settings.basePath);
  } catch {
    return false;
  }
}

/**
 * The page of this app a redirect target leads to, written without the base path (`/account?x=1`), or null when it
 * is not one of this app's pages. The sign-in page takes it as `?next=`.
 */
export function appPathOf(
  target: string,
  settings: Pick<AuthSettings, 'origin' | 'basePath'>,
): string | null {
  if (!isAppRedirect(target, settings)) return null;
  const relative = target.startsWith(`${settings.origin}/`) ? target.slice(settings.origin.length) : target;
  const { basePath } = settings;
  return basePath && relative.startsWith(basePath) ? relative.slice(basePath.length) || '/' : relative;
}

/**
 * True when a request names, as its Referer, a page of ANOTHER app on our own origin (or a Referer
 * that cannot be read). Browsers send the full Referer on same-origin requests, so a script running on
 * `/other-app/` that calls our API with the user's cookie is recognised here. A missing Referer or one
 * from another origin says nothing: the Origin check decides those. Best effort only — a script on a
 * sibling path can drop the header (`referrerPolicy: 'no-referrer'`); the real fix is a subdomain.
 */
export function refererOutsideApp(
  referer: string | null | undefined,
  settings: Pick<AuthSettings, 'origin' | 'basePath'>,
): boolean {
  if (!referer) return false;
  try {
    const url = new URL(referer);
    return url.origin === settings.origin && !insideBasePath(url.pathname, settings.basePath);
  } catch {
    return true;
  }
}

/** Browser-safe summary for pages: which sign-in methods exist. Never contains secrets. */
export function publicAuthInfo(status: AuthStatus): {
  configured: boolean;
  providers: SocialProviderId[];
  canSendEmail: boolean;
} {
  if (!status.configured) return { configured: false, providers: [], canSendEmail: false };
  return {
    configured: true,
    providers: Object.keys(status.settings.providers) as SocialProviderId[],
    canSendEmail: Boolean(status.settings.smtp),
  };
}
