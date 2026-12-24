import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST as aiPost } from '@/app/api/ai/route';
import { POST as translatePost } from '@/app/api/ai/translate/route';
import { POST as convertPost } from '@/app/api/convert/route';
import { ApiError } from './errors';
import { assertRateLimit, clientAddress } from './rate-limit';

const from = (forwardedFor?: string) =>
  new Request('http://localhost/api/convert', {
    method: 'POST',
    headers: forwardedFor ? { 'x-forwarded-for': forwardedFor } : {},
  });

/** The ApiError thrown by `run`, or undefined if the request was let through. */
function rejection(run: () => void): ApiError | undefined {
  try {
    run();
  } catch (error) {
    return error as ApiError;
  }
}

afterEach(() => vi.unstubAllEnvs());

describe('clientAddress', () => {
  it('trusts only the last X-Forwarded-For hop (the one the proxy appended)', () => {
    expect(clientAddress(from('203.0.113.9'))).toBe('203.0.113.9');
    expect(clientAddress(from('6.6.6.6, 10.0.0.1, 203.0.113.9'))).toBe('203.0.113.9');
  });

  it('groups IPv6 clients by /64 and unwraps IPv4-mapped addresses', () => {
    expect(clientAddress(from('2001:db8:1:2:aaaa::1'))).toBe('2001:db8:1:2::/64');
    expect(clientAddress(from('2001:0DB8:0001:0002:ffff:ffff:ffff:ffff'))).toBe('2001:db8:1:2::/64');
    expect(clientAddress(from('2001:db8::1'))).toBe('2001:db8:0:0::/64');
    expect(clientAddress(from('::1'))).toBe('0:0:0:0::/64');
    expect(clientAddress(from('::ffff:198.51.100.4'))).toBe('198.51.100.4');
  });

  it('puts a missing or unparseable address in one shared bucket', () => {
    expect(clientAddress(from())).toBe('unknown');
    expect(clientAddress(from('203.0.113.9, not-an-address'))).toBe('unknown');
    expect(clientAddress(from('203.0.113.9,'))).toBe('unknown');
  });
});

describe('assertRateLimit', () => {
  it('allows 6 conversions a minute, then refuses with Retry-After until the window ends', () => {
    const t = 1_000_000;
    for (let i = 0; i < 6; i++) assertRateLimit(from('203.0.113.1'), 'convert', t + i);
    const error = rejection(() => assertRateLimit(from('203.0.113.1'), 'convert', t + 15_000));
    expect(error).toBeInstanceOf(ApiError);
    expect(error?.code).toBe('RATE_LIMITED');
    expect(error?.status).toBe(429);
    expect(error?.headers).toEqual({ 'Retry-After': '45' });
    expect(error?.details).toEqual({ retryAfter: 45 });
    expect(error?.message).toBe('Too many requests from your connection. Please try again in 45 seconds.');
    expect(rejection(() => assertRateLimit(from('203.0.113.1'), 'convert', t + 59_500))?.message).toMatch(
      /in 1 second\.$/,
    );
    expect(rejection(() => assertRateLimit(from('203.0.113.1'), 'convert', t + 60_000))).toBeUndefined();
  });

  it('counts a client once however it fills the earlier X-Forwarded-For entries', () => {
    const t = 2_000_000;
    for (let i = 0; i < 6; i++) assertRateLimit(from(`10.0.0.${i}, 203.0.113.2`), 'convert', t);
    expect(rejection(() => assertRateLimit(from('203.0.113.2'), 'convert', t))?.code).toBe('RATE_LIMITED');
    expect(rejection(() => assertRateLimit(from('203.0.113.3'), 'convert', t))).toBeUndefined();
    expect(rejection(() => assertRateLimit(from('203.0.113.2'), 'ai', t))).toBeUndefined();
  });

  it('treats addresses in one IPv6 /64 as one client', () => {
    const t = 3_000_000;
    for (let i = 0; i < 6; i++) assertRateLimit(from(`2001:db8:5:6::${i + 1}`), 'convert', t);
    expect(rejection(() => assertRateLimit(from('2001:db8:5:6:ffff::9'), 'convert', t))?.code).toBe(
      'RATE_LIMITED',
    );
    expect(rejection(() => assertRateLimit(from('2001:db8:5:7::1'), 'convert', t))).toBeUndefined();
  });

  it('reads the limits from the environment: a number, 0 for none, the default otherwise', () => {
    const t = 4_000_000;
    vi.stubEnv('RATE_LIMIT_AI_PER_MINUTE', '2');
    assertRateLimit(from('203.0.113.4'), 'ai', t);
    assertRateLimit(from('203.0.113.4'), 'ai', t);
    expect(rejection(() => assertRateLimit(from('203.0.113.4'), 'ai', t))?.code).toBe('RATE_LIMITED');

    vi.stubEnv('RATE_LIMIT_CONVERT_PER_MINUTE', '0');
    for (let i = 0; i < 50; i++) assertRateLimit(from('203.0.113.5'), 'convert', t);

    vi.stubEnv('RATE_LIMIT_CONVERT_PER_MINUTE', 'lots');
    for (let i = 0; i < 6; i++) assertRateLimit(from('203.0.113.6'), 'convert', t);
    expect(rejection(() => assertRateLimit(from('203.0.113.6'), 'convert', t))?.code).toBe('RATE_LIMITED');
  });

  it('keeps at most 50,000 clients; when full of live windows only new clients are refused', () => {
    const t = 5_000_000;
    vi.stubEnv('RATE_LIMIT_CONVERT_PER_MINUTE', '2');
    assertRateLimit(from('203.0.113.7'), 'convert', t);
    for (let i = 0; i < 49_999; i++)
      assertRateLimit(from(`10.${i >> 16}.${(i >> 8) & 255}.${i & 255}`), 'convert', t + 1);
    // A new client is refused; the existing one keeps its counter (2nd hit allowed, 3rd refused).
    expect(rejection(() => assertRateLimit(from('198.51.100.1'), 'convert', t + 2))?.code).toBe(
      'RATE_LIMITED',
    );
    expect(rejection(() => assertRateLimit(from('203.0.113.7'), 'convert', t + 2))).toBeUndefined();
    expect(rejection(() => assertRateLimit(from('203.0.113.7'), 'convert', t + 3))?.code).toBe(
      'RATE_LIMITED',
    );
    // Once the windows expire there is room again.
    expect(rejection(() => assertRateLimit(from('198.51.100.1'), 'convert', t + 61_000))).toBeUndefined();
  });
});

describe('API routes', () => {
  const post = (path: string, ip: string) =>
    new Request(`http://localhost${path}`, {
      method: 'POST',
      headers: { 'x-forwarded-for': ip, 'content-type': 'application/json' },
      body: '{}',
    });

  it('answer 429 JSON with Retry-After before looking at the request', async () => {
    vi.stubEnv('RATE_LIMIT_CONVERT_PER_MINUTE', '1');
    vi.stubEnv('RATE_LIMIT_AI_PER_MINUTE', '1');
    const routes: [string, (request: Request) => Promise<Response>][] = [
      ['/api/convert?tool=word-to-pdf', (r) => convertPost(r)],
      ['/api/ai', (r) => aiPost(r)],
      ['/api/ai/translate', (r) => translatePost(r)],
    ];
    for (const [i, [path, call]] of routes.entries()) {
      const ip = `198.51.100.${i + 10}`;
      expect((await call(post(path, ip))).status, path).not.toBe(429);
      const res = await call(post(path, ip));
      expect(res.status, path).toBe(429);
      expect(Number(res.headers.get('retry-after')), path).toBeGreaterThanOrEqual(59);
      expect(res.headers.get('cache-control')).toBe('no-store');
      const body = (await res.json()) as { error: { code: string; message: string } };
      expect(body.error.code).toBe('RATE_LIMITED');
      expect(body.error.message).toMatch(/^Too many requests from your connection/);
    }
  });
});
