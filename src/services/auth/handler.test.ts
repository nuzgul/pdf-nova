import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIMIT_COOKIE, verifyLimitTicket } from './limit-ticket';
import { MAX_AUTH_BODY_BYTES, readBoundedBody, withBasePathInUrl } from './handler';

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

const signUp = (h: { handleAuthRequest: (r: Request) => Promise<Response> }, email: string) =>
  h.handleAuthRequest(
    nextRequest('/api/auth/sign-up/email', { body: { name: 'Test', email, password: PASSWORD } }),
  );

const signInBody = (email: string, password: string) => ({ body: { email, password } });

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

  it('works under a folder: sign-up sets a Secure cookie scoped to that folder', async () => {
    const h = await load({ AUTH_SECRET: SECRET });
    const response = await signUp(h, 'jane@example.com');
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
    const response = await signUp(h, 'jane@example.com');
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

describe('session limit flow (Enterprise)', () => {
  async function enterpriseUserAtLimit() {
    const h = await load({ AUTH_SECRET: SECRET });
    await signUp(h, 'boss@example.com');
    await signUp(h, 'bystander@example.com');
    const db = new DatabaseSync(h.dbPath);
    db.prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise', 'boss@example.com');
    for (let i = 0; i < 3; i++) {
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
