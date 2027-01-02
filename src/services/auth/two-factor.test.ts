import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { secretFromUri, totpCode } from '../../../tests/support/totp';
import { ApiError } from '@/services/api/errors';
import { deleteAccountWithChecks, disableTwoFactorWithCode, setAccountPassword } from './account-security';
import { type Auth, buildAuthOptions } from './auth';
import { resolveAuthSettings } from './config';
import { openAuthDatabase } from './database';
import { createMigratedAuth } from './instance';
import { ensureAdminSchema } from '../admin/schema';
import { ensureAnalyticsSchema } from '../analytics/analytics';
import { ensureSupportSchema } from '../support/schema';
import { authRequestState, type AuthRequestState } from './request-context';
import type { AccountSession } from './session';
import { twoFactorThrottle } from './signin-throttle';

const SECRET = 'test-secret-'.padEnd(48, 'x');
const PASSWORD = 'a long enough passphrase';
const NEW_PASSWORD = 'another long passphrase';

interface Options {
  site?: { url: string; basePath: string };
  google?: boolean;
}

function settingsFor({ site = { url: 'http://localhost:3000', basePath: '' }, google = false }: Options) {
  const status = resolveAuthSettings(
    {
      NODE_ENV: 'production',
      AUTH_SECRET: SECRET,
      // Better Auth's own per-IP limits are not what these tests are about (the requests carry no address anyway).
      RATE_LIMIT_AUTH_PER_MINUTE: '0',
      ...(google ? { GOOGLE_CLIENT_ID: 'google-id', GOOGLE_CLIENT_SECRET: 'google-secret' } : {}),
    },
    site,
  );
  if (!status.configured) throw new Error('not configured');
  return status.settings;
}

async function setup(options: Options = {}) {
  const settings = settingsFor(options);
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(settings, db);
  return { auth, db, settings };
}

/** A Google that needs no network: the code exchange is stubbed (see `stubGoogleToken`) and the profile is ours. */
async function setupWithGoogle(profile: { email: string; name: string; sub: string; verified?: boolean }) {
  const settings = settingsFor({ google: true });
  const db = openAuthDatabase(':memory:');
  const options = buildAuthOptions(settings, db);
  const google = (options.socialProviders as Record<string, object>).google!;
  (options as { socialProviders: unknown }).socialProviders = {
    google: {
      ...google,
      getUserInfo: async () => ({
        user: {
          id: profile.sub,
          email: profile.email,
          name: profile.name,
          emailVerified: profile.verified ?? true,
        },
        data: { sub: profile.sub },
      }),
    },
  };
  await (await getMigrations(options)).runMigrations();
  // The site's own tables, which deleting an account erases from (support/retention.ts).
  ensureAdminSchema(db);
  ensureSupportSchema(db);
  ensureAnalyticsSchema(db);
  return { auth: betterAuth(options) as unknown as Auth, db, settings };
}

type Ctx = Awaited<ReturnType<typeof setup>>;

/** The part of a browser these tests need: a cookie jar, the site's Origin, and manual redirects. */
class Device {
  readonly jar = new Map<string, string>();
  constructor(
    private readonly auth: Auth,
    private readonly origin = 'http://localhost:3000',
  ) {}

  get cookie() {
    return [...this.jar].map(([name, value]) => `${name}=${value}`).join('; ');
  }

  get headers() {
    return new Headers({ cookie: this.cookie });
  }

  get sessionCookie() {
    return [...this.jar.keys()].find((name) => name.endsWith('.session_token'));
  }

  async fetch(path: string, init: { method?: string; body?: unknown; origin?: string | null } = {}) {
    const headers = new Headers({ 'content-type': 'application/json' });
    if (init.origin !== null) headers.set('origin', init.origin ?? this.origin);
    if (this.jar.size) headers.set('cookie', this.cookie);
    const response = await this.auth.handler(
      new Request(`${this.origin}/api/auth${path}`, {
        method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
        redirect: 'manual',
      }),
    );
    this.store(response);
    return response;
  }

  store(response: Response) {
    for (const line of response.headers.getSetCookie()) {
      const [pair = '', ...attributes] = line.split(';');
      const separator = pair.indexOf('=');
      const name = pair.slice(0, separator).trim();
      const value = pair.slice(separator + 1).trim();
      const gone = !value || attributes.some((attribute) => /^\s*max-age=0\s*$/i.test(attribute));
      if (gone) this.jar.delete(name);
      else this.jar.set(name, value);
    }
  }

  signIn(email: string, password = PASSWORD) {
    return this.fetch('/sign-in/email', { body: { email, password } });
  }
}

const body = async (response: Response) => (await response.json()) as Record<string, unknown>;
const count = (ctx: Ctx, sql: string, ...args: string[]) =>
  (ctx.db.prepare(sql).get(...args) as { n: number }).n;
const userId = (ctx: Ctx, email: string) =>
  (ctx.db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
const twoFactorEnabled = (ctx: Ctx, email: string) =>
  (ctx.db.prepare('SELECT twoFactorEnabled AS on_ FROM user WHERE email = ?').get(email) as { on_: number })
    .on_ === 1;
let counter = 0;
const uniqueEmail = () => `user${++counter}-${Math.random().toString(36).slice(2, 8)}@example.com`;

async function register(ctx: Ctx, email = uniqueEmail()) {
  await ctx.auth.api.signUpEmail({ body: { name: 'Test Person', email, password: PASSWORD } });
  return email;
}

/** An account that has switched two-factor on: its device (signed in), authenticator secret and backup codes. */
async function accountWithTwoFactor(ctx: Ctx, email?: string) {
  const address = await register(ctx, email);
  const device = new Device(ctx.auth);
  expect((await device.signIn(address)).status).toBe(200);
  const enabled = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
  const secret = secretFromUri(enabled.totpURI as string);
  expect((await device.fetch('/two-factor/verify-totp', { body: { code: totpCode(secret) } })).status).toBe(
    200,
  );
  return { email: address, device, secret, backupCodes: enabled.backupCodes as string[] };
}

/** Password step of a sign-in on a new device: returns the device holding the pending second step. */
async function startSignIn(ctx: Ctx, email: string) {
  const device = new Device(ctx.auth);
  const response = await device.signIn(email);
  return { device, response, json: await body(response) };
}

function session(ctx: Ctx, email: string, extra: Partial<AccountSession> = {}): AccountSession {
  const row = ctx.db
    .prepare('SELECT id, name, emailVerified, twoFactorEnabled FROM user WHERE email = ?')
    .get(email) as { id: string; name: string; emailVerified: number; twoFactorEnabled: number | null };
  return {
    sessionId: 'unused',
    signedInAt: Date.now(),
    user: {
      id: row.id,
      name: row.name,
      email,
      emailVerified: row.emailVerified === 1,
      twoFactorEnabled: row.twoFactorEnabled === 1,
      planId: 'free',
      preferences: { locale: null, theme: null },
    },
    ...extra,
  };
}

// The clock is ours: a code is good once, so every test that needs another code moves it on one 30-second step.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The authenticator's next code: one 30-second step later than the last one this test used. */
function freshCode(secret: string) {
  vi.setSystemTime(Date.now() + 30_000);
  return totpCode(secret);
}

describe('turning two-factor on', () => {
  it('needs the password, shows an authenticator address and ten backup codes, and is not on until a code is checked', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const device = new Device(ctx.auth);
    await device.signIn(email);

    const wrong = await device.fetch('/two-factor/enable', { body: { password: 'definitely not it' } });
    expect(wrong.status).toBe(400);
    expect((await body(wrong)).code).toBe('INVALID_PASSWORD');
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM twoFactor')).toBe(0);

    const response = await device.fetch('/two-factor/enable', { body: { password: PASSWORD } });
    expect(response.status).toBe(200);
    const enabled = await body(response);
    const uri = new URL(enabled.totpURI as string);
    expect(uri.protocol).toBe('otpauth:');
    expect(decodeURIComponent(uri.pathname)).toContain('PDF NOVA:');
    expect(uri.searchParams.get('issuer')).toBe('PDF NOVA');
    expect(uri.searchParams.get('digits')).toBe('6');
    const codes = enabled.backupCodes as string[];
    expect(codes).toHaveLength(10);
    expect(new Set(codes).size).toBe(10);
    for (const code of codes) expect(code).toMatch(/^[A-Za-z0-9]{5}-[A-Za-z0-9]{5}$/);

    // Stored encrypted, and not switched on yet.
    const stored = ctx.db.prepare('SELECT secret, backupCodes, verified FROM twoFactor').get() as {
      secret: string;
      backupCodes: string;
      verified: number;
    };
    expect(stored.verified).toBe(0);
    expect(stored.secret).not.toContain(uri.searchParams.get('secret'));
    expect(stored.backupCodes).not.toContain(codes[0]);
    expect(twoFactorEnabled(ctx, email)).toBe(false);

    // A wrong code does not switch it on; a right one does.
    const bad = await device.fetch('/two-factor/verify-totp', { body: { code: '000000' } });
    expect(bad.status).toBe(401);
    expect(twoFactorEnabled(ctx, email)).toBe(false);
    const good = await device.fetch('/two-factor/verify-totp', {
      body: { code: totpCode(secretFromUri(enabled.totpURI as string)) },
    });
    expect(good.status).toBe(200);
    expect(twoFactorEnabled(ctx, email)).toBe(true);
    // The session was swapped for a new one and still works.
    const me = await ctx.auth.api.getSession({ headers: device.headers });
    expect(me?.user.email).toBe(email);
    expect((me?.user as { twoFactorEnabled?: boolean }).twoFactorEnabled).toBe(true);
  });

  it('cannot be switched on twice, and a second set-up replaces a half-finished first one', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const device = new Device(ctx.auth);
    await device.signIn(email);
    const first = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    const second = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    expect(second.totpURI).not.toBe(first.totpURI);
    // The first secret no longer works.
    const stale = await device.fetch('/two-factor/verify-totp', {
      body: { code: totpCode(secretFromUri(first.totpURI as string)) },
    });
    expect(stale.status).toBe(401);
    expect(
      (
        await device.fetch('/two-factor/verify-totp', {
          body: { code: totpCode(secretFromUri(second.totpURI as string)) },
        })
      ).status,
    ).toBe(200);
    const again = await device.fetch('/two-factor/enable', { body: { password: PASSWORD } });
    expect(again.status).toBe(400);
    expect((await body(again)).code).toBe('TOTP_ALREADY_ENABLED');
  });

  it('refuses "trust this device" (nothing may skip the second step)', async () => {
    const ctx = await setup();
    const { device, secret } = await accountWithTwoFactor(ctx);
    const response = await device.fetch('/two-factor/verify-totp', {
      body: { code: freshCode(secret), trustDevice: true },
    });
    expect(response.status).toBe(400);
    expect((await body(response)).code).toBe('TRUST_DEVICE_UNAVAILABLE');
    expect([...device.jar.keys()].some((name) => name.includes('trust_device'))).toBe(false);
  });

  it('keeps Better Auth routes that this site replaces off the network', async () => {
    const ctx = await setup();
    const { device } = await accountWithTwoFactor(ctx);
    for (const [path, payload] of [
      ['/two-factor/disable', { password: PASSWORD }],
      ['/two-factor/get-totp-uri', { password: PASSWORD }],
      ['/two-factor/send-otp', {}],
      ['/two-factor/verify-otp', { code: '123456' }],
      ['/set-password', { newPassword: NEW_PASSWORD }],
      ['/verify-password', { password: PASSWORD }],
    ] as const) {
      expect((await device.fetch(path, { body: payload })).status, path).toBe(404);
    }
    expect(
      twoFactorEnabled(ctx, (await ctx.auth.api.getSession({ headers: device.headers }))!.user.email),
    ).toBe(true);
  });
});

describe('signing in with two-factor', () => {
  it('asks for a code after the right password, and gives a session only for a right code', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);

    const { device, response, json } = await startSignIn(ctx, email);
    expect(response.status).toBe(200);
    expect(json).toMatchObject({ twoFactorRedirect: true, twoFactorMethods: ['totp'] });
    expect(device.sessionCookie).toBeUndefined();
    expect([...device.jar.keys()].some((name) => name.endsWith('.two_factor'))).toBe(true);
    // Only the set-up device has a session; the pending sign-in created none that lasts.
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);

    const wrong = await device.fetch('/two-factor/verify-totp', { body: { code: '000000' } });
    expect(wrong.status).toBe(401);
    expect((await body(wrong)).code).toBe('INVALID_CODE');
    expect(device.sessionCookie).toBeUndefined();

    const right = await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(right.status).toBe(200);
    expect(device.sessionCookie).toBeDefined();
    expect((await ctx.auth.api.getSession({ headers: device.headers }))?.user.email).toBe(email);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(2);

    // The challenge is spent: the same cookie cannot be used again.
    const stale = new Device(ctx.auth);
    expect((await stale.signIn(email)).status).toBe(200);
    const cookieBefore = stale.cookie;
    expect((await stale.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } })).status).toBe(
      200,
    );
    const replay = new Device(ctx.auth);
    for (const [name, value] of cookieBefore.split('; ').map((pair) => pair.split('=') as [string, string]))
      replay.jar.set(name, value);
    const replayed = await replay.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(replayed.status).toBe(401);
    expect(replay.sessionCookie).toBeUndefined();
  });

  it('answers a wrong password exactly like an account without two-factor (no hint that it is on)', async () => {
    const ctx = await setup();
    const { email } = await accountWithTwoFactor(ctx);
    const plainEmail = await register(ctx);
    const protectedAccount = await new Device(ctx.auth).signIn(email, 'not the password at all');
    const plainAccount = await new Device(ctx.auth).signIn(plainEmail, 'not the password at all');
    const unknown = await new Device(ctx.auth).signIn(uniqueEmail(), 'not the password at all');
    expect(protectedAccount.status).toBe(401);
    const [forProtected, forPlain, forUnknown] = await Promise.all(
      [protectedAccount, plainAccount, unknown].map(body),
    );
    expect(forProtected).toEqual(forPlain);
    expect(forUnknown).toEqual(forPlain);
  });

  it('accepts each backup code once', async () => {
    const ctx = await setup();
    const { email, backupCodes } = await accountWithTwoFactor(ctx);

    const first = (await startSignIn(ctx, email)).device;
    const used = await first.fetch('/two-factor/verify-backup-code', { body: { code: backupCodes[0] } });
    expect(used.status).toBe(200);
    expect(first.sessionCookie).toBeDefined();

    const again = (await startSignIn(ctx, email)).device;
    const reused = await again.fetch('/two-factor/verify-backup-code', { body: { code: backupCodes[0] } });
    expect(reused.status).toBe(401);
    expect((await body(reused)).code).toBe('INVALID_BACKUP_CODE');
    expect(again.sessionCookie).toBeUndefined();

    // Another one still works.
    const other = (await startSignIn(ctx, email)).device;
    expect(
      (await other.fetch('/two-factor/verify-backup-code', { body: { code: backupCodes[1] } })).status,
    ).toBe(200);
  });

  it('gives each challenge five tries, then asks for the password again', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    const { device } = await startSignIn(ctx, email);
    for (let i = 0; i < 5; i++)
      expect((await device.fetch('/two-factor/verify-totp', { body: { code: '111111' } })).status).toBe(401);
    // Even the right code is refused now: this challenge is dead.
    const dead = await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(dead.status).toBeGreaterThanOrEqual(400);
    expect(device.sessionCookie).toBeUndefined();
    expect((await startSignIn(ctx, email)).response.status).toBe(200);
  });

  it('limits wrong codes per account to ten an hour, beyond Better Auth’s own 15-minute lock', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    const id = userId(ctx, email);
    expect(twoFactorThrottle.retryAfter(id)).toBe(0);

    for (let round = 0; round < 2; round++) {
      const { device } = await startSignIn(ctx, email);
      for (let i = 0; i < 5; i++)
        expect((await device.fetch('/two-factor/verify-totp', { body: { code: '222222' } })).status).toBe(
          401,
        );
    }
    expect(twoFactorThrottle.retryAfter(id)).toBeGreaterThan(0);
    // Clear Better Auth's own lock to prove this limit stands on its own.
    ctx.db.prepare('UPDATE twoFactor SET lockedUntil = NULL, failedVerificationCount = 0').run();

    const { device } = await startSignIn(ctx, email);
    const refused = await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(refused.status).toBe(429);
    expect((await body(refused)).code).toBe('TOO_MANY_ATTEMPTS');
    expect(device.sessionCookie).toBeUndefined();
    const backup = await device.fetch('/two-factor/verify-backup-code', { body: { code: 'AAAAA-BBBBB' } });
    expect(backup.status).toBe(429);

    // An hour later the allowance is back.
    vi.setSystemTime(Date.now() + 61 * 60_000);
    const later = (await startSignIn(ctx, email)).device;
    expect((await later.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } })).status).toBe(
      200,
    );
    expect(twoFactorThrottle.retryAfter(id)).toBe(0);
  });

  it('locks the second step after ten wrong codes in a row, whoever asks', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    for (let round = 0; round < 2; round++) {
      const { device } = await startSignIn(ctx, email);
      for (let i = 0; i < 5; i++) await device.fetch('/two-factor/verify-totp', { body: { code: '333333' } });
    }
    const { device } = await startSignIn(ctx, email);
    const locked = await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(locked.status).toBe(429);
    expect(device.sessionCookie).toBeUndefined();
  });

  it('accepts a code once: the same code again is refused, the next window’s code works', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    const verify = (device: Device, code: string) =>
      device.fetch('/two-factor/verify-totp', { body: { code } });

    const code = freshCode(secret);
    const first = (await startSignIn(ctx, email)).device;
    expect((await verify(first, code)).status).toBe(200);

    const again = (await startSignIn(ctx, email)).device;
    const replay = await verify(again, code);
    expect(replay.status).toBe(401);
    expect((await body(replay)).code).toBe('INVALID_CODE');
    expect(again.sessionCookie).toBeUndefined();
    // The challenge is still alive (a replay is just a wrong code), and the next window's code opens it.
    expect((await verify(again, freshCode(secret))).status).toBe(200);
    expect(again.sessionCookie).toBeDefined();
  });

  it('remembers the last accepted time step: the code that turned it on, older codes and the same step are all spent', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx); // the set-up code used the current step
    const row = () =>
      ctx.db.prepare('SELECT lastUsedStep AS step FROM twoFactor').get() as { step: number | null };
    expect(row().step).toBe(Math.floor(Date.now() / 30_000));
    const attempt = async (code: string) => {
      const { device } = await startSignIn(ctx, email);
      return (await device.fetch('/two-factor/verify-totp', { body: { code } })).status;
    };
    expect(await attempt(totpCode(secret))).toBe(401); // the set-up code, again
    expect(await attempt(totpCode(secret, { stepOffset: -1 }))).toBe(401); // older
    // A code of the next step is accepted (a phone clock may run up to a step fast), and spends everything before it.
    const next = totpCode(secret, { stepOffset: 1 });
    expect(await attempt(next)).toBe(200);
    expect(row().step).toBe(Math.floor(Date.now() / 30_000) + 1);
    expect(await attempt(next)).toBe(401);
    expect(await attempt(totpCode(secret))).toBe(401);
  });

  it('lets only one of two requests with the same code through', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    const one = (await startSignIn(ctx, email)).device;
    const two = (await startSignIn(ctx, email)).device;
    const code = freshCode(secret);
    const answers = await Promise.all(
      [one, two].map((device) => device.fetch('/two-factor/verify-totp', { body: { code } })),
    );
    expect(answers.map((a) => a.status).sort()).toEqual([200, 401]);
    expect([one, two].filter((device) => device.sessionCookie).length).toBe(1);
  });

  it('does not let a code that signed somebody in turn two-factor off or delete the account', async () => {
    const ctx = await setup();
    const { email, device, secret } = await accountWithTwoFactor(ctx);
    const code = freshCode(secret);
    const other = (await startSignIn(ctx, email)).device;
    expect((await other.fetch('/two-factor/verify-totp', { body: { code } })).status).toBe(200);

    const id = userId(ctx, email);
    const off = await disableTwoFactorWithCode(ctx.auth, device.headers, id, {
      password: PASSWORD,
      code,
    }).catch((e) => e);
    expect((off as ApiError).message).toMatch(/not correct/);
    const gone = await deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
      password: PASSWORD,
      code,
    }).catch((e) => e);
    expect((gone as ApiError).message).toMatch(/not correct/);
    expect(twoFactorEnabled(ctx, email)).toBe(true);
    // The next code works for either.
    await disableTwoFactorWithCode(ctx.auth, device.headers, id, {
      password: PASSWORD,
      code: freshCode(secret),
    });
    expect(twoFactorEnabled(ctx, email)).toBe(false);
  });

  it('regenerated backup codes replace the old ones, and need the password', async () => {
    const ctx = await setup();
    const { email, device, backupCodes } = await accountWithTwoFactor(ctx);
    const wrong = await device.fetch('/two-factor/generate-backup-codes', {
      body: { password: 'nope nope nope' },
    });
    expect(wrong.status).toBe(400);
    const fresh = await body(
      await device.fetch('/two-factor/generate-backup-codes', { body: { password: PASSWORD } }),
    );
    const codes = fresh.backupCodes as string[];
    expect(codes).toHaveLength(10);
    expect(codes.some((code) => backupCodes.includes(code))).toBe(false);

    const oldTry = (await startSignIn(ctx, email)).device;
    expect(
      (await oldTry.fetch('/two-factor/verify-backup-code', { body: { code: backupCodes[0] } })).status,
    ).toBe(401);
    const newTry = (await startSignIn(ctx, email)).device;
    expect((await newTry.fetch('/two-factor/verify-backup-code', { body: { code: codes[0] } })).status).toBe(
      200,
    );
  });
});

describe('turning two-factor off', () => {
  it('needs the password and a current code; a wrong one changes nothing and a backup code works once', async () => {
    const ctx = await setup();
    const { email, device, secret, backupCodes } = await accountWithTwoFactor(ctx);
    const id = userId(ctx, email);
    const refuse = async (input: { password: unknown; code: unknown }, status?: string) => {
      const error = await disableTwoFactorWithCode(ctx.auth, device.headers, id, input).catch((e) => e);
      expect(error).toBeInstanceOf(ApiError);
      if (status) expect((error as ApiError).code).toBe(status);
      expect(twoFactorEnabled(ctx, email)).toBe(true);
      return error as ApiError;
    };

    expect((await refuse({ password: 'wrong wrong wrong', code: freshCode(secret) })).message).toMatch(
      /password/i,
    );
    // The wrong password did not use up the backup code.
    expect((await refuse({ password: PASSWORD, code: '000000' })).message).toMatch(/code/i);
    await refuse({ password: PASSWORD, code: '' }, 'BAD_REQUEST');
    await refuse({ password: '', code: freshCode(secret) }, 'BAD_REQUEST');
    await refuse({ password: PASSWORD, code: 'AAAAA-BBBBB' });

    const headers = await disableTwoFactorWithCode(ctx.auth, device.headers, id, {
      password: PASSWORD,
      code: backupCodes[3]!,
    });
    expect(twoFactorEnabled(ctx, email)).toBe(false);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM twoFactor')).toBe(0);
    // Better Auth swapped the session; the new cookie is handed back for the browser.
    expect(headers.getSetCookie().some((cookie) => cookie.includes('session_token='))).toBe(true);

    const signIn = await startSignIn(ctx, email);
    expect(signIn.json.twoFactorRedirect).toBeUndefined();
    expect(signIn.device.sessionCookie).toBeDefined();
  });

  it('says so, without a server error, when two-factor was never on', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const device = new Device(ctx.auth);
    await device.signIn(email);
    const error = await disableTwoFactorWithCode(ctx.auth, device.headers, userId(ctx, email), {
      password: PASSWORD,
      code: '123456',
    }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: 'BAD_REQUEST' });
    expect((error as ApiError).message).toMatch(/not turned on/);
  });

  it('turns off with an authenticator code too', async () => {
    const ctx = await setup();
    const { email, device, secret } = await accountWithTwoFactor(ctx);
    const code = freshCode(secret);
    await disableTwoFactorWithCode(ctx.auth, device.headers, userId(ctx, email), {
      password: PASSWORD,
      code: ` ${code.slice(0, 3)} ${code.slice(3)} `,
    });
    expect(twoFactorEnabled(ctx, email)).toBe(false);
  });

  it('counts wrong passwords and codes against the same hourly allowance', async () => {
    const ctx = await setup();
    const { email, device, secret } = await accountWithTwoFactor(ctx);
    const id = userId(ctx, email);
    for (let i = 0; i < 10; i++)
      await disableTwoFactorWithCode(ctx.auth, device.headers, id, {
        password: i % 2 ? PASSWORD : 'wrong wrong wrong',
        code: '999999',
      }).catch(() => undefined);
    const blocked = await disableTwoFactorWithCode(ctx.auth, device.headers, id, {
      password: PASSWORD,
      code: freshCode(secret),
    }).catch((e) => e);
    expect((blocked as ApiError).code).toBe('RATE_LIMITED');
    expect(twoFactorEnabled(ctx, email)).toBe(true);
    twoFactorThrottle.recordSuccess(id);
  });
});

describe('two-factor and the plan’s session limit', () => {
  it('lets an Enterprise account with four devices switch two-factor on and off (the swapped session is not a fifth)', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    ctx.db.prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise', email);
    const devices = [new Device(ctx.auth), new Device(ctx.auth), new Device(ctx.auth), new Device(ctx.auth)];
    for (const device of devices) expect((await device.signIn(email)).status).toBe(200);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);
    const fifth = await new Device(ctx.auth).signIn(email);
    expect(fifth.status).toBe(403);
    expect((await body(fifth)).code).toBe('SESSION_LIMIT_REACHED');

    const device = devices[3]!;
    const enabled = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    const secret = secretFromUri(enabled.totpURI as string);
    const verified = await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } });
    expect(verified.status).toBe(200);
    // Turning two-factor on ends the three sessions made with the password alone; the swapped one is not refused.
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);

    await disableTwoFactorWithCode(ctx.auth, device.headers, userId(ctx, email), {
      password: PASSWORD,
      code: freshCode(secret),
    });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);
    expect(twoFactorEnabled(ctx, email)).toBe(false);
  });

  it('checks the limit after the code, not after the password: the password alone gets no "sign one out" ticket', async () => {
    const ctx = await setup();
    const { email, secret } = await accountWithTwoFactor(ctx);
    ctx.db.prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise', email);
    for (let i = 0; i < 3; i++) {
      const { device } = await startSignIn(ctx, email);
      expect(
        (await device.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } })).status,
      ).toBe(200);
    }
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);

    const state: AuthRequestState = {};
    const fifth = new Device(ctx.auth);
    const password = await authRequestState.run(state, () => fifth.signIn(email));
    expect(password.status).toBe(200);
    expect((await body(password)).twoFactorRedirect).toBe(true);
    expect(state.limitedUserId).toBeUndefined();
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);

    const code = await authRequestState.run(state, () =>
      fifth.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } }),
    );
    expect(code.status).toBe(403);
    expect((await body(code)).code).toBe('SESSION_LIMIT_REACHED');
    expect(state.limitedUserId).toBe(userId(ctx, email));
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(4);
  });
});

describe('two-factor going on ends older sessions', () => {
  it('signs out every other device (they signed in with the password alone) and keeps this one', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const other = new Device(ctx.auth);
    expect((await other.signIn(email)).status).toBe(200);
    const device = new Device(ctx.auth);
    expect((await device.signIn(email)).status).toBe(200);
    const enabled = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    // Before the code is checked, nothing changes.
    expect(await ctx.auth.api.getSession({ headers: other.headers })).not.toBeNull();
    const secret = secretFromUri(enabled.totpURI as string);
    expect((await device.fetch('/two-factor/verify-totp', { body: { code: totpCode(secret) } })).status).toBe(
      200,
    );
    expect(await ctx.auth.api.getSession({ headers: other.headers })).toBeNull();
    expect((await ctx.auth.api.getSession({ headers: device.headers }))?.user.email).toBe(email);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);
  });
});

describe('password checks of a signed-in person', () => {
  it('count wrong passwords per account and refuse even the right one once locked', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const device = new Device(ctx.auth);
    await device.signIn(email);
    for (let i = 0; i < 10; i++) {
      const wrong = await device.fetch('/change-password', {
        body: { currentPassword: `wrong guess ${i} xx`, newPassword: NEW_PASSWORD },
      });
      expect((await body(wrong)).code).toBe('INVALID_PASSWORD');
    }
    for (const [path, request] of [
      ['/change-password', { currentPassword: PASSWORD, newPassword: NEW_PASSWORD }],
      ['/two-factor/enable', { password: PASSWORD }],
    ] as const) {
      const locked = await device.fetch(path, { body: request });
      expect(locked.status).toBe(429);
      expect((await body(locked)).code).toBe('TOO_MANY_ATTEMPTS');
    }
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM twoFactor')).toBe(0);
  });

  it('a new password always signs out the other devices, even when the browser asks not to', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const other = new Device(ctx.auth);
    await other.signIn(email);
    const device = new Device(ctx.auth);
    await device.signIn(email);
    const changed = await device.fetch('/change-password', {
      body: { currentPassword: PASSWORD, newPassword: NEW_PASSWORD, revokeOtherSessions: false },
    });
    expect(changed.status).toBe(200);
    expect(await ctx.auth.api.getSession({ headers: other.headers })).toBeNull();
    expect((await ctx.auth.api.getSession({ headers: device.headers }))?.user.email).toBe(email);
  });
});

describe('upgrading a database from before two-factor existed', () => {
  it('adds the table and the column in place, and keeps the accounts that are there', async () => {
    const settings = settingsFor({});
    const db = openAuthDatabase(':memory:');
    // The schema as it was shipped before: same options, without the two-factor plugin.
    const before = { ...buildAuthOptions(settings, db), plugins: [] };
    await (await getMigrations(before)).runMigrations();
    const old = betterAuth(before);
    await old.api.signUpEmail({ body: { name: 'Old Timer', email: 'old@example.com', password: PASSWORD } });
    const columns = (table: string) =>
      (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
    expect(columns('user')).not.toContain('twoFactorEnabled');
    expect(columns('twoFactor')).toEqual([]);

    const auth = await createMigratedAuth(settings, db);
    expect(columns('user')).toContain('twoFactorEnabled');
    expect(columns('twoFactor')).toEqual(
      expect.arrayContaining([
        'userId',
        'secret',
        'backupCodes',
        'verified',
        'failedVerificationCount',
        'lastUsedStep',
      ]),
    );
    const ctx = { auth, db, settings } as Ctx;
    const row = db.prepare('SELECT twoFactorEnabled AS on_ FROM user').get() as { on_: number | null };
    expect(row.on_ === 0 || row.on_ === null).toBe(true);
    const response = await new Device(auth).signIn('old@example.com');
    expect(response.status).toBe(200);
    expect((await body(response)).twoFactorRedirect).toBeUndefined();
    expect(twoFactorEnabled(ctx, 'old@example.com')).toBe(false);
  });
});

describe('deleting an account', () => {
  const refusal = (promise: Promise<unknown>) =>
    promise.then(
      () => undefined,
      (e: ApiError) => e,
    );
  const accounts = (ctx: Ctx, email: string) =>
    count(ctx, 'SELECT COUNT(*) AS n FROM user WHERE email = ?', email);

  it('with two-factor on needs a code as well as the password, and removes the secret and codes with the account', async () => {
    const ctx = await setup();
    const { email, device, secret } = await accountWithTwoFactor(ctx);
    const current = () => session(ctx, email);
    expect(current().user.twoFactorEnabled).toBe(true);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM twoFactor')).toBe(1);

    const noCode = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, current(), { password: PASSWORD, code: undefined }),
    );
    expect(noCode).toMatchObject({ code: 'BAD_REQUEST' });
    expect(noCode?.message).toMatch(/code/);
    const noPassword = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, current(), { password: '', code: freshCode(secret) }),
    );
    expect(noPassword?.message).toMatch(/password/i);
    const wrongCode = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, current(), { password: PASSWORD, code: '000000' }),
    );
    expect(wrongCode?.message).toMatch(/not correct/);
    const wrongPassword = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, current(), {
        password: 'wrong wrong wrong',
        code: freshCode(secret),
      }),
    );
    expect(wrongPassword?.message).toMatch(/password is not correct/);
    expect(accounts(ctx, email)).toBe(1);

    const headers = await deleteAccountWithChecks(ctx.auth, device.headers, current(), {
      password: PASSWORD,
      code: freshCode(secret),
    });
    expect(accounts(ctx, email)).toBe(0);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM twoFactor')).toBe(0);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(0);
    // The headers clear the browser's session cookie.
    expect(headers.getSetCookie().some((cookie) => /session_token=;|Max-Age=0/i.test(cookie))).toBe(true);
  });

  it('accepts a backup code (once), and a wrong password does not use one up', async () => {
    const ctx = await setup();
    const { email, device, backupCodes } = await accountWithTwoFactor(ctx);
    const wrongPassword = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
        password: 'wrong wrong wrong',
        code: backupCodes[0],
      }),
    );
    expect(wrongPassword?.message).toMatch(/password is not correct/);
    // The same backup code still works, because the password was checked first.
    await deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
      password: PASSWORD,
      code: backupCodes[0],
    });
    expect(accounts(ctx, email)).toBe(0);
  });

  it('without two-factor needs only the password', async () => {
    const ctx = await setup();
    const email = await register(ctx);
    const device = new Device(ctx.auth);
    await device.signIn(email);
    const wrong = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
        password: 'wrong wrong wrong',
        code: undefined,
      }),
    );
    expect(wrong?.message).toMatch(/password is not correct/);
    const missing = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
        password: undefined,
        code: undefined,
      }),
    );
    expect(missing?.message).toMatch(/Enter your password/);
    expect(accounts(ctx, email)).toBe(1);
    await deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
      password: PASSWORD,
      code: undefined,
    });
    expect(accounts(ctx, email)).toBe(0);
  });

  it('counts wrong passwords and codes against the same hourly allowance', async () => {
    const ctx = await setup();
    const { email, device, secret } = await accountWithTwoFactor(ctx);
    for (let i = 0; i < 10; i++)
      await refusal(
        deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
          password: i % 2 ? PASSWORD : 'wrong wrong wrong',
          code: '999999',
        }),
      );
    const blocked = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
        password: PASSWORD,
        code: freshCode(secret),
      }),
    );
    expect(blocked?.code).toBe('RATE_LIMITED');
    expect(accounts(ctx, email)).toBe(1);
    twoFactorThrottle.recordSuccess(userId(ctx, email));
  });

  it('is not possible through Better Auth’s own route (it would only ask for the password)', async () => {
    const ctx = await setup();
    const { email, device } = await accountWithTwoFactor(ctx);
    expect((await device.fetch('/delete-user', { body: { password: PASSWORD } })).status).toBe(404);
    expect(accounts(ctx, email)).toBe(1);
  });
});

/** The Google code exchange answers without a network; everything else goes to the real fetch. */
function stubGoogleToken() {
  const realFetch = globalThis.fetch;
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).startsWith('https://oauth2.googleapis.com/token')) {
      return Response.json({
        access_token: 'access',
        id_token: 'id',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: 'openid email profile',
      });
    }
    return realFetch(input, init);
  });
}

/** "Continue with Google": start, then come back to the callback with a code. */
async function continueWithGoogle(device: Device, callbackURL = '/account') {
  const started = await device.fetch('/sign-in/social', {
    body: { provider: 'google', callbackURL, newUserCallbackURL: callbackURL, errorCallbackURL: '/sign-in' },
  });
  const url = new URL(((await body(started)).url as string) ?? '');
  return device.fetch(
    `/callback/google?code=abc&state=${encodeURIComponent(url.searchParams.get('state')!)}`,
  );
}

describe('social sign-in and two-factor', () => {
  it('goes through the second step too: the provider alone is not enough', async () => {
    stubGoogleToken();
    const email = 'social@example.com';
    const ctx = await setupWithGoogle({ email, name: 'Social Person', sub: 'g-1' });

    // First visit creates the account; it signs in (no two-factor yet) and has no password.
    const first = new Device(ctx.auth);
    const created = await continueWithGoogle(first);
    expect(created.status).toBe(302);
    expect(created.headers.get('location')).toBe('/account');
    expect(first.sessionCookie).toBeDefined();
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'credential'")).toBe(0);

    // Adding a password lets it turn two-factor on (that needs one), then Google is not enough any more.
    await setAccountPassword(ctx.auth, first.headers, session(ctx, email), PASSWORD);
    const enabled = await body(await first.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    const secret = secretFromUri(enabled.totpURI as string);
    expect((await first.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } })).status).toBe(
      200,
    );
    expect(twoFactorEnabled(ctx as unknown as Ctx, email)).toBe(true);

    const second = new Device(ctx.auth);
    const challenged = await continueWithGoogle(second, '/account?tab=security');
    expect(challenged.status).toBe(302);
    expect(challenged.headers.get('location')).toBe('/sign-in?twoFactor=1&next=%2Faccount%3Ftab%3Dsecurity');
    expect(second.sessionCookie).toBeUndefined();
    expect([...second.jar.keys()].some((name) => name.endsWith('.two_factor'))).toBe(true);
    // No session was left behind for this sign-in (the set-up device has the only one).
    expect(count(ctx as unknown as Ctx, 'SELECT COUNT(*) AS n FROM session')).toBe(1);

    expect((await second.fetch('/two-factor/verify-totp', { body: { code: '000000' } })).status).toBe(401);
    expect(
      (await second.fetch('/two-factor/verify-totp', { body: { code: freshCode(secret) } })).status,
    ).toBe(200);
    expect(second.sessionCookie).toBeDefined();
    expect((await ctx.auth.api.getSession({ headers: second.headers }))?.user.email).toBe(email);
  });

  it('does not touch social sign-ins of accounts without two-factor', async () => {
    stubGoogleToken();
    const ctx = await setupWithGoogle({ email: 'plain@example.com', name: 'Plain Person', sub: 'g-2' });
    await continueWithGoogle(new Device(ctx.auth));
    const again = new Device(ctx.auth);
    const response = await continueWithGoogle(again);
    expect(response.headers.get('location')).toBe('/account');
    expect(again.sessionCookie).toBeDefined();
  });

  it('refuses to sign in with a provider ID token (only the redirect flow exists)', async () => {
    const ctx = await setupWithGoogle({ email: 'token@example.com', name: 'Token Person', sub: 'g-3' });
    const device = new Device(ctx.auth);
    const response = await device.fetch('/sign-in/social', {
      body: { provider: 'google', idToken: { token: 'anything' } },
    });
    expect(response.status).toBe(404);
    expect(device.sessionCookie).toBeUndefined();
  });
});

describe('adding a password to an account that has none', () => {
  async function googleOnlyAccount(extra: { verified?: boolean } = {}) {
    stubGoogleToken();
    const email = uniqueEmail();
    const ctx = await setupWithGoogle({
      email,
      name: 'Social Person',
      sub: `g-${++counter}`,
      verified: extra.verified,
    });
    const device = new Device(ctx.auth);
    await continueWithGoogle(device);
    return { ctx: ctx as unknown as Ctx, email, device };
  }
  const refusal = (promise: Promise<unknown>) =>
    promise.then(
      () => undefined,
      (e: ApiError) => e,
    );

  it('lets the person sign in with the email too, once, with the usual password rules', async () => {
    const { ctx, email, device } = await googleOnlyAccount();
    const current = session(ctx, email);

    const weak = await refusal(setAccountPassword(ctx.auth, device.headers, current, 'Password123'));
    expect(weak?.code).toBe('BAD_REQUEST');
    const email_as_password = await refusal(setAccountPassword(ctx.auth, device.headers, current, email));
    expect(email_as_password?.code).toBe('BAD_REQUEST');
    const short = await refusal(setAccountPassword(ctx.auth, device.headers, current, 'short'));
    expect(short?.code).toBe('BAD_REQUEST');
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'credential'")).toBe(0);
    expect((await new Device(ctx.auth).signIn(email, NEW_PASSWORD)).status).toBe(401);

    await setAccountPassword(ctx.auth, device.headers, current, NEW_PASSWORD);
    const stored = ctx.db.prepare("SELECT password FROM account WHERE providerId = 'credential'").get() as {
      password: string;
    };
    expect(stored.password).not.toContain(NEW_PASSWORD);
    expect((await new Device(ctx.auth).signIn(email, NEW_PASSWORD)).status).toBe(200);
    // The Google link stays.
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'google'")).toBe(1);

    const twice = await refusal(
      setAccountPassword(ctx.auth, device.headers, current, 'yet another passphrase'),
    );
    expect(twice?.code).toBe('BAD_REQUEST');
    expect(twice?.message).toMatch(/already has a password/);
    expect((await new Device(ctx.auth).signIn(email, NEW_PASSWORD)).status).toBe(200);
  });

  it('needs a sign-in from the last ten minutes', async () => {
    const { ctx, email, device } = await googleOnlyAccount();
    const stale = session(ctx, email, { signedInAt: Date.now() - 11 * 60_000 });
    const error = await refusal(setAccountPassword(ctx.auth, device.headers, stale, NEW_PASSWORD));
    expect(error?.code).toBe('FORBIDDEN');
    expect(error?.message).toMatch(/sign in again/);
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'credential'")).toBe(0);
  });

  it('needs a verified email address (a Facebook one may belong to somebody else)', async () => {
    const { ctx, email, device } = await googleOnlyAccount({ verified: false });
    const error = await refusal(
      setAccountPassword(ctx.auth, device.headers, session(ctx, email), NEW_PASSWORD),
    );
    expect(error?.code).toBe('FORBIDDEN');
    expect(error?.message).toMatch(/Verify your email/);
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'credential'")).toBe(0);
  });

  it('needs a signed-in browser: someone else’s session cannot be borrowed', async () => {
    const { ctx, email } = await googleOnlyAccount();
    const error = await refusal(
      setAccountPassword(ctx.auth, new Headers(), session(ctx, email), NEW_PASSWORD),
    );
    expect(error).toBeDefined();
    expect(count(ctx, "SELECT COUNT(*) AS n FROM account WHERE providerId = 'credential'")).toBe(0);
  });
});

describe('deleting an account that has no password', () => {
  async function providerOnly() {
    stubGoogleToken();
    const email = uniqueEmail();
    const ctx = (await setupWithGoogle({
      email,
      name: 'Social Person',
      sub: `g-${++counter}`,
    })) as unknown as Ctx;
    const device = new Device(ctx.auth);
    await continueWithGoogle(device);
    return { ctx, email, device };
  }
  const refusal = (promise: Promise<unknown>) =>
    promise.then(
      () => undefined,
      (e: ApiError) => e,
    );

  it('needs a sign-in from the last ten minutes, and no code or password', async () => {
    const { ctx, email, device } = await providerOnly();
    vi.setSystemTime(Date.now() + 11 * 60_000);
    const stale = await refusal(
      deleteAccountWithChecks(ctx.auth, device.headers, session(ctx, email), {
        password: undefined,
        code: undefined,
      }),
    );
    expect(stale?.code).toBe('FORBIDDEN');
    expect(stale?.message).toMatch(/sign in again/);
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user WHERE email = ?', email)).toBe(1);

    const fresh = new Device(ctx.auth);
    await continueWithGoogle(fresh);
    await deleteAccountWithChecks(ctx.auth, fresh.headers, session(ctx, email), {
      password: undefined,
      code: undefined,
    });
    expect(count(ctx, 'SELECT COUNT(*) AS n FROM user WHERE email = ?', email)).toBe(0);
  });
});

describe('the site at the root of its own domain (https://pdf-nova.com)', () => {
  const site = { url: 'https://pdf-nova.com', basePath: '' };

  it('sets host-wide secure cookies, and trusts only the apex origin', async () => {
    const ctx = await setup({ site });
    const email = await register(ctx);
    const device = new Device(ctx.auth, 'https://pdf-nova.com');
    const response = await device.signIn(email);
    expect(response.status).toBe(200);
    const line = response.headers.getSetCookie().find((cookie) => cookie.includes('session_token='))!;
    expect(line).toMatch(/^__Secure-pdfnova\.session_token=/);
    expect(line).toMatch(/Path=\/(;|$)/);
    expect(line).toMatch(/HttpOnly/i);
    expect(line).toMatch(/Secure/i);
    expect(line).toMatch(/SameSite=Lax/i);

    // www.pdf-nova.com redirects to the apex and is a different origin: it may not call the API.
    const fromWww = await device.fetch('/sign-in/email', {
      body: { email, password: PASSWORD },
      origin: 'https://www.pdf-nova.com',
    });
    expect(fromWww.status).toBe(403);
    expect((await body(fromWww)).code).toBe('INVALID_ORIGIN');
    const fromOtherSite = await device.fetch('/sign-out', { body: {}, origin: 'https://evil.example' });
    expect(fromOtherSite.status).toBe(403);
  });

  it('puts the second-step cookie at the root as well', async () => {
    const ctx = await setup({ site });
    const email = await register(ctx);
    const device = new Device(ctx.auth, 'https://pdf-nova.com');
    await device.signIn(email);
    const enabled = await body(await device.fetch('/two-factor/enable', { body: { password: PASSWORD } }));
    const secret = secretFromUri(enabled.totpURI as string);
    await device.fetch('/two-factor/verify-totp', { body: { code: totpCode(secret) } });

    const other = new Device(ctx.auth, 'https://pdf-nova.com');
    const response = await other.signIn(email);
    const challenge = response.headers.getSetCookie().find((cookie) => cookie.includes('two_factor='))!;
    expect(challenge).toMatch(/^__Secure-pdfnova\.two_factor=/);
    expect(challenge).toMatch(/Path=\/(;|$)/);
    expect(challenge).toMatch(/HttpOnly/i);
    expect(challenge).toMatch(/Secure/i);
    expect(challenge).toMatch(/Max-Age=600/);
  });
});
