import 'server-only';
import { siteConfig } from '@/config/site';
import { getServerEnv } from '@/lib/env';
import { recordSecurityEvent } from './events';

/**
 * Cloudflare Turnstile, checked on the server (docs/SECURITY.md). The browser widget only produces a one-time
 * token; this module asks Cloudflare whether it is valid, was made for this site (hostname) and for this form
 * (action). Off unless both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set.
 *
 * Outcomes:
 * - 'ok'          valid token.
 * - 'missing'     no token sent (widget blocked or not solved): the caller refuses with a clear message.
 * - 'invalid'     Cloudflare rejected it, or the hostname/action do not match: refused.
 * - 'unavailable' Cloudflare could not be asked (network error, timeout, 5xx). Callers let the request through
 *                 so an outage at Cloudflare never locks people out; rate limits and mail caps still apply.
 */
export type CaptchaResult = 'ok' | 'missing' | 'invalid' | 'unavailable';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 8_000;
/** Turnstile tokens are at most 2048 characters. */
const MAX_TOKEN_LENGTH = 2048;

export function captchaSiteKey(): string | null {
  const env = getServerEnv();
  return env.TURNSTILE_SITE_KEY && env.TURNSTILE_SECRET_KEY ? env.TURNSTILE_SITE_KEY : null;
}

export function captchaEnabled(): boolean {
  return captchaSiteKey() !== null;
}

/** Hostname the token must have been solved on: the public site's (localhost for local builds). */
function expectedHostname(): string {
  try {
    return new URL(siteConfig.url).hostname;
  } catch {
    return 'localhost';
  }
}

interface SiteverifyResponse {
  success?: boolean;
  hostname?: string;
  action?: string;
  'error-codes'?: string[];
}

export async function verifyCaptcha(
  token: string | null | undefined,
  { action, ip, fetchImpl = fetch }: { action: string; ip?: string | null; fetchImpl?: typeof fetch },
): Promise<CaptchaResult> {
  const secret = getServerEnv().TURNSTILE_SECRET_KEY;
  if (!secret || !captchaEnabled()) return 'ok';
  const value = typeof token === 'string' ? token.trim() : '';
  if (!value) return record('missing');
  if (value.length > MAX_TOKEN_LENGTH) return record('invalid');

  const body = new URLSearchParams({ secret, response: value });
  if (ip) body.set('remoteip', ip);
  let data: SiteverifyResponse;
  try {
    const res = await fetchImpl(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status >= 500) return record('unavailable');
    data = (await res.json()) as SiteverifyResponse;
  } catch {
    return record('unavailable');
  }
  if (data.success !== true) {
    // Cloudflare's own failure (not the visitor's): treat like an outage.
    if (data['error-codes']?.includes('internal-error')) return record('unavailable');
    return record('invalid');
  }
  const host = expectedHostname();
  // Local builds use Cloudflare's test keys, which report "example.com".
  const testKeys = host === 'localhost' && data.hostname === 'example.com';
  const hostOk = data.hostname === host || testKeys;
  // Our widget always sets an action, so a token without one (or for another form) is refused; Cloudflare's
  // test keys report none.
  if (!hostOk || (data.action !== action && !(testKeys && !data.action))) return record('invalid');
  return 'ok';
}

function record(result: Exclude<CaptchaResult, 'ok'>): CaptchaResult {
  recordSecurityEvent(result === 'unavailable' ? 'captcha_unavailable' : 'captcha_failed');
  return result;
}
