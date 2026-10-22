import 'server-only';
import { ApiError } from '@/services/api/errors';
import { assertRateLimit, clientAddress, clientIp } from '@/services/api/rate-limit';
import { CLIENT_IP_HEADER } from './auth';
import { getAuth, getAuthStatus } from './instance';
import { LIMIT_COOKIE, LIMIT_TICKET_TTL_MS, signLimitTicket } from './limit-ticket';
import { authRequestState, type AuthRequestState } from './request-context';
import { signInAddressFailures, signInThrottle } from './signin-throttle';
import { recordSecurityEvent } from '../security/events';
import { verifyCaptcha } from '../security/turnstile';

/** Auth requests are tiny JSON or form bodies; anything bigger is refused before it is buffered. */
export const MAX_AUTH_BODY_BYTES = 16 * 1024;

/** The request body, read once and capped at `maxBytes` (also when the size is not announced, e.g. chunked). */
export async function readBoundedBody(
  request: Request,
  maxBytes = MAX_AUTH_BODY_BYTES,
): Promise<Uint8Array | undefined> {
  if (request.method === 'GET' || request.method === 'HEAD' || !request.body) return undefined;
  const tooLarge = () => new ApiError('PAYLOAD_TOO_LARGE', 'api.requestTooLarge');
  if (Number(request.headers.get('content-length') ?? 0) > maxBytes) throw tooLarge();
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

/** A small JSON body (capped like `readBoundedBody`), or null when there is none or it is not JSON. */
export async function readJsonBody(request: Request, maxBytes?: number): Promise<unknown> {
  const body = await readBoundedBody(request, maxBytes);
  try {
    return body ? JSON.parse(new TextDecoder().decode(body)) : null;
  } catch {
    return null;
  }
}

/** The header the account forms send the Turnstile token in. */
const CAPTCHA_HEADER = 'x-captcha-response';
/** From this many recent failed sign-ins (for the email or from the address), signing in needs the bot check. */
const CAPTCHA_AFTER_FAILURES = 3;
/** Auth endpoints that always need the bot check (when Turnstile is configured), with their Turnstile action. */
const CAPTCHA_ACTIONS: Record<string, string> = {
  '/sign-up/email': 'signup',
  '/request-password-reset': 'password_reset',
  '/send-verification-email': 'verify_email',
};

/**
 * The Turnstile action a POST to this auth endpoint needs a token for, or null when it needs none. A sign-in
 * needs it after a few recent failures, or when its failures could not be counted (`untracked`: the throttle
 * table is full), so filling the table buys a bot check, not a lockout.
 */
export function captchaActionFor(
  path: string,
  recentSignInFailures: number,
  untracked = false,
): string | null {
  if (path === '/sign-in/email')
    return untracked || recentSignInFailures >= CAPTCHA_AFTER_FAILURES ? 'signin' : null;
  return CAPTCHA_ACTIONS[path] ?? null;
}

/**
 * The email in a sign-in request body, or null when it is not JSON with a plausible address. Decoded like
 * Better Auth decodes it (UTF-8, byte-order mark dropped): any difference between what the throttle reads and
 * what Better Auth reads is a way to sign in without being counted.
 */
function emailFromBody(body: Uint8Array | undefined): string | null {
  if (!body) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(body)) as { email?: unknown };
    return typeof parsed.email === 'string' && parsed.email.length <= 320 ? parsed.email : null;
  } catch {
    return null;
  }
}

/** Exactly `application/json` (parameters such as a charset allowed). Better Auth accepts more; the throttle does not. */
const isJsonRequest = (request: Request) =>
  (request.headers.get('content-type') ?? '').split(';', 1)[0]!.trim().toLowerCase() === 'application/json';

function json(status: number, body: Record<string, unknown>, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

function withExtraCookie(response: Response, cookie: string): Response {
  // Redirect responses have immutable headers, so rebuild the response.
  const headers = new Headers(response.headers);
  headers.append('set-cookie', cookie);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/**
 * Next.js removes the deployment folder (basePath) from `request.url` before a Route Handler sees it, but
 * Better Auth routes on the full path it was configured with (`/pdf-nova/api/auth/...`). This puts the
 * folder back, so the same code works at the domain root and under /pdf-nova.
 */
export function withBasePathInUrl(requestUrl: string, basePath: string, authPath: string): string {
  const url = new URL(requestUrl);
  if (basePath && !url.pathname.startsWith(`${authPath}/`) && url.pathname !== authPath) {
    url.pathname = basePath + url.pathname;
  }
  return url.toString();
}

/**
 * Entry point of /api/auth/*. Wraps Better Auth with what only the site can know:
 *  - per-IP request cap (our limiter, same style as the conversion routes);
 *  - the client address, taken from the last X-Forwarded-For hop and passed in a header Better Auth trusts,
 *    so its rate limits cannot be dodged with a forged header;
 *  - per-email failed sign-in throttling (sign-in is JSON-only so the email can always be read);
 *  - the short-lived cookie that lets someone refused by the session limit sign out an old session.
 */
export async function handleAuthRequest(request: Request): Promise<Response> {
  const status = getAuthStatus();
  const auth = status.configured ? await getAuth() : null;
  if (!status.configured || !auth) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  const { settings } = status;
  assertRateLimit(request, 'auth');

  const authUrl = withBasePathInUrl(request.url, settings.basePath, settings.authPath);
  const route = new URL(authUrl).pathname.slice(settings.authPath.length);
  const isSignIn = request.method === 'POST' && route === '/sign-in/email';
  // The per-email throttle must see the email of EVERY sign-in. It reads JSON only, so sign-in accepts
  // nothing else (form posts, other types) and a body without a readable email is refused, never passed on.
  if (isSignIn && !isJsonRequest(request))
    return json(415, { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Send the sign-in as JSON.' });
  const body = await readBoundedBody(request);
  const email = isSignIn ? emailFromBody(body) : null;
  if (isSignIn && !email)
    return json(400, { code: 'INVALID_EMAIL', message: 'Enter a valid email address.' });
  const ip = clientIp(request);
  // Per-address failures: IPv6 by /64 (one host can hold a whole /64), none counted without an address.
  const address = ip ? clientAddress(request) : null;
  if (email) {
    const wait = signInThrottle.retryAfter(email);
    if (wait > 0) {
      recordSecurityEvent('signin_locked');
      return json(
        429,
        { code: 'TOO_MANY_ATTEMPTS', message: 'Too many sign-in attempts. Please try again later.' },
        { 'Retry-After': String(wait) },
      );
    }
  }
  // Bot check (Turnstile, when configured). Cloudflare being unreachable lets the request through.
  const captchaAction =
    request.method === 'POST'
      ? captchaActionFor(
          route,
          email
            ? Math.max(signInThrottle.failures(email), address ? signInAddressFailures.failures(address) : 0)
            : 0,
          !!email &&
            (signInThrottle.untracked(email) || (!!address && signInAddressFailures.untracked(address))),
        )
      : null;
  if (captchaAction) {
    const result = await verifyCaptcha(request.headers.get(CAPTCHA_HEADER), { action: captchaAction, ip });
    if (result === 'missing')
      return json(400, { code: 'CAPTCHA_REQUIRED', message: 'Complete the security check, then try again.' });
    if (result === 'invalid')
      return json(403, { code: 'CAPTCHA_FAILED', message: 'The security check failed. Please try again.' });
  }

  const headers = new Headers(request.headers);
  headers.delete(CLIENT_IP_HEADER); // never trust a client-supplied value
  if (ip) headers.set(CLIENT_IP_HEADER, ip);
  const forwarded = new Request(authUrl, {
    method: request.method,
    headers,
    body: body as BodyInit | undefined,
    redirect: 'manual',
  });

  const state: AuthRequestState = {};
  let response = await authRequestState.run(state, () => auth.handler(forwarded));

  if (email) {
    // Wrong credentials count against the address; a correct password (even if the session limit then
    // refused the sign-in) resets it. Rate-limit answers say nothing about the password either way.
    if (response.ok || state.limitedUserId) signInThrottle.recordSuccess(email);
    else if (response.status !== 429) {
      signInThrottle.recordFailure(email);
      if (address) signInAddressFailures.recordFailure(address);
      recordSecurityEvent('signin_failed');
    }
  }

  if (state.limitedUserId) {
    const ticket = signLimitTicket(settings.secret, state.limitedUserId);
    response = withExtraCookie(
      response,
      [
        `${LIMIT_COOKIE}=${ticket}`,
        `Max-Age=${LIMIT_TICKET_TTL_MS / 1000}`,
        `Path=${settings.basePath}/api/account/session-limit`,
        'HttpOnly',
        'SameSite=Lax',
        ...(settings.secureCookies ? ['Secure'] : []),
      ].join('; '),
    );
  }
  return response;
}
