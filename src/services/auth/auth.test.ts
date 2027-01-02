import { describe, expect, it } from 'vitest';
import type { PlanId } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';
import { resolveAuthSettings } from './config';
import { openAuthDatabase } from './database';
import { createMigratedAuth } from './instance';
import type { Mail } from './mailer';

const SECRET = 'test-secret-'.padEnd(48, 'x');
const PASSWORD = 'a long enough passphrase';

interface Options {
  site?: { url: string; basePath: string };
  mail?: boolean;
  env?: Record<string, string>;
}

async function setup({
  site = { url: 'http://localhost:3000', basePath: '' },
  mail = false,
  env = {},
}: Options = {}) {
  const status = resolveAuthSettings(
    {
      NODE_ENV: 'production',
      AUTH_SECRET: SECRET,
      ...(mail ? { SMTP_HOST: 'smtp.example.org', SMTP_FROM: 'PDF NOVA <no-reply@example.org>' } : {}),
      ...env,
    },
    site,
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const sent: Mail[] = [];
  const auth = await createMigratedAuth(
    status.settings,
    db,
    mail ? async (m) => void sent.push(m) : undefined,
  );
  return { auth, db, sent, settings: status.settings };
}

type Ctx = Awaited<ReturnType<typeof setup>>;

async function signUp(ctx: Ctx, email: string, name = 'Test Person') {
  return ctx.auth.api.signUpEmail({ body: { name, email, password: PASSWORD } });
}

const signIn = (ctx: Ctx, email: string, password = PASSWORD) =>
  ctx.auth.api.signInEmail({ body: { email, password } });

function setPlan(ctx: Ctx, email: string, plan: PlanId) {
  ctx.db.prepare('UPDATE user SET plan = ? WHERE email = ?').run(plan, email);
}

const count = (ctx: Ctx, sql: string, ...args: string[]) =>
  (ctx.db.prepare(sql).get(...args) as { n: number }).n;

/** The error Better Auth threw (an APIError with a body code), or undefined. */
async function failure(run: () => Promise<unknown>) {
  try {
    await run();
  } catch (error) {
    const e = error as { status?: string; statusCode?: number; body?: { code?: string; message?: string } };
    return { status: e.statusCode, code: e.body?.code, message: e.body?.message };
  }
}

describe('email and password accounts', () => {
  it('signs up, stores a Free plan and an unverified email, and signs in', async () => {
    const ctx = await setup();
    const created = await signUp(ctx, 'jane@example.com');
    expect(created.user.email).toBe('jane@example.com');
    const row = ctx.db
      .prepare('SELECT plan, emailVerified FROM user WHERE email = ?')
      .get('jane@example.com') as {
      plan: string;
      emailVerified: number;
    };
    expect(row).toEqual({ plan: 'free', emailVerified: 0 });
    const signedIn = await signIn(ctx, 'jane@example.com');
    expect(signedIn.token).toBeTruthy();
  });

  it('never stores the password in plain text', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    const stored = (ctx.db.prepare('SELECT password FROM account').get() as { password: string }).password;
    expect(stored).not.toContain(PASSWORD);
    expect(stored.length).toBeGreaterThan(60);
  });

  it('answers wrong password and unknown email identically (no account enumeration)', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    const wrongPassword = await failure(() => signIn(ctx, 'jane@example.com', 'definitely not the password'));
    const unknownEmail = await failure(() => signIn(ctx, 'nobody@example.com'));
    expect(wrongPassword).toBeDefined();
    expect(unknownEmail).toEqual(wrongPassword);
    expect(wrongPassword?.status).toBe(401);
  });

  it('rejects absurdly long names', async () => {
    const ctx = await setup();
    const long = await failure(() => signUp(ctx, 'jane@example.com', 'N'.repeat(101)));
    expect(long).toMatchObject({ status: 400, code: 'NAME_TOO_LONG' });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(0);
  });

  it('rejects weak passwords with a clear reason', async () => {
    const ctx = await setup();
    const common = await failure(() =>
      ctx.auth.api.signUpEmail({ body: { name: 'A', email: 'a@example.com', password: 'Password123' } }),
    );
    expect(common).toMatchObject({ status: 400, code: 'PASSWORD_TOO_WEAK' });
    const short = await failure(() =>
      ctx.auth.api.signUpEmail({ body: { name: 'A', email: 'a@example.com', password: 'short' } }),
    );
    expect(short?.status).toBe(400);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(0);
  });

  it('applies the password policy when the password is changed', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    const { headers } = await ctx.auth.api.signInEmail({
      body: { email: 'jane@example.com', password: PASSWORD },
      returnHeaders: true,
    });
    const cookie = headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    const weak = await failure(() =>
      ctx.auth.api.changePassword({
        body: { currentPassword: PASSWORD, newPassword: 'qwerty12345' },
        headers: new Headers({ cookie }),
      }),
    );
    expect(weak).toMatchObject({ code: 'PASSWORD_TOO_WEAK' });
    await ctx.auth.api.changePassword({
      body: { currentPassword: PASSWORD, newPassword: 'a brand new passphrase' },
      headers: new Headers({ cookie }),
    });
    expect(await failure(() => signIn(ctx, 'jane@example.com'))).toBeDefined();
    expect((await signIn(ctx, 'jane@example.com', 'a brand new passphrase')).token).toBeTruthy();
  });
});

describe('privilege escalation', () => {
  it('lets nobody pick their own plan, at sign-up or afterwards', async () => {
    const ctx = await setup();
    // Better Auth rejects (or ignores) fields that are not marked as user input: `plan` is not.
    const attempt = await failure(() =>
      ctx.auth.api.signUpEmail({
        body: { name: 'Eve', email: 'eve@example.com', password: PASSWORD, plan: 'enterprise' } as never,
      }),
    );
    const row = ctx.db.prepare('SELECT plan FROM user WHERE email = ?').get('eve@example.com') as
      { plan: string } | undefined;
    expect(attempt !== undefined || row?.plan === 'free').toBe(true);
    if (row) expect(row.plan).toBe('free');

    await signUp(ctx, 'mallory@example.com');
    const { headers } = await ctx.auth.api.signInEmail({
      body: { email: 'mallory@example.com', password: PASSWORD },
      returnHeaders: true,
    });
    const cookie = headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    await failure(() =>
      ctx.auth.api.updateUser({
        body: { name: 'Mallory', plan: 'enterprise' } as never,
        headers: new Headers({ cookie }),
      }),
    );
    expect(
      (ctx.db.prepare('SELECT plan FROM user WHERE email = ?').get('mallory@example.com') as { plan: string })
        .plan,
    ).toBe('free');
  });
});

describe('session limit (Enterprise: 4)', () => {
  it('has the limit in the plan definitions, Enterprise only', () => {
    expect(EntitlementService.limit({ planId: 'free' }, 'maxSessions')).toBeNull();
    expect(EntitlementService.limit({ planId: 'pro' }, 'maxSessions')).toBeNull();
    expect(EntitlementService.limit({ planId: 'enterprise' }, 'maxSessions')).toBe(4);
    expect(EntitlementService.sessionLimitReached({ planId: 'enterprise' }, 3)).toBe(false);
    expect(EntitlementService.sessionLimitReached({ planId: 'enterprise' }, 4)).toBe(true);
    expect(EntitlementService.sessionLimitReached({ planId: 'pro' }, 400)).toBe(false);
  });

  it('refuses the 5th session on the server and lets sign-in work again once one is removed', async () => {
    const ctx = await setup();
    await signUp(ctx, 'boss@example.com'); // sign-up never signs anyone in
    await signIn(ctx, 'boss@example.com'); // session 1 (still Free when it is created)
    setPlan(ctx, 'boss@example.com', 'enterprise');
    for (let i = 0; i < 3; i++) await signIn(ctx, 'boss@example.com'); // sessions 2-4
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);

    const refused = await failure(() => signIn(ctx, 'boss@example.com'));
    expect(refused).toMatchObject({
      status: 403,
      code: 'SESSION_LIMIT_REACHED',
      message: 'You already have 4 active sessions.',
    });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);

    ctx.db.prepare('DELETE FROM session WHERE id = (SELECT id FROM session LIMIT 1)').run();
    expect((await signIn(ctx, 'boss@example.com')).token).toBeTruthy();
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);
  });

  it('does not count expired sessions', async () => {
    const ctx = await setup();
    await signUp(ctx, 'boss@example.com');
    setPlan(ctx, 'boss@example.com', 'enterprise');
    for (let i = 0; i < 4; i++) await signIn(ctx, 'boss@example.com');
    ctx.db
      .prepare('UPDATE session SET expiresAt = ? WHERE id = (SELECT id FROM session LIMIT 1)')
      .run(new Date(Date.now() - 60_000).toISOString());
    expect((await signIn(ctx, 'boss@example.com')).token).toBeTruthy();
  });

  it('counts each user separately', async () => {
    const ctx = await setup();
    await signUp(ctx, 'a@example.com');
    await signUp(ctx, 'b@example.com');
    setPlan(ctx, 'a@example.com', 'enterprise');
    setPlan(ctx, 'b@example.com', 'enterprise');
    for (let i = 0; i < 4; i++) {
      await signIn(ctx, 'a@example.com');
      await signIn(ctx, 'b@example.com');
    }
    expect((await failure(() => signIn(ctx, 'a@example.com')))?.code).toBe('SESSION_LIMIT_REACHED');
    expect((await failure(() => signIn(ctx, 'b@example.com')))?.code).toBe('SESSION_LIMIT_REACHED');
  });

  it.each<PlanId>(['free', 'pro'])('has no limit on the %s plan', async (plan) => {
    const ctx = await setup();
    await signUp(ctx, 'user@example.com');
    setPlan(ctx, 'user@example.com', plan);
    for (let i = 0; i < 8; i++) await signIn(ctx, 'user@example.com');
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(8);
  });

  it('treats an unknown stored plan as Free (never grants or limits by accident)', async () => {
    const ctx = await setup();
    await signUp(ctx, 'user@example.com');
    ctx.db.prepare("UPDATE user SET plan = 'platinum'").run();
    for (let i = 0; i < 6; i++) await signIn(ctx, 'user@example.com');
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(6);
  });
});

describe('social providers (no network: the sign-in redirect only)', () => {
  const site = { url: 'https://mwt-services.fr/pdf-nova', basePath: '/pdf-nova' };
  const env = {
    GOOGLE_CLIENT_ID: 'google-id',
    GOOGLE_CLIENT_SECRET: 'google-secret',
    MICROSOFT_CLIENT_ID: 'ms-id',
    MICROSOFT_CLIENT_SECRET: 'ms-secret',
    FACEBOOK_CLIENT_ID: 'fb-id',
    FACEBOOK_CLIENT_SECRET: 'fb-secret',
    APPLE_CLIENT_ID: 'fr.example.web',
    APPLE_CLIENT_SECRET: 'apple-secret-jwt',
  };

  it.each([
    ['google', 'accounts.google.com'],
    ['microsoft', 'login.microsoftonline.com'],
    ['facebook', 'facebook.com'],
    ['apple', 'appleid.apple.com'],
  ])('%s starts a redirect to the provider with the documented callback URL', async (provider, host) => {
    const ctx = await setup({ site, env });
    const result = await ctx.auth.api.signInSocial({
      body: { provider: provider as 'google', callbackURL: '/pdf-nova/account' },
    });
    expect(result.redirect).toBe(true);
    const url = new URL(result.url!);
    expect(url.hostname.endsWith(host)).toBe(true);
    expect(url.searchParams.get('redirect_uri')).toBe(
      `https://mwt-services.fr/pdf-nova/api/auth/callback/${provider}`,
    );
    expect(url.searchParams.get('client_id')).toBeTruthy();
    expect(url.searchParams.get('state')).toBeTruthy(); // CSRF state is bound to the sign-in
    if (provider === 'google' || provider === 'microsoft')
      expect(url.searchParams.get('code_challenge')).toBeTruthy(); // PKCE
    if (provider === 'microsoft') expect(url.pathname).toContain('/common/');
  });

  it('refuses a provider that is not configured', async () => {
    const ctx = await setup({ site, env: { GOOGLE_CLIENT_ID: 'g', GOOGLE_CLIENT_SECRET: 's' } });
    const result = await failure(() =>
      ctx.auth.api.signInSocial({ body: { provider: 'facebook', callbackURL: '/pdf-nova/account' } }),
    );
    expect(result?.status).toBe(404);
  });

  it('refuses a callback URL on another site (open redirect)', async () => {
    const ctx = await setup({ site, env });
    const response = await ctx.auth.handler(
      new Request('https://mwt-services.fr/pdf-nova/api/auth/sign-in/social', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'https://mwt-services.fr' },
        body: JSON.stringify({ provider: 'google', callbackURL: 'https://evil.example/' }),
      }),
    );
    expect(response.status).toBe(403);
  });

  it('refuses to merge an unverified Facebook identity into an existing verified account', async () => {
    // Better Auth links only when the provider reports a verified email and the local one is verified.
    const ctx = await setup({ site, env });
    const options = ctx.auth.options;
    expect(options.account?.accountLinking?.trustedProviders).toEqual([]);
    expect(options.account?.accountLinking?.allowDifferentEmails).toBe(false);
    const facebook = options.socialProviders?.facebook;
    const map = facebook?.mapProfileToUser as ((profile: unknown) => unknown) | undefined;
    const profile = await map?.({ email_verified: true });
    expect(profile).toEqual({ emailVerified: false });
  });
});

describe('HTTP behaviour', () => {
  const post = (ctx: Ctx, path: string, body: unknown, origin = ctx.settings.origin) =>
    ctx.auth.handler(
      new Request(`${ctx.settings.origin}${ctx.settings.authPath}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin },
        body: JSON.stringify(body),
      }),
    );

  /** Sign-up never signs anyone in; this creates the account and returns the response of the sign-in that follows. */
  const signUpThenIn = async (ctx: Ctx) => {
    const created = await post(ctx, '/sign-up/email', {
      name: 'Jane',
      email: 'jane@example.com',
      password: PASSWORD,
    });
    expect(created.status).toBe(200);
    expect(created.headers.getSetCookie().some((c) => c.includes('session_token'))).toBe(false);
    return post(ctx, '/sign-in/email', { email: 'jane@example.com', password: PASSWORD });
  };

  it('serves under the base path with HttpOnly, SameSite=Lax cookies limited to that path', async () => {
    const ctx = await setup({ site: { url: 'http://localhost:3000/pdf-nova', basePath: '/pdf-nova' } });
    expect(ctx.settings.authPath).toBe('/pdf-nova/api/auth');
    const response = await signUpThenIn(ctx);
    expect(response.status).toBe(200);
    const cookie = response.headers.getSetCookie().find((c) => c.includes('session_token'));
    expect(cookie).toMatch(/^pdfnova\.session_token=/);
    expect(cookie).toMatch(/Path=\/pdf-nova(;|$)/i);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).not.toMatch(/Secure/i); // plain http locally
  });

  it('marks cookies Secure with the __Secure- prefix on an https site', async () => {
    const ctx = await setup({ site: { url: 'https://mwt-services.fr/pdf-nova', basePath: '/pdf-nova' } });
    const response = await signUpThenIn(ctx);
    const cookie = response.headers.getSetCookie().find((c) => c.includes('session_token'));
    expect(cookie).toMatch(/^__Secure-pdfnova\.session_token=/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/Path=\/pdf-nova(;|$)/i);
  });

  it('refuses state-changing requests from another origin (CSRF)', async () => {
    const ctx = await setup();
    const created = await signUpThenIn(ctx);
    const cookie = created.headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    const change = (origin: string) =>
      ctx.auth.handler(
        new Request(`${ctx.settings.origin}${ctx.settings.authPath}/update-user`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', origin, cookie },
          body: JSON.stringify({ name: 'Hacked' }),
        }),
      );
    expect((await change('https://evil.example')).status).toBe(403);
    expect(ctx.db.prepare('SELECT name FROM user').get()).toEqual({ name: 'Jane' });
    expect((await change(ctx.settings.origin)).status).toBe(200);
    expect(ctx.db.prepare('SELECT name FROM user').get()).toEqual({ name: 'Hacked' });
  });

  it('refuses a cross-site page navigating to the sign-in endpoint (login CSRF)', async () => {
    const ctx = await setup();
    const response = await ctx.auth.handler(
      new Request(`${ctx.settings.origin}${ctx.settings.authPath}/sign-up/email`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'sec-fetch-site': 'cross-site',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-dest': 'document',
        },
        body: JSON.stringify({ name: 'Eve', email: 'eve@example.com', password: PASSWORD }),
      }),
    );
    expect(response.status).toBe(403);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(0);
  });

  it('refuses a form or no-cors POST that carries a foreign Origin', async () => {
    const ctx = await setup();
    const response = await ctx.auth.handler(
      new Request(`${ctx.settings.origin}${ctx.settings.authPath}/sign-up/email`, {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
          origin: 'https://evil.example',
          'sec-fetch-site': 'cross-site',
          'sec-fetch-mode': 'no-cors',
        },
        body: 'name=Eve&email=eve%40example.com&password=a+long+enough+passphrase',
      }),
    );
    expect(response.status).toBe(403);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(0);
  });

  it('does not expose endpoints that would hand tokens to the browser', async () => {
    const ctx = await setup();
    for (const path of ['/get-session', '/list-sessions', '/get-access-token', '/account-info', '/error']) {
      const response = await ctx.auth.handler(
        new Request(`${ctx.settings.origin}${ctx.settings.authPath}${path}`, { method: 'GET' }),
      );
      expect(response.status, path).toBe(404);
    }
  });

  it('takes the client address from our trusted header, not X-Forwarded-For (rate-limit bucket)', async () => {
    const ctx = await setup();
    const attempt = (xff: string, ip: string) =>
      ctx.auth.handler(
        new Request(`${ctx.settings.origin}${ctx.settings.authPath}/sign-in/email`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            origin: ctx.settings.origin,
            'x-forwarded-for': xff,
            'x-pdfnova-client-ip': ip,
          },
          body: JSON.stringify({ email: 'nobody@example.com', password: 'whatever it is' }),
        }),
      );
    let limited = 0;
    // Same trusted address, a different forged X-Forwarded-For every time: must still hit the limit.
    for (let i = 0; i < 14; i++)
      if ((await attempt(`198.51.100.${i}`, '203.0.113.7')).status === 429) limited++;
    expect(limited).toBeGreaterThan(0);
    // A different trusted address has its own allowance.
    expect((await attempt('198.51.100.1', '203.0.113.8')).status).not.toBe(429);
  });
});

describe('account deletion', () => {
  it('removes the user, their sessions and their sign-in methods', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    await signUp(ctx, 'other@example.com');
    const { headers } = await ctx.auth.api.signInEmail({
      body: { email: 'jane@example.com', password: PASSWORD },
      returnHeaders: true,
    });
    const cookie = headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    await ctx.auth.api.deleteUser({ body: { password: PASSWORD }, headers: new Headers({ cookie }) });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user WHERE email = ?', 'jane@example.com')).toBe(0);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session WHERE userId NOT IN (SELECT id FROM user)')).toBe(0);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM account WHERE userId NOT IN (SELECT id FROM user)')).toBe(0);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(1); // the other person is untouched
    expect(await failure(() => signIn(ctx, 'jane@example.com'))).toMatchObject({ status: 401 });
  });

  it('requires the password, even with a fresh session', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    const { headers } = await ctx.auth.api.signInEmail({
      body: { email: 'jane@example.com', password: PASSWORD },
      returnHeaders: true,
    });
    const cookie = headers
      .getSetCookie()
      .map((c) => c.split(';')[0])
      .join('; ');
    const noPassword = await failure(() =>
      ctx.auth.api.deleteUser({ body: {}, headers: new Headers({ cookie }) }),
    );
    expect(noPassword).toMatchObject({ code: 'PASSWORD_REQUIRED' });
    const wrong = await failure(() =>
      ctx.auth.api.deleteUser({ body: { password: 'not the password!!' }, headers: new Headers({ cookie }) }),
    );
    expect(wrong?.status).toBe(400);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(1);
  });
});

describe('with email configured (SMTP)', () => {
  const tokenFrom = (url: string) =>
    new URL(url).searchParams.get('token') ?? new URL(url).pathname.split('/').pop()!;

  it('requires a verified email before the first sign-in, then lets the person in', async () => {
    const ctx = await setup({ mail: true });
    await signUp(ctx, 'jane@example.com');
    await new Promise((r) => setTimeout(r, 20)); // mail is sent in the background
    const verification = ctx.sent.find((m) => m.subject.startsWith('Verify'));
    expect(verification?.to).toBe('jane@example.com');
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0); // no session until verified

    expect(await failure(() => signIn(ctx, 'jane@example.com'))).toMatchObject({
      status: 403,
      code: 'EMAIL_NOT_VERIFIED',
    });

    const url = verification!.text.match(/https?:\/\/\S+/)![0];
    await ctx.auth.api.verifyEmail({ query: { token: tokenFrom(url) } });
    expect((await signIn(ctx, 'jane@example.com')).token).toBeTruthy();
    expect(
      (ctx.db.prepare('SELECT emailVerified FROM user').get() as { emailVerified: number }).emailVerified,
    ).toBe(1);
  });

  it('answers a sign-up with an existing address like a new one, and warns the owner instead', async () => {
    const ctx = await setup({ mail: true });
    await signUp(ctx, 'jane@example.com');
    const again = await failure(() => signUp(ctx, 'jane@example.com', 'Someone Else'));
    expect(again).toBeUndefined(); // no "user already exists" leak
    await new Promise((r) => setTimeout(r, 20));
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(1);
    expect(ctx.sent.some((m) => m.subject.includes('already have'))).toBe(true);
  });

  it('resets a password through a single-use emailed link and ends other sessions', async () => {
    const ctx = await setup({ mail: true });
    await signUp(ctx, 'jane@example.com');
    ctx.db.prepare('UPDATE user SET emailVerified = 1').run();
    await signIn(ctx, 'jane@example.com');
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);

    await ctx.auth.api.requestPasswordReset({
      body: { email: 'jane@example.com', redirectTo: '/reset-password' },
    });
    await new Promise((r) => setTimeout(r, 20));
    const mail = ctx.sent.find((m) => m.subject.startsWith('Reset'));
    expect(mail?.to).toBe('jane@example.com');
    const token = tokenFrom(mail!.text.match(/https?:\/\/\S+/)![0].split('?')[0]!);

    const weak = await failure(() =>
      ctx.auth.api.resetPassword({ body: { newPassword: 'password123', token } }),
    );
    expect(weak).toMatchObject({ code: 'PASSWORD_TOO_WEAK' });

    await ctx.auth.api.resetPassword({ body: { newPassword: 'my new long passphrase', token } });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0);
    expect(await failure(() => signIn(ctx, 'jane@example.com'))).toBeDefined();
    expect((await signIn(ctx, 'jane@example.com', 'my new long passphrase')).token).toBeTruthy();

    const reused = await failure(() =>
      ctx.auth.api.resetPassword({ body: { newPassword: 'yet another passphrase', token } }),
    );
    expect(reused).toBeDefined();
  });

  it('does not reveal whether an address has an account when a reset is requested', async () => {
    const ctx = await setup({ mail: true });
    await signUp(ctx, 'jane@example.com');
    const known = await ctx.auth.api.requestPasswordReset({
      body: { email: 'jane@example.com', redirectTo: '/reset-password' },
    });
    const unknown = await ctx.auth.api.requestPasswordReset({
      body: { email: 'nobody@example.com', redirectTo: '/reset-password' },
    });
    expect(unknown).toEqual(known);
  });
});

describe('without email configured', () => {
  it('lets people sign up and sign in, and keeps the email marked unverified', async () => {
    const ctx = await setup();
    await signUp(ctx, 'jane@example.com');
    expect((await signIn(ctx, 'jane@example.com')).user.emailVerified).toBe(false);
    expect(ctx.sent).toHaveLength(0);
  });
});

describe('redirect targets stay inside the app (a shared domain must not receive our tokens)', () => {
  const site = { url: 'https://mwt-services.fr/pdf-nova', basePath: '/pdf-nova' };
  const env = { RATE_LIMIT_AUTH_PER_MINUTE: '0' }; // many requests in a row; the limiter is not what is tested
  const sleep = (ms = 20) => new Promise((r) => setTimeout(r, ms));
  const request = (
    ctx: Ctx,
    method: string,
    path: string,
    body?: unknown,
    headers: Record<string, string> = {},
  ) =>
    ctx.auth.handler(
      new Request(`${ctx.settings.origin}${ctx.settings.authPath}${path}`, {
        method,
        headers: { 'content-type': 'application/json', origin: ctx.settings.origin, ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );
  const get = (ctx: Ctx, path: string) =>
    request(ctx, 'GET', path, undefined, { 'content-type': 'text/plain' });
  const ownerWithMail = async () => {
    const ctx = await setup({ site, mail: true, env });
    await signUp(ctx, 'victim@example.com');
    ctx.db.prepare('UPDATE user SET emailVerified = 1').run();
    ctx.sent.length = 0;
    return ctx;
  };

  it('does not email a reset link whose token would be handed to another app on the domain', async () => {
    const ctx = await ownerWithMail();
    for (const redirectTo of [
      '/kachouri/?p=1',
      'https://mwt-services.fr/kachouri/?p=1',
      '/pdf-nova/../kachouri/',
      '/pdf-nova/%2e%2e/kachouri/',
      '//evil.example/',
      'https://evil.example/',
      '/pdf-novax/',
    ]) {
      const response = await request(ctx, 'POST', '/request-password-reset', {
        email: 'victim@example.com',
        redirectTo,
      });
      // Foreign origins are already stopped by Better Auth's own origin check (403); every target on OUR
      // origin that is not under /pdf-nova is stopped by ours (400), which is what this fix is about.
      expect([400, 403], redirectTo).toContain(response.status);
    }
    const sibling = await request(ctx, 'POST', '/request-password-reset', {
      email: 'victim@example.com',
      redirectTo: '/kachouri/?p=1',
    });
    expect(sibling.status).toBe(400);
    expect(await sibling.json()).toMatchObject({ code: 'INVALID_REDIRECT' });
    await sleep();
    expect(ctx.sent).toHaveLength(0);
  });

  it('still sends a reset link whose token lands on our own reset page', async () => {
    const ctx = await ownerWithMail();
    const response = await request(ctx, 'POST', '/request-password-reset', {
      email: 'victim@example.com',
      redirectTo: '/pdf-nova/reset-password',
    });
    expect(response.status).toBe(200);
    await sleep();
    const link = ctx.sent[0]!.text.match(/https?:\/\/\S+/)![0];
    const followed = await ctx.auth.handler(new Request(link, { method: 'GET' }));
    expect(followed.status).toBe(302);
    const location = followed.headers.get('location')!;
    expect(location.startsWith('https://mwt-services.fr/pdf-nova/reset-password?token=')).toBe(true);
  });

  it.each(['callbackURL', 'redirectTo', 'errorCallbackURL', 'newUserCallbackURL'])(
    'refuses %s outside the app, in the body and in the query, on every endpoint',
    async (key) => {
      const ctx = await setup({ site, env });
      for (const target of ['/kachouri/', 'https://mwt-services.fr/kachouri/', '//evil.example', '/\\evil']) {
        const inBody = await request(ctx, 'POST', '/sign-in/email', {
          email: 'nobody@example.com',
          password: PASSWORD,
          [key]: target,
        });
        expect([400, 403], `${key}=${target} (body)`).toContain(inBody.status);
        const q = encodeURIComponent(target);
        expect((await get(ctx, `/reset-password/sometoken?${key}=${q}`)).status, `${key}=${target}`).toBe(
          400,
        );
        expect((await get(ctx, `/verify-email?token=x&${key}=${q}`)).status, `${key}=${target}`).toBe(400);
      }
      // A repeated parameter cannot smuggle one past the check.
      const twice = await get(ctx, `/reset-password/sometoken?${key}=/pdf-nova/account&${key}=/kachouri/`);
      expect(twice.status).toBe(400);
    },
  );

  it('lets the app’s own callback URLs through', async () => {
    const ctx = await setup({ site, env });
    const response = await get(
      ctx,
      `/reset-password/sometoken?callbackURL=${encodeURIComponent('/pdf-nova/reset-password')}`,
    );
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe(
      'https://mwt-services.fr/pdf-nova/reset-password?error=INVALID_TOKEN',
    );
  });

  it('refuses a request whose Referer is another app on the same domain, but not the app’s own pages', async () => {
    const ctx = await setup({ site, env });
    const signInFrom = (referer?: string) =>
      request(
        ctx,
        'POST',
        '/sign-in/email',
        { email: 'nobody@example.com', password: PASSWORD },
        referer ? { referer } : {},
      );
    expect((await signInFrom('https://mwt-services.fr/kachouri/?p=1')).status).toBe(403);
    expect((await signInFrom('https://mwt-services.fr/pdf-novax/')).status).toBe(403);
    expect((await signInFrom('https://mwt-services.fr/')).status).toBe(403);
    expect((await signInFrom('https://mwt-services.fr/pdf-nova/sign-in?next=%2Faccount')).status).toBe(401);
    expect((await signInFrom()).status).toBe(401); // no Referer: nothing to judge (see docs/ACCOUNTS.md)
  });
});

describe('pre-registered social identities (account pre-hijacking)', () => {
  const sleep = (ms = 20) => new Promise((r) => setTimeout(r, ms));
  const tokenFrom = (url: string) =>
    new URL(url).searchParams.get('token') ?? new URL(url).pathname.split('/').pop()!;
  const accountsOf = (ctx: Ctx, email: string) =>
    (
      ctx.db
        .prepare(
          'SELECT a.providerId FROM account a JOIN user u ON u.id = a.userId WHERE u.email = ? ORDER BY a.providerId',
        )
        .all(email) as { providerId: string }[]
    ).map((row) => row.providerId);

  /** Somebody signs in with Facebook using an address that is not theirs: Facebook never vouches for it. */
  async function squat(ctx: Ctx, email: string, emailVerified = false, providerId = 'facebook') {
    const internal = (await ctx.auth.$context).internalAdapter;
    const created = await internal.createOAuthUser(
      { email, name: 'Mallory', emailVerified },
      { providerId, accountId: `${providerId}-attacker` },
    );
    // A session the squatter holds. Inserted directly: sessions can only be created inside an endpoint.
    ctx.db
      .prepare(
        'INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, userId) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(
        `squat-${providerId}`,
        new Date(Date.now() + 86_400_000).toISOString(),
        `squat-token-${providerId}`,
        new Date().toISOString(),
        new Date().toISOString(),
        created.user.id,
      );
    return created.user.id;
  }

  async function resetPasswordByMail(ctx: Ctx, email: string, newPassword: string) {
    await ctx.auth.api.requestPasswordReset({ body: { email, redirectTo: '/reset-password' } });
    await sleep();
    const mail = ctx.sent.find((m) => m.subject.startsWith('Reset'))!;
    const token = tokenFrom(mail.text.match(/https?:\/\/\S+/)![0].split('?')[0]!);
    await ctx.auth.api.resetPassword({ body: { newPassword, token } });
  }

  it('drops the squatter’s Facebook link and sessions when the real owner resets the password', async () => {
    const ctx = await setup({ mail: true });
    await squat(ctx, 'victim@example.com');
    expect(accountsOf(ctx, 'victim@example.com')).toEqual(['facebook']);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);

    await resetPasswordByMail(ctx, 'victim@example.com', 'the owner’s new passphrase');

    expect(accountsOf(ctx, 'victim@example.com')).toEqual(['credential']); // only what the owner just set
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0);
  });

  it('drops the squatter’s Facebook link and sessions when the real owner verifies the address', async () => {
    const ctx = await setup({ mail: true });
    await squat(ctx, 'victim@example.com');

    await ctx.auth.api.sendVerificationEmail({ body: { email: 'victim@example.com' } });
    await sleep();
    const mail = ctx.sent.find((m) => m.subject.startsWith('Verify'))!;
    await ctx.auth.api.verifyEmail({ query: { token: tokenFrom(mail.text.match(/https?:\/\/\S+/)![0]) } });

    expect(accountsOf(ctx, 'victim@example.com')).toEqual([]);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0);
    expect(
      (ctx.db.prepare('SELECT emailVerified FROM user').get() as { emailVerified: number }).emailVerified,
    ).toBe(1);
  });

  it('leaves the sign-in methods of an already verified account alone', async () => {
    const ctx = await setup({ mail: true });
    await squat(ctx, 'jane@example.com', true, 'google'); // Google vouched for this address
    await resetPasswordByMail(ctx, 'jane@example.com', 'a brand new passphrase');
    expect(accountsOf(ctx, 'jane@example.com')).toEqual(['credential', 'google']);
  });
});

describe('sign-up answers the same for new and existing addresses, mail or not', () => {
  it.each([false, true])('with mail configured: %s', async (mail) => {
    const ctx = await setup({ mail });
    const first = await signUp(ctx, 'jane@example.com');
    const repeated = await failure(() => signUp(ctx, 'jane@example.com', 'Someone Else'));
    expect(repeated).toBeUndefined(); // no 422 USER_ALREADY_EXISTS
    const again = await signUp(ctx, 'jane@example.com', 'Someone Else');
    expect(first.token).toBeNull();
    expect(again.token).toBeNull();
    expect(Object.keys(again.user).sort()).toEqual(Object.keys(first.user).sort());
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user')).toBe(1);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0); // sign-up never signs anyone in
  });
});

describe('session limit under parallel sign-ins', () => {
  it('revokes sessions that other sign-ins slipped in between the check and the insert, and refuses this sign-in', async () => {
    // One Node process finishes check + insert without yielding, so the race is forced: just before this
    // sign-in's session row is written, two other sign-ins (that passed the check earlier) write theirs.
    const ctx = await setup();
    await signUp(ctx, 'boss@example.com');
    setPlan(ctx, 'boss@example.com', 'enterprise');
    for (let i = 0; i < 3; i++) await signIn(ctx, 'boss@example.com'); // 3 of 4
    const userId = (ctx.db.prepare('SELECT id FROM user').get() as { id: string }).id;
    // Fixed ages, so the order does not depend on how fast the test runs: earlier sign-ins 60 s ago, racers 10 s ago.
    ctx.db.prepare('UPDATE session SET createdAt = ?').run(new Date(Date.now() - 60_000).toISOString());
    const realPrepare = ctx.db.prepare.bind(ctx.db);
    let armed = true;
    ctx.db.prepare = ((sql: string) => {
      if (armed && /insert into\s+"?session"?\s/i.test(sql)) {
        armed = false;
        for (const name of ['racer-a', 'racer-b']) {
          const when = new Date(Date.now() - 10_000).toISOString();
          realPrepare(
            'INSERT INTO session (id, expiresAt, token, createdAt, updatedAt, userId) VALUES (?, ?, ?, ?, ?, ?)',
          ).run(name, new Date(Date.now() + 86_400_000).toISOString(), `token-${name}`, when, when, userId);
        }
      }
      return realPrepare(sql);
    }) as typeof ctx.db.prepare;

    const refused = await failure(() => signIn(ctx, 'boss@example.com'));
    expect(refused).toMatchObject({ status: 403, code: 'SESSION_LIMIT_REACHED' });
    // The oldest four stay: the three earlier sign-ins and the first racer. The newest two are revoked.
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);
    expect(count(ctx, "SELECT COUNT(*) AS n FROM session WHERE id = 'racer-a'")).toBe(1);
    expect(count(ctx, "SELECT COUNT(*) AS n FROM session WHERE id = 'racer-b'")).toBe(0);
  });

  it('keeps at most 4 sessions when sign-ins really run in parallel', async () => {
    const ctx = await setup();
    await signUp(ctx, 'boss@example.com');
    setPlan(ctx, 'boss@example.com', 'enterprise');
    await signIn(ctx, 'boss@example.com'); // 1 of 4

    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => signIn(ctx, 'boss@example.com')),
    );
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBeLessThanOrEqual(4);
    const answered = results.filter((r) => r.status === 'fulfilled');
    expect(answered.length).toBeGreaterThanOrEqual(1);
    // Nobody is told "signed in" with a session that no longer exists.
    for (const result of answered) {
      const token = (result as PromiseFulfilledResult<{ token: string }>).value.token;
      expect(count(ctx, 'SELECT COUNT(*) AS n FROM session WHERE token = ?', token)).toBe(1);
    }
    for (const result of results.filter((r) => r.status === 'rejected')) {
      const error = (result as PromiseRejectedResult).reason as {
        statusCode?: number;
        body?: { code?: string };
      };
      expect(error.statusCode).toBe(403);
      expect(error.body?.code).toBe('SESSION_LIMIT_REACHED');
    }
  });
});

describe('outgoing auth mail is capped per recipient', () => {
  it('sends at most 5 messages per address per hour and does not reveal that it stopped', async () => {
    const ctx = await setup({ mail: true });
    await signUp(ctx, 'jane@example.com'); // 1 verification mail
    await signUp(ctx, 'other@example.com');
    const reset = (email: string) =>
      ctx.auth.api.requestPasswordReset({ body: { email, redirectTo: '/reset-password' } });
    const answers: unknown[] = [];
    for (let i = 0; i < 8; i++) answers.push(await reset('Jane@example.com'));
    await new Promise((r) => setTimeout(r, 30));
    expect(ctx.sent.filter((m) => m.to === 'jane@example.com')).toHaveLength(5);
    expect(new Set(answers.map((a) => JSON.stringify(a))).size).toBe(1); // every answer looks the same
    expect(ctx.sent.filter((m) => m.to === 'other@example.com')).toHaveLength(1); // other people are unaffected
    await reset('other@example.com');
    await new Promise((r) => setTimeout(r, 30));
    expect(ctx.sent.filter((m) => m.to === 'other@example.com')).toHaveLength(2);
  });
});
