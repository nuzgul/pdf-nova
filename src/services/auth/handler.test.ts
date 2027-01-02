import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withTrustedClientIp } from './auth';
import { LIMIT_COOKIE, verifyLimitTicket } from './limit-ticket';
import { MAX_AUTH_BODY_BYTES, readBoundedBody, withBasePathInUrl } from './handler';

// Every test loads the whole account module graph afresh (Better Auth and its plugins included), which takes a few
// seconds when other test files are running next to it.
vi.setConfig({ testTimeout: 30_000 });

const SECRET = 'handler-test-secret-'.padEnd(48, 'x');
const PASSWORD = 'a long enough passphrase';
const ORIGIN = 'https://example.test';

/** A fresh module graph per test: the site URL and base path are read when the modules load. */
async function load(env: Record<string, string>, { basePath = '/pdf-nova' } = {}) {
  vi.resetModules();
  delete (globalThis as { __pdfNovaAuth?: unknown }).__pdfNovaAuth;
  const dbPath = join(tmpdir(), `pdfnova-handler-${randomUUID()}.sqlite`);
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', ORIGIN);
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', basePath);
  vi.stubEnv('AUTH_DB_PATH', dbPath);
  vi.stubEnv('RATE_LIMIT_AUTH_PER_MINUTE', '0');
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  const handler = await import('./handler');
  const limit = await import('@/app/api/account/session-limit/route');
  return { ...handler, limit, dbPath };
}

afterEach(() => {
  vi.unstubAllEnvs();
  delete (globalThis as { __pdfNovaAuth?: unknown }).__pdfNovaAuth;
});

/** What a Next.js Route Handler receives: the folder is already stripped from the URL. */
function nextRequest(
  path: string,
  init: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
) {
  return new Request(`${ORIGIN}${path}`, {
    method: init.method ?? 'POST',
    headers: { 'content-type': 'application/json', origin: ORIGIN, ...init.headers },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

type Handler = { handleAuthRequest: (r: Request) => Promise<Response> };

const signUp = (h: Handler, email: string) =>
  h.handleAuthRequest(
    nextRequest('/api/auth/sign-up/email', { body: { name: 'Test', email, password: PASSWORD } }),
  );

const signInBody = (email: string, password: string) => ({ body: { email, password } });

/** Sign-up never signs anyone in: this creates the account, then signs in and returns that response. */
async function signUpAndIn(h: Handler, email: string) {
  expect((await signUp(h, email)).status).toBe(200);
  return h.handleAuthRequest(nextRequest('/api/auth/sign-in/email', signInBody(email, PASSWORD)));
}

describe('withBasePathInUrl', () => {
  it('leaves URLs alone at the domain root', () => {
    expect(withBasePathInUrl('https://a.test/api/auth/ok?x=1', '', '/api/auth')).toBe(
      'https://a.test/api/auth/ok?x=1',
    );
  });

  it('puts the folder back when Next.js stripped it', () => {
    expect(
      withBasePathInUrl('https://a.test/api/auth/sign-in/email?x=1', '/pdf-nova', '/pdf-nova/api/auth'),
    ).toBe('https://a.test/pdf-nova/api/auth/sign-in/email?x=1');
  });

  it('does not add it twice', () => {
    expect(withBasePathInUrl('https://a.test/pdf-nova/api/auth/ok', '/pdf-nova', '/pdf-nova/api/auth')).toBe(
      'https://a.test/pdf-nova/api/auth/ok',
    );
  });
});

describe('readBoundedBody', () => {
  const post = (body: BodyInit, headers: Record<string, string> = {}) =>
    new Request('https://a.test/api/auth/sign-in/email', { method: 'POST', body, headers });

  it('returns small bodies unchanged and nothing for GET', async () => {
    const small = await readBoundedBody(post('{"email":"a@example.com"}'));
    expect(Buffer.from(small!).toString()).toBe('{"email":"a@example.com"}');
    expect(await readBoundedBody(new Request('https://a.test/api/auth/ok'))).toBeUndefined();
  });

  it('refuses a body announced as too large without reading it', async () => {
    const big = 'x'.repeat(MAX_AUTH_BODY_BYTES + 1);
    await expect(readBoundedBody(post(big))).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' });
  });

  it('refuses a streamed body that outgrows the limit even without a Content-Length', async () => {
    const chunk = new Uint8Array(4096);
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(chunk);
      },
    });
    const request = new Request('https://a.test/api/auth/sign-in/email', {
      method: 'POST',
      body: stream,
      duplex: 'half',
    } as RequestInit);
    await expect(readBoundedBody(request)).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE' });
  });
});

describe('handleAuthRequest', () => {
  it('reports accounts as not configured without a secret', async () => {
    const h = await load({ AUTH_SECRET: '' });
    await expect(h.handleAuthRequest(nextRequest('/api/auth/ok', { method: 'GET' }))).rejects.toMatchObject({
      code: 'NOT_CONFIGURED',
    });
  });

  it('works under a folder: sign-in sets a Secure cookie scoped to that folder', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    const response = await signUpAndIn(h, 'jane@example.com');
    expect(response.status).toBe(200);
    const cookie = response.headers.getSetCookie().find((c) => c.includes('session_token'))!;
    expect(cookie).toMatch(/^__Secure-pdfnova\.session_token=/);
    expect(cookie).toMatch(/Path=\/pdf-nova(;|$)/i);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Secure/i);
  });

  it('works at the domain root too', async () => {
    const h = await load({ AUTH_SECRET: SECRET }, { basePath: '' });
    const response = await signUpAndIn(h, 'jane@example.com');
    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie().find((c) => c.includes('session_token'))).toMatch(/Path=\/(;|$)/i);
  });

  it('refuses a sign-in for an address after 10 wrong passwords, and not for other addresses', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'victim@example.com');
    await signUp(h, 'other@example.com');
    for (let i = 0; i < 10; i++) {
      const wrong = await h.handleAuthRequest(
        nextRequest('/api/auth/sign-in/email', signInBody('victim@example.com', `wrong password ${i}`)),
      );
      expect(wrong.status).toBe(401);
    }
    const blocked = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('Victim@Example.com', PASSWORD)),
    );
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(await blocked.json()).toMatchObject({ code: 'TOO_MANY_ATTEMPTS' });
    const fine = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('other@example.com', PASSWORD)),
    );
    expect(fine.status).toBe(200);
  });

  it('a correct password resets the failure count', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'jane@example.com');
    for (let i = 0; i < 9; i++) {
      await h.handleAuthRequest(
        nextRequest('/api/auth/sign-in/email', signInBody('jane@example.com', `nope nope ${i}`)),
      );
    }
    const ok = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('jane@example.com', PASSWORD)),
    );
    expect(ok.status).toBe(200);
    for (let i = 0; i < 9; i++) {
      await h.handleAuthRequest(
        nextRequest('/api/auth/sign-in/email', signInBody('jane@example.com', `nope nope ${i}`)),
      );
    }
    const again = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('jane@example.com', PASSWORD)),
    );
    expect(again.status).toBe(200);
  });

  it('applies the per-IP cap before doing any work', async () => {
    const h = await load({ AUTH_SECRET: SECRET, RATE_LIMIT_AUTH_PER_MINUTE: '3' });
    const ping = () =>
      h.handleAuthRequest(
        nextRequest('/api/auth/ok', { method: 'GET', headers: { 'x-forwarded-for': '198.51.100.9' } }),
      );
    for (let i = 0; i < 3; i++) expect((await ping()).status).toBe(200);
    await expect(ping()).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });
});

describe('the per-email throttle cannot be sidestepped', () => {
  const raw = (body: BodyInit, headers: Record<string, string> = { 'content-type': 'application/json' }) =>
    new Request(`${ORIGIN}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { origin: ORIGIN, ...headers },
      body,
    });
  const credentials = (email: string, password: string) => JSON.stringify({ email, password });
  const BOM = String.fromCharCode(0xfeff); // what some editors and clients put in front of UTF-8 text

  it('counts sign-ins whose JSON starts with a byte-order mark (Better Auth strips it, so must we)', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'victim@example.com');
    const attempt = (password: string) =>
      h.handleAuthRequest(raw(`${BOM}${credentials('victim@example.com', password)}`));
    for (let i = 0; i < 10; i++) expect((await attempt(`wrong guess ${i}`)).status).toBe(401);
    expect((await attempt(PASSWORD)).status).toBe(429);
    // The plain request for the same address shares the counter.
    const plain = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('victim@example.com', PASSWORD)),
    );
    expect(plain.status).toBe(429);
  });

  it.each([
    ['application/x-www-form-urlencoded', 'email=victim%40example.com&password=guess'],
    ['text/plain', credentials('victim@example.com', 'guess')],
    ['multipart/form-data; boundary=x', '--x--'],
    ['application/jsonx', credentials('victim@example.com', 'guess')],
  ])('refuses a sign-in sent as %s (415) instead of letting it past the counter', async (type, body) => {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'victim@example.com');
    const response = await h.handleAuthRequest(raw(body, { 'content-type': type }));
    expect(response.status).toBe(415);
  });

  it('refuses a sign-in without a content type', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    const body = new TextEncoder().encode(credentials('victim@example.com', 'guess'));
    expect((await h.handleAuthRequest(raw(body, {}))).status).toBe(415);
  });

  it('accepts the usual JSON content type with a charset', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'jane@example.com');
    const response = await h.handleAuthRequest(
      raw(credentials('jane@example.com', PASSWORD), { 'content-type': 'Application/JSON; charset=UTF-8' }),
    );
    expect(response.status).toBe(200);
  });

  it.each([
    ['no email', JSON.stringify({ password: 'guess' })],
    ['an email that is not text', JSON.stringify({ email: 42, password: 'guess' })],
    ['a body that is not JSON', 'not json'],
    ['an empty object', '{}'],
    ['an email that is far too long', credentials(`${'a'.repeat(400)}@example.com`, 'guess')],
  ])('answers 400 to a sign-in with %s (nothing to count the attempt against)', async (_label, body) => {
    const h = await load({ AUTH_SECRET: SECRET });
    expect((await h.handleAuthRequest(raw(body))).status).toBe(400);
  });
});

describe('session limit flow (Enterprise)', () => {
  async function enterpriseUserAtLimit() {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'boss@example.com');
    await signUpAndIn(h, 'bystander@example.com'); // one session of somebody else
    const db = new DatabaseSync(h.dbPath);
    db.prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise', 'boss@example.com');
    for (let i = 0; i < 4; i++) {
      const response = await h.handleAuthRequest(
        nextRequest('/api/auth/sign-in/email', signInBody('boss@example.com', PASSWORD)),
      );
      expect(response.status).toBe(200);
    }
    return { h, db };
  }

  it('refuses the 5th session with the owner wording and issues a short-lived, path-scoped, HttpOnly ticket', async () => {
    const { h, db } = await enterpriseUserAtLimit();
    const refused = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('boss@example.com', PASSWORD)),
    );
    expect(refused.status).toBe(403);
    expect(await refused.json()).toMatchObject({
      code: 'SESSION_LIMIT_REACHED',
      message: 'You already have 4 active sessions.',
    });
    expect(refused.headers.getSetCookie().some((c) => c.includes('session_token'))).toBe(false);
    const ticketCookie = refused.headers.getSetCookie().find((c) => c.startsWith(`${LIMIT_COOKIE}=`))!;
    expect(ticketCookie).toMatch(/Max-Age=300/);
    expect(ticketCookie).toMatch(/Path=\/pdf-nova\/api\/account\/session-limit/);
    expect(ticketCookie).toMatch(/HttpOnly/);
    expect(ticketCookie).toMatch(/SameSite=Lax/);
    expect(ticketCookie).toMatch(/Secure/);
    const boss = db.prepare('SELECT id FROM user WHERE email = ?').get('boss@example.com') as { id: string };
    expect(verifyLimitTicket(SECRET, ticketCookie.split(';')[0]!.slice(LIMIT_COOKIE.length + 1))).toBe(
      boss.id,
    );
    expect(
      (db.prepare('SELECT COUNT(*) AS n FROM session WHERE userId = ?').get(boss.id) as { n: number }).n,
    ).toBe(4);
  });

  it('lets the ticket holder list and sign out a session, but only their own, and only from the site', async () => {
    const { h, db } = await enterpriseUserAtLimit();
    const refused = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('boss@example.com', PASSWORD)),
    );
    const ticket = refused.headers
      .getSetCookie()
      .find((c) => c.startsWith(`${LIMIT_COOKIE}=`))!
      .split(';')[0]!;

    const asHolder = (method: string, body?: unknown, origin: string | null = ORIGIN) =>
      new Request(`${ORIGIN}/api/account/session-limit`, {
        method,
        headers: { cookie: ticket, 'content-type': 'application/json', ...(origin ? { origin } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });

    const listing = (await (await h.limit.GET(asHolder('GET'))).json()) as {
      limit: number;
      sessions: { id: string }[];
    };
    expect(listing.limit).toBe(4);
    expect(listing.sessions).toHaveLength(4);
    expect(JSON.stringify(listing)).not.toMatch(/token/i);

    // Another person's session id is treated like an unknown one.
    const bystander = db
      .prepare('SELECT s.id FROM session s JOIN user u ON u.id = s.userId WHERE u.email = ?')
      .get('bystander@example.com') as { id: string };
    const idor = await h.limit.DELETE(asHolder('DELETE', { id: bystander.id }));
    expect(idor.status).toBe(404);
    expect((db.prepare('SELECT COUNT(*) AS n FROM session').get() as { n: number }).n).toBe(5);

    // A page on another site cannot make the browser do it (Origin must be this site).
    expect(
      (await h.limit.DELETE(asHolder('DELETE', { id: listing.sessions[0]!.id }, 'https://evil.example')))
        .status,
    ).toBe(403);
    expect((await h.limit.DELETE(asHolder('DELETE', { id: listing.sessions[0]!.id }, null))).status).toBe(
      403,
    );

    // ...nor a page of another app on the same domain (its Origin is ours, its Referer is not under /pdf-nova).
    const sibling = new Request(`${ORIGIN}/api/account/session-limit`, {
      method: 'DELETE',
      headers: {
        cookie: ticket,
        'content-type': 'application/json',
        origin: ORIGIN,
        referer: `${ORIGIN}/kachouri/?p=1`,
      },
      body: JSON.stringify({ id: listing.sessions[0]!.id }),
    });
    expect((await h.limit.DELETE(sibling)).status).toBe(403);

    // Without the ticket there is nothing to list.
    expect((await h.limit.GET(new Request(`${ORIGIN}/api/account/session-limit`))).status).toBe(401);
    const forged = new Request(`${ORIGIN}/api/account/session-limit`, {
      headers: { cookie: `${LIMIT_COOKIE}=forged.value` },
    });
    expect((await h.limit.GET(forged)).status).toBe(401);

    const removed = await h.limit.DELETE(asHolder('DELETE', { id: listing.sessions[0]!.id }));
    expect(removed.status).toBe(200);
    expect(removed.headers.get('set-cookie')).toMatch(new RegExp(`${LIMIT_COOKIE}=;.*Max-Age=0`));

    // Now the person can sign in again.
    const retry = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-in/email', signInBody('boss@example.com', PASSWORD)),
    );
    expect(retry.status).toBe(200);
  });
});

describe('bot check (Turnstile) on the auth forms', () => {
  const TURNSTILE = {
    AUTH_SECRET: SECRET,
    TURNSTILE_SITE_KEY: 'site-key',
    TURNSTILE_SECRET_KEY: 'secret-key',
  };
  afterEach(() => vi.unstubAllGlobals());

  /** Stands in for Cloudflare's siteverify; returns the tokens it was asked about. */
  function cloudflare(answer: (token: string | null) => Promise<Response>) {
    const tokens: (string | null)[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: unknown, init?: RequestInit) => {
        const token = (init?.body as URLSearchParams).get('response');
        tokens.push(token);
        return answer(token);
      }),
    );
    return tokens;
  }
  /** A genuine token, issued for the form its text names (e.g. 'signup'), as Cloudflare reports it. */
  const valid = async (token: string | null) =>
    Response.json({ success: true, hostname: 'example.test', action: token });
  const withToken = (token: string, ip = '203.0.113.7') => ({
    'x-captcha-response': token,
    'x-forwarded-for': ip,
  });
  const users = (h: { dbPath: string }) =>
    (new DatabaseSync(h.dbPath).prepare('SELECT COUNT(*) AS n FROM user').get() as { n: number }).n;

  it('decides per endpoint: sign-up, reset and verification mails always; sign-in from 3 failures on', async () => {
    const { captchaActionFor } = await import('./handler');
    expect(captchaActionFor('/sign-up/email', 0)).toBe('signup');
    expect(captchaActionFor('/request-password-reset', 0)).toBe('password_reset');
    expect(captchaActionFor('/send-verification-email', 0)).toBe('verify_email');
    expect(captchaActionFor('/sign-in/email', 2)).toBeNull();
    expect(captchaActionFor('/sign-in/email', 3)).toBe('signin');
    expect(captchaActionFor('/sign-in/email', 0, true)).toBe('signin'); // throttle table full
    expect(captchaActionFor('/sign-up/email', 0, true)).toBe('signup');
    expect(captchaActionFor('/sign-in/social', 99)).toBeNull();
    expect(captchaActionFor('/reset-password', 99)).toBeNull();
  });

  it('refuses a sign-up without a token (400) or with a rejected one (403), and lets a valid one through', async () => {
    const h = await load(TURNSTILE);
    const signUpWith = (headers: Record<string, string>) =>
      h.handleAuthRequest(
        nextRequest('/api/auth/sign-up/email', {
          body: { name: 'Test', email: 'jane@example.com', password: PASSWORD },
          headers,
        }),
      );
    const tokens = cloudflare(async () =>
      Response.json({ success: false, 'error-codes': ['invalid-input-response'] }),
    );
    const missing = await signUpWith({});
    expect(missing.status).toBe(400);
    expect(await missing.json()).toMatchObject({ code: 'CAPTCHA_REQUIRED' });
    const rejected = await signUpWith(withToken('bad-token'));
    expect(rejected.status).toBe(403);
    expect(await rejected.json()).toMatchObject({ code: 'CAPTCHA_FAILED' });
    expect(tokens).toEqual(['bad-token']);
    expect(users(h)).toBe(0);

    cloudflare(valid);
    expect((await signUpWith(withToken('signin'))).status).toBe(403); // a token for another form
    expect((await signUpWith(withToken('signup'))).status).toBe(200);
    expect(users(h)).toBe(1);
  });

  it('lets the request through when Cloudflare cannot be reached', async () => {
    const h = await load(TURNSTILE);
    cloudflare(async () => {
      throw new Error('network down');
    });
    const signUp = await h.handleAuthRequest(
      nextRequest('/api/auth/sign-up/email', {
        body: { name: 'Test', email: 'jane@example.com', password: PASSWORD },
        headers: withToken('any-token'),
      }),
    );
    expect(signUp.status).toBe(200);
    expect(users(h)).toBe(1);
  });

  it('asks nothing of a normal sign-in, then a token once the email or the address has 3 failures', async () => {
    const h = await load(TURNSTILE);
    const tokens = cloudflare(valid);
    for (const email of ['jane@example.com', 'max@example.com']) {
      await h.handleAuthRequest(
        nextRequest('/api/auth/sign-up/email', {
          body: { name: 'Test', email, password: PASSWORD },
          headers: withToken('signup'),
        }),
      );
    }
    const signIn = (email: string, password: string, headers: Record<string, string>) =>
      h.handleAuthRequest(
        nextRequest('/api/auth/sign-in/email', { ...signInBody(email, password), headers }),
      );
    const from = (ip: string) => ({ 'x-forwarded-for': ip });

    expect((await signIn('jane@example.com', PASSWORD, from('198.51.100.1'))).status).toBe(200);
    expect(tokens).toEqual(['signup', 'signup']); // no check for an ordinary sign-in
    for (let i = 0; i < 3; i++)
      expect(
        (await signIn('jane@example.com', `wrong ${i} guess`, from(`198.51.100.${10 + i}`))).status,
      ).toBe(401);
    const asked = await signIn('jane@example.com', PASSWORD, from('198.51.100.20'));
    expect(asked.status).toBe(400);
    expect(await asked.json()).toMatchObject({ code: 'CAPTCHA_REQUIRED' });
    expect((await signIn('jane@example.com', PASSWORD, withToken('signin', '198.51.100.20'))).status).toBe(
      200,
    );

    // Three failures from one address (for other emails) escalate that address too.
    for (let i = 0; i < 3; i++) await signIn(`nobody${i}@example.com`, 'wrong guess', from('192.0.2.50'));
    expect((await signIn('max@example.com', PASSWORD, from('192.0.2.50'))).status).toBe(400);
    expect((await signIn('max@example.com', PASSWORD, from('192.0.2.51'))).status).toBe(200);

    // IPv6 addresses count per /64: rotating the last 64 bits does not dodge the check.
    for (let i = 0; i < 3; i++)
      await signIn(`v6-${i}@example.com`, 'wrong guess', from(`2001:db8:1:2::${i + 1}`));
    expect((await signIn('max@example.com', PASSWORD, from('2001:db8:1:2:ffff::9'))).status).toBe(400);
    expect((await signIn('max@example.com', PASSWORD, from('2001:db8:1:3::1'))).status).toBe(200);
  });
});

describe('withTrustedClientIp', () => {
  it('replaces a client-sent x-pdfnova-client-ip with the proxy-reported address', () => {
    const headers = new Headers({
      'x-pdfnova-client-ip': '6.6.6.6',
      'x-forwarded-for': '6.6.6.6, 203.0.113.9',
    });
    expect(withTrustedClientIp(headers).get('x-pdfnova-client-ip')).toBe('203.0.113.9');
    expect(
      withTrustedClientIp(new Headers({ 'x-pdfnova-client-ip': '6.6.6.6' })).has('x-pdfnova-client-ip'),
    ).toBe(false);
  });
});
