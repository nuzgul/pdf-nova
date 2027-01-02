import 'server-only';
import { isIP } from 'node:net';
import { getServerEnv } from '@/lib/env';
import { recordSecurityEvent } from '@/services/security/events';
import { ApiError } from './errors';

/**
 * Per-client request limits for the routes that cost server time or money: one-minute windows,
 * counted as soon as a request arrives (before its upload is read), whatever its outcome.
 *
 * The client is the LAST X-Forwarded-For entry. The reverse proxy (Apache, Caddy) appends the
 * address it saw; earlier entries come from the client and are ignored. The app only listens on
 * 127.0.0.1 behind that proxy. Without the header (local runs) Next.js fills in the socket address.
 * IPv6 clients are grouped by /64, the block one household or server usually gets.
 *
 * ponytail: counters live in this process's memory, so they reset on restart and are per instance.
 * A full table (50k live clients) refuses new clients until windows expire. Fine for the single app container; move them to Redis (or the proxy) before running several.
 */
export type RateLimitBucket =
  'convert' | 'ai' | 'auth' | 'admin' | 'billing' | 'support' | 'ads' | 'analytics';

/**
 * `auth` is the coarse per-IP cap on /api/auth; Better Auth adds finer per-endpoint limits (sign-in, sign-up…).
 * `support` covers every /api/support call; new tickets have a stricter 10-minute limit (services/support/request.ts).
 */
const DEFAULT_PER_MINUTE: Record<RateLimitBucket, number> = {
  convert: 6,
  ai: 30,
  auth: 120,
  admin: 120,
  billing: 20,
  support: 30,
  // Ad slot telemetry (/api/ads/event): a few events per slot per page view.
  ads: 60,
  // Analytics beacons (/api/analytics): one per page view and one per finished tool run.
  analytics: 120,
};
const WINDOW_MS = 60_000;
/** Bounds memory when very many addresses arrive within one minute (when full of live windows, new clients are refused). */
const MAX_CLIENTS = 50_000;

const windows = new Map<string, { count: number; resetAt: number }>();

function perMinute(bucket: RateLimitBucket): number {
  const env = getServerEnv();
  const raw =
    bucket === 'convert'
      ? env.RATE_LIMIT_CONVERT_PER_MINUTE
      : bucket === 'ai'
        ? env.RATE_LIMIT_AI_PER_MINUTE
        : bucket === 'auth'
          ? env.RATE_LIMIT_AUTH_PER_MINUTE
          : undefined;
  const value = Number(raw);
  return raw !== undefined && Number.isInteger(value) && value >= 0 ? value : DEFAULT_PER_MINUTE[bucket];
}

/** The client IP the proxy reported (last X-Forwarded-For hop, IPv4-mapped IPv6 unwrapped), or null. */
export function clientIp(request: Pick<Request, 'headers'>): string | null {
  const last = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? '';
  const ip = last.replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, '');
  return isIP(ip) ? ip : null;
}

/** The client address the proxy reported; IPv6 as its /64 prefix, anything unparseable as "unknown". */
export function clientAddress(request: Request): string {
  const ip = clientIp(request);
  return ip ? addressOf(ip) : 'unknown';
}

/** An IP as one client: IPv4 itself, IPv6 its /64 prefix ("2001:db8:0:1::/64"), the block one line or phone gets. */
export function addressOf(ip: string): string {
  if (isIP(ip) !== 6) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups =
    tail === undefined
      ? left
      : [...left, ...Array<string>(8 - left.length - right.length).fill('0'), ...right];
  return `${groups
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ''))
    .join(':')}::/64`;
}

/** Counts this request for its client; throws RATE_LIMITED (429 + Retry-After) once the minute's allowance is used. */
export function assertRateLimit(request: Request, bucket: RateLimitBucket, now = Date.now()): void {
  countHit(`${bucket} ${clientAddress(request)}`, bucket, now);
}

/**
 * The same allowance per signed-in account, whatever address it comes from: one account spread over many
 * addresses (shared, stolen or scripted) is still limited.
 */
export function assertAccountRateLimit(userId: string, bucket: RateLimitBucket, now = Date.now()): void {
  countHit(`${bucket} user:${userId}`, bucket, now);
}

function countHit(key: string, bucket: RateLimitBucket, now: number): void {
  const limit = perMinute(bucket);
  if (limit === 0) return;
  let window = windows.get(key);
  if (!window || window.resetAt <= now) {
    // Every window lasts one minute, so insertion order is expiry order: expired ones are at the front.
    for (const [oldKey, old] of windows) {
      if (old.resetAt > now) break;
      windows.delete(oldKey);
    }
    if (windows.size >= MAX_CLIENTS) {
      // Full of live windows: refuse NEW clients rather than evict a live counter (a flood of throw-away
      // addresses must not reset anyone's limit). Clients already counted keep working.
      recordSecurityEvent('rate_limited');
      throw rateLimited(Math.ceil((windows.values().next().value!.resetAt - now) / 1000));
    }
    window = { count: 0, resetAt: now + WINDOW_MS };
    windows.delete(key);
    windows.set(key, window);
  }
  if (window.count < limit) {
    window.count++;
    return;
  }
  const seconds = Math.ceil((window.resetAt - now) / 1000);
  // Once per client and window, so a flood counts as one event rather than thousands.
  if (window.count++ === limit) recordSecurityEvent('rate_limited');
  throw rateLimited(seconds);
}

const rateLimited = (seconds: number) =>
  new ApiError(
    'RATE_LIMITED',
    'api.rateLimited',
    { count: seconds },
    { retryAfter: seconds },
    { 'Retry-After': String(seconds) },
  );
