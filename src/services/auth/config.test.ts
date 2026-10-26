import { generateKeyPairSync, verify } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { ServerEnv } from '@/lib/env';
import { createAppleClientSecret } from './apple-secret';
import {
  appPathOf,
  isAppRedirect,
  publicAuthInfo,
  refererOutsideApp,
  resolveAuthSettings,
  trustedOriginsFor,
} from './config';
import { LIMIT_TICKET_TTL_MS, readCookie, signLimitTicket, verifyLimitTicket } from './limit-ticket';
import { SignInThrottle, twoFactorThrottle } from './signin-throttle';

const SECRET = 'x'.repeat(40);
const env = (overrides: Partial<ServerEnv> = {}): ServerEnv => ({ NODE_ENV: 'production', ...overrides });
const root = { url: 'https://mwt-services.fr', basePath: '' };
const folder = { url: 'https://mwt-services.fr/pdf-nova', basePath: '/pdf-nova' };

function settingsFor(e: Partial<ServerEnv>, site = folder) {
  const status = resolveAuthSettings(env(e), site);
  if (!status.configured) throw new Error('expected accounts to be configured');
  return status.settings;
}

describe('resolveAuthSettings', () => {
  it('keeps accounts off without a long enough secret', () => {
    expect(resolveAuthSettings(env(), root)).toEqual({ configured: false, reason: 'missing-secret' });
    expect(resolveAuthSettings(env({ AUTH_SECRET: 'short' }), root)).toEqual({
      configured: false,
      reason: 'weak-secret',
    });
    expect(publicAuthInfo(resolveAuthSettings(env(), root))).toEqual({
      configured: false,
      providers: [],
      canSendEmail: false,
    });
  });

  it('works at the domain root and in a folder (cookie path, API path, origin)', () => {
    const atRoot = settingsFor({ AUTH_SECRET: SECRET }, root);
    expect(atRoot).toMatchObject({
      origin: 'https://mwt-services.fr',
      basePath: '',
      authPath: '/api/auth',
      secureCookies: true,
      allowLoopbackOrigins: false,
    });
    const inFolder = settingsFor({ AUTH_SECRET: SECRET });
    expect(inFolder).toMatchObject({
      origin: 'https://mwt-services.fr',
      basePath: '/pdf-nova',
      authPath: '/pdf-nova/api/auth',
    });
  });

  it('keeps auth rate limits on unless RATE_LIMIT_AUTH_PER_MINUTE is 0', () => {
    expect(settingsFor({ AUTH_SECRET: SECRET }).rateLimit).toBe(true);
    expect(settingsFor({ AUTH_SECRET: SECRET, RATE_LIMIT_AUTH_PER_MINUTE: '60' }).rateLimit).toBe(true);
    expect(settingsFor({ AUTH_SECRET: SECRET, RATE_LIMIT_AUTH_PER_MINUTE: '0' }).rateLimit).toBe(false);
  });

  it('uses ./data/auth.sqlite unless AUTH_DB_PATH is set', () => {
    expect(settingsFor({ AUTH_SECRET: SECRET }).dbPath).toBe('./data/auth.sqlite');
    expect(settingsFor({ AUTH_SECRET: SECRET, AUTH_DB_PATH: '/app/data/auth.sqlite' }).dbPath).toBe(
      '/app/data/auth.sqlite',
    );
  });

  it('enables a social provider only when both its id and its secret are set', () => {
    const none = settingsFor({ AUTH_SECRET: SECRET });
    expect(Object.keys(none.providers)).toEqual([]);

    const half = settingsFor({
      AUTH_SECRET: SECRET,
      GOOGLE_CLIENT_ID: 'id-only',
      MICROSOFT_CLIENT_SECRET: 'secret-only',
      FACEBOOK_CLIENT_ID: 'fb-id',
      APPLE_CLIENT_ID: 'apple-id', // no secret and no key
    });
    expect(Object.keys(half.providers)).toEqual([]);

    const some = settingsFor({
      AUTH_SECRET: SECRET,
      GOOGLE_CLIENT_ID: 'g',
      GOOGLE_CLIENT_SECRET: 'gs',
      FACEBOOK_CLIENT_ID: 'f',
      FACEBOOK_CLIENT_SECRET: 'fs',
    });
    expect(Object.keys(some.providers).sort()).toEqual(['facebook', 'google']);
    expect(some.providers.google?.clientSecret()).toBe('gs');
    expect(publicAuthInfo({ configured: true, settings: some }).providers.sort()).toEqual([
      'facebook',
      'google',
    ]);
  });

  it('never puts secrets in the public summary', () => {
    const settings = settingsFor({
      AUTH_SECRET: SECRET,
      GOOGLE_CLIENT_ID: 'g-id',
      GOOGLE_CLIENT_SECRET: 'g-secret',
      SMTP_HOST: 'smtp.example.org',
      SMTP_FROM: 'PDF NOVA <no-reply@example.org>',
      SMTP_USER: 'u',
      SMTP_PASS: 'p',
    });
    const json = JSON.stringify(publicAuthInfo({ configured: true, settings }));
    expect(json).not.toContain('g-secret');
    expect(json).not.toContain(SECRET);
    expect(json).not.toContain('smtp.example.org');
    expect(JSON.parse(json)).toEqual({ configured: true, providers: ['google'], canSendEmail: true });
  });

  it('turns mail on only with a host and a from address, and uses implicit TLS on 465', () => {
    expect(settingsFor({ AUTH_SECRET: SECRET }).smtp).toBeUndefined();
    expect(settingsFor({ AUTH_SECRET: SECRET, SMTP_HOST: 'smtp.example.org' }).smtp).toBeUndefined();
    expect(settingsFor({ AUTH_SECRET: SECRET, SMTP_FROM: 'a@example.org' }).smtp).toBeUndefined();
    expect(
      settingsFor({
        AUTH_SECRET: SECRET,
        SMTP_HOST: 'smtp.example.org',
        SMTP_FROM: 'a@example.org',
        SMTP_PORT: 'x',
      }).smtp,
    ).toBeUndefined();
    const starttls = settingsFor({ AUTH_SECRET: SECRET, SMTP_HOST: 'h', SMTP_FROM: 'a@example.org' }).smtp;
    expect(starttls).toMatchObject({ host: 'h', port: 587, secure: false });
    expect(starttls).not.toHaveProperty('user');
    const tls = settingsFor({
      AUTH_SECRET: SECRET,
      SMTP_HOST: 'h',
      SMTP_FROM: 'a@example.org',
      SMTP_PORT: '465',
      SMTP_USER: 'u',
      SMTP_PASS: 'p',
    }).smtp;
    expect(tls).toMatchObject({ port: 465, secure: true, user: 'u', pass: 'p' });
  });
});

describe('trustedOriginsFor', () => {
  it('trusts only the public origin of a public site, even for a loopback request', () => {
    const settings = settingsFor({ AUTH_SECRET: SECRET });
    expect(trustedOriginsFor(settings)).toEqual(['https://mwt-services.fr']);
    expect(trustedOriginsFor(settings, new Request('http://localhost:3105/api/auth/ok'))).toEqual([
      'https://mwt-services.fr',
    ]);
  });

  it('lets a local build answer on whatever loopback port it runs', () => {
    const settings = settingsFor({ AUTH_SECRET: SECRET }, { url: 'http://localhost:3000', basePath: '' });
    expect(settings.secureCookies).toBe(false);
    expect(trustedOriginsFor(settings, new Request('http://localhost:3105/api/auth/ok'))).toEqual([
      'http://localhost:3000',
      'http://localhost:3105',
    ]);
    // A request that claims another host is not trusted just because the site is local.
    expect(trustedOriginsFor(settings, new Request('https://evil.example/api/auth/ok'))).toEqual([
      'http://localhost:3000',
    ]);
  });

  it('adds Apple only when Apple sign-in is configured (it posts the result back)', () => {
    const withApple = settingsFor({ AUTH_SECRET: SECRET, APPLE_CLIENT_ID: 'a', APPLE_CLIENT_SECRET: 's' });
    expect(trustedOriginsFor(withApple)).toContain('https://appleid.apple.com');
    expect(trustedOriginsFor(settingsFor({ AUTH_SECRET: SECRET }))).not.toContain(
      'https://appleid.apple.com',
    );
  });

  it('leaves Apple out for the own routes of the site (ownOnly)', () => {
    const withApple = settingsFor({ AUTH_SECRET: SECRET, APPLE_CLIENT_ID: 'a', APPLE_CLIENT_SECRET: 's' });
    expect(trustedOriginsFor(withApple, undefined, true)).not.toContain('https://appleid.apple.com');
  });
});

describe('Apple client secret', () => {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

  it('is a valid ES256 JWT for the Services ID that Apple can verify', () => {
    const now = Date.UTC(2026, 9, 10);
    const jwt = createAppleClientSecret(
      { teamId: 'TEAM123456', keyId: 'KEY1234567', privateKey: pem, clientId: 'fr.example.web' },
      now,
    );
    const [header, payload, signature] = jwt.split('.');
    expect(JSON.parse(Buffer.from(header!, 'base64url').toString())).toEqual({
      alg: 'ES256',
      kid: 'KEY1234567',
      typ: 'JWT',
    });
    const claims = JSON.parse(Buffer.from(payload!, 'base64url').toString());
    expect(claims).toMatchObject({
      iss: 'TEAM123456',
      sub: 'fr.example.web',
      aud: 'https://appleid.apple.com',
    });
    expect(claims.iat).toBe(Math.floor(now / 1000));
    expect(claims.exp - claims.iat).toBeLessThanOrEqual(15_777_000); // Apple's 6-month maximum
    expect(
      verify(
        'sha256',
        Buffer.from(`${header}.${payload}`),
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        Buffer.from(signature!, 'base64url'),
      ),
    ).toBe(true);
  });

  it('accepts a key stored on one line with literal \\n and is generated from env settings', () => {
    const oneLine = pem.trim().replace(/\n/g, '\\n');
    const settings = settingsFor({
      AUTH_SECRET: SECRET,
      APPLE_CLIENT_ID: 'fr.example.web',
      APPLE_TEAM_ID: 'TEAM123456',
      APPLE_KEY_ID: 'KEY1234567',
      APPLE_PRIVATE_KEY: oneLine,
    });
    expect(settings.providers.apple?.clientSecret().split('.')).toHaveLength(3);
  });
});

describe('session-limit ticket', () => {
  it('round-trips for the user it was issued to', () => {
    const now = 1_000_000;
    const ticket = signLimitTicket(SECRET, 'user-1', now);
    expect(verifyLimitTicket(SECRET, ticket, now + 1000)).toBe('user-1');
  });

  it('expires after five minutes', () => {
    const now = 1_000_000;
    const ticket = signLimitTicket(SECRET, 'user-1', now);
    expect(verifyLimitTicket(SECRET, ticket, now + LIMIT_TICKET_TTL_MS - 1)).toBe('user-1');
    expect(verifyLimitTicket(SECRET, ticket, now + LIMIT_TICKET_TTL_MS + 1)).toBeNull();
  });

  it('rejects forged, edited, foreign-secret and malformed tickets', () => {
    const ticket = signLimitTicket(SECRET, 'user-1', 1000);
    const [payload, signature] = ticket.split('.');
    const forgedPayload = Buffer.from(JSON.stringify({ u: 'user-2', e: 9e15 })).toString('base64url');
    expect(verifyLimitTicket(SECRET, `${forgedPayload}.${signature}`, 1001)).toBeNull();
    expect(verifyLimitTicket('y'.repeat(40), ticket, 1001)).toBeNull();
    expect(verifyLimitTicket(SECRET, `${payload}.${signature}.x`, 1001)).toBeNull();
    expect(verifyLimitTicket(SECRET, `${payload}.`, 1001)).toBeNull();
    expect(verifyLimitTicket(SECRET, 'garbage', 1001)).toBeNull();
    expect(verifyLimitTicket(SECRET, undefined)).toBeNull();
    expect(verifyLimitTicket(SECRET, 'a'.repeat(600))).toBeNull();
  });

  it('reads a cookie by exact name', () => {
    expect(readCookie('a=1; pdfnova-session-limit=abc; b=2', 'pdfnova-session-limit')).toBe('abc');
    expect(readCookie('xpdfnova-session-limit=abc', 'pdfnova-session-limit')).toBeUndefined();
    expect(readCookie(null, 'a')).toBeUndefined();
  });
});

describe('SignInThrottle', () => {
  it('blocks an address after 10 failures in 15 minutes and clears itself', () => {
    const throttle = new SignInThrottle();
    const t0 = 1_000_000;
    for (let i = 0; i < 9; i++) throttle.recordFailure('Victim@Example.com', t0 + i);
    expect(throttle.retryAfter('victim@example.com', t0 + 10)).toBe(0);
    throttle.recordFailure('victim@example.com ', t0 + 10);
    expect(throttle.retryAfter('VICTIM@example.com', t0 + 20)).toBeGreaterThan(800);
    expect(throttle.retryAfter('someone-else@example.com', t0 + 20)).toBe(0);
    expect(throttle.retryAfter('victim@example.com', t0 + 15 * 60 * 1000 + 1)).toBe(0);
  });

  it('forgets an address after a successful sign-in', () => {
    const throttle = new SignInThrottle();
    for (let i = 0; i < 10; i++) throttle.recordFailure('a@example.com', 5000);
    expect(throttle.retryAfter('a@example.com', 5001)).toBeGreaterThan(0);
    throttle.recordSuccess('a@example.com');
    expect(throttle.retryAfter('a@example.com', 5001)).toBe(0);
  });

  it('never drops a live counter when flooded with other addresses, and never refuses new ones either', () => {
    const throttle = new SignInThrottle(50); // small cap to keep the test fast
    const t0 = 1_000_000;
    for (let i = 0; i < 10; i++) throttle.recordFailure('victim@example.com', t0);
    expect(throttle.retryAfter('victim@example.com', t0 + 1)).toBeGreaterThan(0);
    // An attacker floods the table with throw-away addresses (each failing once).
    for (let i = 0; i < 500; i++) throttle.recordFailure(`flood-${i}@example.com`, t0 + 2 + i);
    // The victim is still blocked (their counter was not evicted to make room)...
    expect(throttle.retryAfter('victim@example.com', t0 + 600)).toBeGreaterThan(0);
    // ...and while the table is full of live counters, an address nobody has tried yet is not refused but
    // flagged as untracked (handler.ts then asks for the bot check).
    expect(throttle.retryAfter('stranger@example.com', t0 + 600)).toBe(0);
    expect(throttle.untracked('stranger@example.com', t0 + 600)).toBe(true);
    expect(throttle.untracked('flood-0@example.com', t0 + 600)).toBe(false);
    // An address that is already being counted can still sign in (below the threshold).
    expect(throttle.retryAfter('flood-0@example.com', t0 + 600)).toBe(0);
    // Once the window has passed, the table empties itself and everybody is welcome again.
    expect(throttle.untracked('stranger@example.com', t0 + 16 * 60 * 1000)).toBe(false);
    expect(throttle.retryAfter('victim@example.com', t0 + 16 * 60 * 1000)).toBe(0);
  });
});

describe('isAppRedirect (callback and redirect targets)', () => {
  const inFolder = settingsFor({ AUTH_SECRET: SECRET });
  const atRoot = settingsFor({ AUTH_SECRET: SECRET }, root);

  it.each([
    '/pdf-nova',
    '/pdf-nova/',
    '/pdf-nova/account',
    '/pdf-nova/reset-password',
    '/pdf-nova/sign-in?verified=1',
    '/pdf-nova/sign-in?next=%2Faccount',
    '/pdf-nova/account#sessions',
    '/pdf-nova/caf%C3%A9', // a path with ordinary percent-encoding, as safeNextPath produces for non-ASCII
    'https://mwt-services.fr/pdf-nova/account',
    'https://mwt-services.fr/pdf-nova',
  ])('accepts %s under /pdf-nova', (target) => {
    expect(isAppRedirect(target, inFolder)).toBe(true);
  });

  it.each([
    '/kachouri/?p=1', // another app on the same origin: the reset token would be handed to it
    '/',
    '/account', // the app lives under /pdf-nova, so a path without it is somebody else's page
    '/pdf-novax/account',
    '/pdf-nova-evil/',
    '/pdf-nova/../kachouri/',
    '/pdf-nova/%2e%2e/kachouri/',
    '/pdf-nova/%2E%2E%2Fkachouri',
    '/pdf-nova/..%2fkachouri',
    '/pdf-nova/%5Ckachouri',
    '/pdf-nova/a%00b',
    '/pdf-nova/%252e%252e/kachouri',
    '/pdf-nova/%zz',
    '/pdf-nova/a%',
    '/pdf-nova\\..\\kachouri',
    '/pdf-nova/\\evil.example',
    '//evil.example/pdf-nova/',
    '///pdf-nova/',
    '/\\evil.example',
    '\\\\evil.example',
    'https://mwt-services.fr/kachouri/',
    'https://mwt-services.fr',
    'https://mwt-services.fr.evil.example/pdf-nova/',
    'https://mwt-services.fr@evil.example/pdf-nova/',
    'https://evil.example/pdf-nova/',
    'http://mwt-services.fr/pdf-nova/',
    'javascript:alert(1)',
    'data:text/html,hi',
    'pdf-nova/account',
    '/pdf-nova/ account',
    '/pdf-nova/\taccount',
    '/pdf-nova/\naccount',
    ' /pdf-nova/account',
    '/pdf-nova/' + 'a'.repeat(3000),
  ])('refuses %j under /pdf-nova', (target) => {
    expect(isAppRedirect(target, inFolder)).toBe(false);
  });

  it('refuses anything that is not a string', () => {
    for (const bad of [123, {}, [], ['/pdf-nova/account'], true, null]) {
      expect(isAppRedirect(bad, inFolder)).toBe(false);
    }
  });

  it('at the domain root accepts only root-relative paths of the site', () => {
    expect(isAppRedirect('/account', atRoot)).toBe(true);
    expect(isAppRedirect('/sign-in?next=%2Faccount', atRoot)).toBe(true);
    expect(isAppRedirect('https://mwt-services.fr/account', atRoot)).toBe(true);
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example/', 'javascript:alert(1)']) {
      expect(isAppRedirect(bad, atRoot), bad).toBe(false);
    }
  });
});

describe('refererOutsideApp', () => {
  const inFolder = settingsFor({ AUTH_SECRET: SECRET });
  const atRoot = settingsFor({ AUTH_SECRET: SECRET }, root);

  it('flags a page of another app on the same origin, and nothing else', () => {
    expect(refererOutsideApp('https://mwt-services.fr/kachouri/?p=1', inFolder)).toBe(true);
    expect(refererOutsideApp('https://mwt-services.fr/pdf-novax/', inFolder)).toBe(true);
    expect(refererOutsideApp('https://mwt-services.fr/', inFolder)).toBe(true);
    expect(refererOutsideApp('https://mwt-services.fr/pdf-nova', inFolder)).toBe(false);
    expect(refererOutsideApp('https://mwt-services.fr/pdf-nova/sign-in?next=%2Faccount', inFolder)).toBe(
      false,
    );
    // No Referer, or one from another origin (Apple, a search engine): the Origin check decides, not this one.
    expect(refererOutsideApp(null, inFolder)).toBe(false);
    expect(refererOutsideApp('', inFolder)).toBe(false);
    expect(refererOutsideApp('https://appleid.apple.com/auth', inFolder)).toBe(false);
    // A Referer that cannot be read is refused rather than guessed at.
    expect(refererOutsideApp('https://mwt-services.fr:::', inFolder)).toBe(true);
    expect(refererOutsideApp('https://mwt-services.fr/pdf-nova/../kachouri/', inFolder)).toBe(true);
  });

  it('never refuses at the domain root', () => {
    expect(refererOutsideApp('https://mwt-services.fr/anything', atRoot)).toBe(false);
  });
});

describe('https://pdf-nova.com at the domain root', () => {
  const site = { url: 'https://pdf-nova.com', basePath: '' };
  const settings = settingsFor({ AUTH_SECRET: SECRET }, site);

  it('serves the auth API at /api/auth with host-wide secure cookies', () => {
    expect(settings).toMatchObject({
      origin: 'https://pdf-nova.com',
      basePath: '',
      authPath: '/api/auth',
      secureCookies: true,
      allowLoopbackOrigins: false,
    });
  });

  it('trusts the apex only: www redirects to it and is a different origin', () => {
    expect(trustedOriginsFor(settings)).toEqual(['https://pdf-nova.com']);
    expect(trustedOriginsFor(settings, new Request('https://www.pdf-nova.com/api/auth/ok'))).toEqual([
      'https://pdf-nova.com',
    ]);
    expect(trustedOriginsFor(settings, new Request('http://localhost:3000/api/auth/ok'))).toEqual([
      'https://pdf-nova.com',
    ]);
  });

  it('accepts redirect targets that are paths of the site, and nothing on another host', () => {
    for (const ok of ['/account', '/sign-in?twoFactor=1&next=%2Faccount', 'https://pdf-nova.com/account'])
      expect(isAppRedirect(ok, settings), ok).toBe(true);
    for (const bad of [
      'https://www.pdf-nova.com/account',
      'http://pdf-nova.com/account',
      'https://pdf-nova.com.evil.example/',
      'https://pdf-nova.com@evil.example/',
      '//evil.example',
      '/\\evil.example',
      'javascript:alert(1)',
    ])
      expect(isAppRedirect(bad, settings), bad).toBe(false);
  });

  it('has no sibling apps to guard against, so no Referer is refused on the same origin', () => {
    expect(refererOutsideApp('https://pdf-nova.com/anything', settings)).toBe(false);
    expect(refererOutsideApp(null, settings)).toBe(false);
  });
});

describe('appPathOf (where a provider sign-in was heading)', () => {
  const atRoot = settingsFor({ AUTH_SECRET: SECRET }, root);
  const inFolder = settingsFor({ AUTH_SECRET: SECRET });

  it('returns the page without the base path, query kept', () => {
    expect(appPathOf('/account?tab=security', atRoot)).toBe('/account?tab=security');
    expect(appPathOf('https://mwt-services.fr/account', atRoot)).toBe('/account');
    expect(appPathOf('/pdf-nova/account?x=1', inFolder)).toBe('/account?x=1');
    expect(appPathOf('https://mwt-services.fr/pdf-nova/merge-pdf', inFolder)).toBe('/merge-pdf');
    expect(appPathOf('/pdf-nova', inFolder)).toBe('/');
  });

  it('returns null for anything that is not a page of this app', () => {
    expect(appPathOf('https://evil.example/account', atRoot)).toBeNull();
    expect(appPathOf('/kachouri/', inFolder)).toBeNull();
    expect(appPathOf('//evil.example', atRoot)).toBeNull();
    expect(appPathOf('', atRoot)).toBeNull();
  });
});

describe('twoFactorThrottle', () => {
  it('allows 10 wrong codes an hour per account, counted per user id', () => {
    const t0 = 5_000_000;
    for (let i = 0; i < 9; i++) twoFactorThrottle.recordFailure('user-a', t0 + i);
    expect(twoFactorThrottle.retryAfter('user-a', t0 + 10)).toBe(0);
    twoFactorThrottle.recordFailure('user-a', t0 + 10);
    expect(twoFactorThrottle.retryAfter('user-a', t0 + 20)).toBeGreaterThan(3500);
    expect(twoFactorThrottle.retryAfter('user-b', t0 + 20)).toBe(0);
    // Still blocked after the 15 minutes of the sign-in throttle, free after the hour.
    expect(twoFactorThrottle.retryAfter('user-a', t0 + 16 * 60 * 1000)).toBeGreaterThan(0);
    expect(twoFactorThrottle.retryAfter('user-a', t0 + 61 * 60 * 1000)).toBe(0);
    twoFactorThrottle.recordSuccess('user-a');
  });

  it('is one counter for the whole process, even when the module is loaded twice', () => {
    const shared = (globalThis as { __pdfNovaTwoFactorThrottle?: unknown }).__pdfNovaTwoFactorThrottle;
    expect(shared).toBe(twoFactorThrottle);
  });
});
