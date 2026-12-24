import 'server-only';
import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { APIError, createAuthMiddleware, getSessionFromCtx, isAPIError } from 'better-auth/api';
import { deleteSessionCookie } from 'better-auth/cookies';
import { generateRandomString, symmetricDecrypt } from 'better-auth/crypto';
import type { createInternalAdapter } from 'better-auth/db';
import { twoFactor } from 'better-auth/plugins/two-factor';
import type { DatabaseSync } from 'node:sqlite';
import { EntitlementService } from '@/lib/entitlements/service';
import { parsePlanId } from '@/lib/entitlements/plans';
import { isEmailBlocked } from '../admin/blocklist';
import { readSettings } from '../admin/settings';
import { recordSecurityEvent } from '../security/events';
import { checkPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/lib/auth/password-policy';
import { type AuthSettings, appPathOf, isAppRedirect, refererOutsideApp, trustedOriginsFor } from './config';
import { localizePath } from '@/i18n/config';
import { mailLocale, requestLocale } from './mail-locale';
import { type Mail, type SendMail, existingAccountMail, passwordResetMail, verificationMail } from './mailer';
import { purgeUnverifiedAccountsDaily } from './cleanup';
import { supportFilesDir } from '../support/files';
import { eraseUserData } from '../support/retention';
import { authRequestState } from './request-context';
import { twoFactorThrottle } from './signin-throttle';
import { claimTotpStep, matchingTotpStep, totpReplayColumn } from './totp-replay';
import { WindowCounter } from './window-counter';
import { clientIp } from '@/services/api/rate-limit';

/**
 * The header the auth route overwrites with the address it derived itself (the last X-Forwarded-For
 * hop added by our reverse proxy). Better Auth's rate limiter and session records read the client
 * address from it, so a visitor cannot pick their own bucket by sending a fake X-Forwarded-For.
 */
const CLIENT_IP_HEADER = 'x-pdfnova-client-ip';

/** A copy of the request headers whose client-IP header is the one derived from X-Forwarded-For, never the client's own. */
export function withTrustedClientIp(source: Headers): Headers {
  const headers = new Headers(source);
  headers.delete(CLIENT_IP_HEADER);
  const ip = clientIp({ headers: source });
  if (ip) headers.set(CLIENT_IP_HEADER, ip);
  return headers;
}

const MAX_NAME_LENGTH = 100;

/** A sign-in younger than this is "fresh": enough to delete a passwordless account or add a password to it. */
export const FRESH_SESSION_MINUTES = 10;

type InternalAdapter = ReturnType<typeof createInternalAdapter>;
type HookContext = Parameters<Parameters<typeof createAuthMiddleware>[0]>[0];

/** Request fields that tell Better Auth where to send the browser (or where a link in an email lands). */
const REDIRECT_FIELDS = ['callbackURL', 'redirectTo', 'errorCallbackURL', 'newUserCallbackURL'] as const;

/** At most this many auth emails (verify, reset, "you already have an account") per address per hour. */
const MAX_MAILS_PER_RECIPIENT_PER_HOUR = 5;
const MAIL_WINDOW_MS = 60 * 60 * 1000;
const MAIL_TRACKED_RECIPIENTS = 10_000;

/** Issuer shown in the authenticator app. */
const TWO_FACTOR_ISSUER = 'PDF NOVA';
/** Better Auth's name for the signed cookie that carries a pending second step (prefixed like all its cookies). */
const TWO_FACTOR_COOKIE = 'two_factor';
/** How long somebody has, after the first factor, to give the second (Better Auth's default, 10 minutes). */
const TWO_FACTOR_CHALLENGE_SECONDS = 600;
/** The endpoints that check a second-factor code: counted by `twoFactorThrottle`. */
const TWO_FACTOR_VERIFY_PATHS = new Set(['/two-factor/verify-totp', '/two-factor/verify-backup-code']);
const TWO_FACTOR_FAILURE_CODES = new Set(['INVALID_CODE', 'INVALID_BACKUP_CODE']);
/** Endpoints that turn a provider's answer into a session. Better Auth's two-factor plugin only guards the email sign-in. */
const SOCIAL_SIGN_IN_PATHS = new Set(['/callback/:id', '/sign-in/social']);
/** First-factor sign-ins. For an account with two-factor on, the session they make is deleted right away (second step). */
const FIRST_FACTOR_PATHS = new Set(['/sign-in/email', ...SOCIAL_SIGN_IN_PATHS]);
/** Endpoints that check the signed-in person's current password: wrong ones count per account (`twoFactorThrottle`). */
const PASSWORD_CHECK_PATHS = new Set([
  '/change-password',
  '/two-factor/enable',
  '/two-factor/generate-backup-codes',
]);
/** Successful calls of these change how the account is protected (counted as a security event, nothing else stored). */
const SECURITY_CHANGE_PATHS = new Set([
  '/change-password',
  '/reset-password',
  '/set-password',
  '/two-factor/disable',
  '/revoke-other-sessions',
  '/revoke-sessions',
]);
/** These replace the caller's current session with a new one (the old one is deleted right after). */
const SESSION_REPLACING_PATHS = new Set([
  '/two-factor/verify-totp',
  '/two-factor/verify-backup-code',
  '/two-factor/enable',
  '/two-factor/disable',
]);

/** Prefix of every Better Auth cookie: `pdfnova.session_token`, `__Secure-pdfnova.session_token` over HTTPS. */
const COOKIE_PREFIX = 'pdfnova';

/** Endpoints that hand tokens to the browser or that this site does not use. Reachable only server-side. */
const DISABLED_PATHS = [
  '/get-session', // returns the session token; the site reads sessions on the server (/api/account/me)
  '/list-sessions', // ditto: our own /api/account/sessions lists sessions without their tokens
  '/revoke-session',
  '/revoke-sessions',
  '/get-access-token',
  '/refresh-token',
  '/account-info',
  '/list-accounts', // the account page lists sign-in methods on the server
  '/update-session',
  '/verify-password', // a password check for anyone holding a session; the site calls it only on the server
  '/error', // Better Auth's own error page; errors go to our sign-in page instead
  // Turning two-factor off also needs a current code: that is /api/account/two-factor/disable, which calls it server-side.
  '/two-factor/disable',
  '/two-factor/get-totp-uri', // would show the secret again; the account page never needs it
  '/two-factor/send-otp', // email / SMS codes are not offered, only an authenticator app and backup codes
  '/two-factor/verify-otp',
  // Deleting an account with two-factor on also needs a current code: that is /api/account/delete, which calls it server-side.
  '/delete-user',
  '/delete-user/callback',
];

/** The user a pending second step belongs to, from the signed challenge cookie set after the first factor. */
async function pendingTwoFactorUserId(ctx: HookContext): Promise<string | null> {
  const cookie = ctx.context.createAuthCookie(TWO_FACTOR_COOKIE);
  const identifier = await ctx.getSignedCookie(cookie.name, ctx.context.secret);
  if (!identifier) return null;
  return (await ctx.context.internalAdapter.findVerificationValue(identifier))?.value ?? null;
}

/** The caller's current session when the running endpoint swaps it for a new one (see SESSION_REPLACING_PATHS). */
function replacedSessionId(
  ctx: { path?: string; context: { session?: { session: { id: string } } | null } } | null | undefined,
): string | undefined {
  return ctx && SESSION_REPLACING_PATHS.has(ctx.path ?? '') ? ctx.context.session?.session.id : undefined;
}

/**
 * The Better Auth options. Everything account-related that has a policy lives here: password rules,
 * linking rules, session limits, rate limits, cookie attributes and which endpoints exist.
 * `send` is the mail sender (SMTP) or undefined when mail is not configured.
 */
export function buildAuthOptions(settings: AuthSettings, db: DatabaseSync, send?: SendMail) {
  const { providers, smtp } = settings;
  const mailEnabled = Boolean(smtp && send);
  // Nobody can be mail-bombed through the reset / verification forms: past the cap the message is dropped
  // silently (the page answers the same either way, so this leaks nothing about the address).
  // When the table is full the oldest recipient is forgotten: refusing new ones instead would let somebody silence
  // every verification and reset mail for an hour by asking for mails to thousands of throw-away addresses.
  const mailCount = new WindowCounter(MAIL_WINDOW_MS, MAIL_TRACKED_RECIPIENTS, true);
  const sendMail: SendMail = async (mail) => {
    if (!send) return;
    const to = mail.to.trim().toLowerCase();
    if (mailCount.retryAfter(to, MAX_MAILS_PER_RECIPIENT_PER_HOUR) > 0 || !mailCount.hit(to)) return;
    await send(mail);
  };
  // Proving a mailbox (reset link, verification link) proves the person, not the sign-in methods that were
  // attached while the address was still unverified, e.g. somebody's "Continue with Facebook" using an address
  // that is not theirs (Facebook never vouches for it). Those links and every session go; the password
  // account is what the owner just set or created, so it stays. An already verified account is never touched.
  const dropUnprovenAccess = (userId: string) => {
    db.prepare("DELETE FROM account WHERE userId = ? AND providerId <> 'credential'").run(userId);
    db.prepare('DELETE FROM session WHERE userId = ?').run(userId);
  };
  /** The refusal for a sign-in the plan's session limit stopped, and the note the route turns into the "sign one out" ticket. */
  const limitReached = (userId: string, max: number) => {
    const state = authRequestState.getStore();
    if (state) state.limitedUserId = userId;
    return new APIError('FORBIDDEN', {
      code: 'SESSION_LIMIT_REACHED',
      message: `You already have ${max} active sessions.`,
    });
  };
  /**
   * Active sessions of a user, oldest first (ties by id, so racing requests agree on the order), and the plan's limit.
   * `replacedSessionId` is the caller's current session when this one is about to replace it (turning two-factor on or
   * off swaps the session): it is deleted right after, so it must not use up a place.
   */
  const sessionsOf = async (internal: InternalAdapter, userId: string, replacedSessionId?: string) => {
    const user = await internal.findUserById(userId);
    const subject = { planId: parsePlanId((user as { plan?: unknown } | null)?.plan) };
    const max = EntitlementService.limit(subject, 'maxSessions');
    if (max === null) return { subject, max, active: [] }; // no limit on this plan: nothing to count
    const now = new Date();
    const active = (await internal.listSessions(userId, { onlyActiveSessions: true }))
      .filter((existing) => existing.expiresAt > now && existing.id !== replacedSessionId)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || (a.id < b.id ? -1 : 1),
      );
    return { subject, max, active };
  };
  // Not awaited: the response must not take longer when an email is sent (that would reveal whether
  // an address has an account). Senders never throw.
  const fireAndForget = (mail: Promise<Mail>) => void mail.then(sendMail).catch(() => {});
  // Whose second-factor attempt a request is, remembered from the `before` hook to the `after` hook of the same call.
  const twoFactorAttempts = new WeakMap<object, string>();
  // A signed-in code check of an account whose two-factor is still off: a right code turns it on.
  const twoFactorEnabling = new WeakMap<object, string>();
  // Whose current password a request checks (PASSWORD_CHECK_PATHS).
  const passwordChecks = new WeakMap<object, string>();
  /**
   * A first-factor sign-in of an account with two-factor on: its session is deleted right after (the second step
   * follows), so the plan's session limit is checked when the real session is made, after the code. Checking it
   * here would hand the "sign one out" ticket (which lists sessions and their addresses) to whoever has the password.
   */
  const beforeSecondFactor = (ctx: { path?: string } | null | undefined, user: unknown) => {
    const enabled = (user as { twoFactorEnabled?: unknown } | null)?.twoFactorEnabled;
    return FIRST_FACTOR_PATHS.has(ctx?.path ?? '') && (enabled === true || enabled === 1);
  };

  return {
    appName: 'PDF NOVA',
    baseURL: settings.origin,
    basePath: settings.authPath,
    secret: settings.secret,
    database: db,
    telemetry: { enabled: false },
    // Errors only: a wrong password is normal and must not fill the log.
    logger: { level: 'error' },
    trustedOrigins: (request) => trustedOriginsFor(settings, request),

    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      // With mail configured, an address must be confirmed before the first sign-in. That also stops
      // someone pre-registering another person's address, and makes "sign up" answer the same for
      // addresses that already exist. Without mail nobody could ever confirm, so sign-in stays open
      // and the account honestly shows "Email not verified".
      requireEmailVerification: mailEnabled,
      // Never: with it a duplicate sign-up answers "user already exists" (422) when mail is off, which tells
      // anyone whether an address has an account. With it off, new and existing addresses get the same reply
      // (no session either way) and the sign-up page tells the person to sign in.
      autoSignIn: false,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      onPasswordReset: async ({ user }: { user: { id: string; emailVerified: boolean } }) => {
        if (!user.emailVerified) dropUnprovenAccess(user.id);
      },
      ...(mailEnabled
        ? {
            // Account emails go out in the account's language, else the language of the page / browser.
            sendResetPassword: async (
              { user, url }: { user: { email: string }; url: string },
              request?: Request,
            ) => {
              fireAndForget(passwordResetMail(mailLocale(user, request?.headers), user.email, url));
            },
            onExistingUserSignUp: async ({ user }: { user: { email: string } }, request?: Request) => {
              const locale = mailLocale(user, request?.headers);
              fireAndForget(
                existingAccountMail(
                  locale,
                  user.email,
                  `${settings.origin}${settings.basePath}${localizePath(locale, '/sign-in')}`,
                ),
              );
            },
          }
        : {}),
    },
    emailVerification: mailEnabled
      ? {
          sendOnSignUp: true,
          sendOnSignIn: true,
          autoSignInAfterVerification: false,
          expiresIn: 60 * 60 * 24,
          // Only called for an address that was not verified yet.
          beforeEmailVerification: async (user: { id: string }) => dropUnprovenAccess(user.id),
          sendVerificationEmail: async ({ user, url }, request) => {
            fireAndForget(verificationMail(mailLocale(user, request?.headers), user.email, url));
          },
        }
      : undefined,

    // Every provider is used through the redirect flow only. Signing in by posting a provider-issued ID token (a
    // mobile-app feature) is not offered, so that second way in does not exist.
    socialProviders: {
      ...(providers.google && {
        google: {
          disableIdTokenSignIn: true,
          clientId: providers.google.clientId,
          get clientSecret() {
            return providers.google!.clientSecret();
          },
          prompt: 'select_account' as const,
        },
      }),
      ...(providers.microsoft && {
        microsoft: {
          disableIdTokenSignIn: true,
          clientId: providers.microsoft.clientId,
          get clientSecret() {
            return providers.microsoft!.clientSecret();
          },
          tenantId: 'common',
          prompt: 'select_account' as const,
          // The photo is fetched and stored inside the database row; initials are shown instead.
          disableProfilePhoto: true,
        },
      }),
      ...(providers.facebook && {
        facebook: {
          disableIdTokenSignIn: true,
          clientId: providers.facebook.clientId,
          get clientSecret() {
            return providers.facebook!.clientSecret();
          },
          // Facebook does not confirm that an email address is the person's own, so it is never
          // treated as verified: a Facebook sign-in can never be merged into an existing account.
          mapProfileToUser: () => ({ emailVerified: false }),
        },
      }),
      ...(providers.apple && {
        apple: {
          disableIdTokenSignIn: true,
          clientId: providers.apple.clientId,
          // A getter: the secret is a JWT that is re-signed every 30 days.
          get clientSecret() {
            return providers.apple!.clientSecret();
          },
        },
      }),
    },

    plugins: [
      twoFactor({
        issuer: TWO_FACTOR_ISSUER,
        twoFactorCookieMaxAge: TWO_FACTOR_CHALLENGE_SECONDS,
        totpOptions: { digits: 6, period: 30 },
        backupCodeOptions: { amount: 10, length: 10, storeBackupCodes: 'encrypted' },
        // Per account, across challenges: 10 wrong codes in a row lock the second step for 15 minutes.
        // (Each challenge also allows 5 tries; `twoFactorThrottle` adds an hourly cap on top.)
        accountLockout: { enabled: true, maxFailedAttempts: 10, durationSeconds: 15 * 60 },
        // Email / SMS codes are not offered (no `otpOptions`), and "trust this device" is refused in the hook below.
      }),
      // Remembers the last accepted time step per account, so a code cannot be used twice (see the `before` hook).
      totpReplayColumn,
    ],

    account: {
      accountLinking: {
        enabled: true,
        // Nothing is trusted just by name. A social sign-in is merged into an existing account only
        // when that provider says the email is verified AND the existing account's email is verified
        // (Better Auth's requireLocalEmailVerified, on by default). A pre-registered, unverified
        // account can therefore never absorb someone else's Google/Apple sign-in.
        trustedProviders: [],
        allowDifferentEmails: false,
        allowUnlinkingAll: false, // the last sign-in method can never be removed
      },
      encryptOAuthTokens: true,
    },

    user: {
      additionalFields: {
        // Billing does not exist yet, so everyone is on Free; EntitlementService reads this field.
        plan: { type: 'string', required: false, defaultValue: 'free', input: false },
        // Set by an admin (Users page). A suspended account cannot start a session (hook below).
        suspended: { type: 'boolean', required: false, defaultValue: false, input: false },
        // Saved language/theme choice, synced across devices (validated by PATCH /api/account/me).
        locale: { type: 'string', required: false, input: false },
        theme: { type: 'string', required: false, input: false },
      },
      deleteUser: { enabled: true },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      // Deleting an account without a password needs a sign-in from the last 10 minutes.
      freshAge: FRESH_SESSION_MINUTES * 60,
    },

    rateLimit: {
      enabled: settings.rateLimit,
      window: 60,
      max: 100,
      storage: 'memory', // ponytail: per process, resets on restart; use 'database' if several instances run
      customRules: {
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-in/social': { window: 60, max: 20 },
        '/sign-up/email': { window: 600, max: 15 },
        '/request-password-reset': { window: 60, max: 3 },
        '/send-verification-email': { window: 60, max: 3 },
        '/change-password': { window: 60, max: 5 },
        '/delete-user': { window: 60, max: 5 },
        // These two check the password; the plugin's own 3 per 10 seconds would allow 18 guesses a minute.
        '/two-factor/enable': { window: 60, max: 5 },
        '/two-factor/generate-backup-codes': { window: 60, max: 5 },
      },
    },

    advanced: {
      // Explicit, so the origin/CSRF checks stay on whatever NODE_ENV is (Better Auth skips them in tests).
      disableCSRFCheck: false,
      disableOriginCheck: false,
      cookiePrefix: COOKIE_PREFIX,
      useSecureCookies: settings.secureCookies,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        secure: settings.secureCookies,
        // Under /pdf-nova the cookie is not even sent to the other sites on the same domain.
        path: settings.basePath || '/',
      },
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
    },

    // OAuth failures land on our sign-in page with ?error=<code>.
    onAPIError: {
      errorURL: `${settings.basePath}/sign-in`,
      // Expected failures (wrong password, weak password…) are not logged. Anything unexpected is logged by
      // type and status only, never with a message that could carry an address or other personal data.
      onError: (error) => {
        const e = error as {
          status?: string | number;
          statusCode?: number;
          name?: string;
          body?: { code?: string };
        };
        const status = e?.statusCode ?? (typeof e?.status === 'number' ? e.status : 0);
        if (status >= 500 || !status)
          console.error(`[auth] unexpected ${e?.name ?? typeof error} ${e?.body?.code ?? ''}`.trim());
      },
    },
    disabledPaths: DISABLED_PATHS,

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        // The site shares its origin with other apps. A state-changing request that names one of their pages
        // as its Referer is not ours (browsers send the full Referer on same-origin requests).
        const method = ctx.request?.method;
        if (
          ctx.request &&
          method !== 'GET' &&
          method !== 'HEAD' &&
          method !== 'OPTIONS' &&
          refererOutsideApp(ctx.request.headers.get('referer'), settings)
        ) {
          recordSecurityEvent('origin_rejected');
          throw new APIError('FORBIDDEN', {
            code: 'INVALID_ORIGIN',
            message: 'This request did not come from the site.',
          });
        }
        // Admin switch (Settings): say so up front, before the sign-up's "same answer for everyone" path runs.
        // (The user-create hook below also stops first social sign-ins.)
        if (ctx.path === '/sign-up/email' && !readSettings(db).registrationsOpen)
          throw new APIError('FORBIDDEN', {
            code: 'REGISTRATIONS_CLOSED',
            message: 'New sign-ups are paused for now. Please try again later.',
          });
        // Junk sign-ups (never confirmed) are cleaned up once a day, after this request.
        if (ctx.path === '/sign-up/email' && mailEnabled) purgeUnverifiedAccountsDaily(db);
        const body = (ctx.body ?? {}) as Record<string, unknown>;
        // Admin blocklist (Users page): a blocked address cannot sign up or become an account's new email. Said up
        // front for the same reason as above (the user-create hook below also stops first social sign-ins).
        if (
          (ctx.path === '/sign-up/email' && isEmailBlocked(db, body.email)) ||
          (ctx.path === '/change-email' && isEmailBlocked(db, body.newEmail))
        )
          throw emailBlocked();
        // Where a link or a sign-in leads must be a page of THIS app, not just this origin: a reset link that
        // redirects to /another-app/?token=… would hand the token to that app. Checked in the body and the
        // query (also every value of a repeated parameter), before Better Auth looks at them.
        const query = (ctx.query ?? {}) as Record<string, unknown>;
        const rawQuery = ctx.request ? new URL(ctx.request.url).searchParams : undefined;
        for (const field of REDIRECT_FIELDS) {
          for (const value of [body[field], query[field], ...(rawQuery?.getAll(field) ?? [])].flat()) {
            if (value === undefined || value === null || value === '') continue;
            if (!isAppRedirect(value, settings)) {
              throw new APIError('BAD_REQUEST', {
                code: 'INVALID_REDIRECT',
                message: 'That request could not be processed.',
              });
            }
          }
        }
        if (typeof body.name === 'string' && body.name.length > MAX_NAME_LENGTH) {
          throw new APIError('BAD_REQUEST', {
            code: 'NAME_TOO_LONG',
            message: `Use at most ${MAX_NAME_LENGTH} characters for the name.`,
          });
        }
        if (ctx.path.startsWith('/two-factor/') && body.trustDevice) {
          // A trusted device skips the second step for 30 days, and the social sign-in guard below would have
          // to honour it too. Not offered: fewer ways around the second factor.
          throw new APIError('BAD_REQUEST', {
            code: 'TRUST_DEVICE_UNAVAILABLE',
            message: 'Remembering a device is not available.',
          });
        }
        if (TWO_FACTOR_VERIFY_PATHS.has(ctx.path)) {
          // Whose code this is: the signed-in user (setting up), or the person who just gave a correct password
          // or came back from a provider (the signed challenge cookie). Failures are counted per account.
          const signedIn = await getSessionFromCtx(ctx);
          const userId = signedIn?.user.id ?? (await pendingTwoFactorUserId(ctx));
          if (signedIn && !signedIn.user.twoFactorEnabled && ctx.path === '/two-factor/verify-totp')
            twoFactorEnabling.set(ctx.context, signedIn.user.id);
          if (userId) {
            const wait = twoFactorThrottle.retryAfter(userId);
            if (wait > 0) {
              throw new APIError('TOO_MANY_REQUESTS', {
                code: 'TOO_MANY_ATTEMPTS',
                message: 'Too many attempts. Please try again later.',
              });
            }
            twoFactorAttempts.set(ctx.context, userId);
            if (ctx.path === '/two-factor/verify-totp' && typeof body.code === 'string') {
              // A code is good once: claim its time step before Better Auth checks it. A second request with the same
              // code (or an older one) finds the step taken and is refused like any wrong code. The claim is one SQL
              // statement, so requests racing with the same code cannot both pass.
              const stored = await ctx.context.adapter.findOne<{ secret: string }>({
                model: 'twoFactor',
                where: [{ field: 'userId', value: userId }],
              });
              const step = stored
                ? matchingTotpStep(
                    await symmetricDecrypt({ key: ctx.context.secretConfig, data: stored.secret }),
                    body.code,
                  )
                : null;
              if (step !== null && !claimTotpStep(db, userId, step)) {
                twoFactorThrottle.recordFailure(userId);
                recordSecurityEvent('twofactor_failed');
                throw new APIError('UNAUTHORIZED', { code: 'INVALID_CODE', message: 'Invalid code' });
              }
            }
          }
        }
        if (PASSWORD_CHECK_PATHS.has(ctx.path)) {
          // A stolen session must not be enough to guess the password from many addresses: wrong passwords count
          // per account, in the same hourly allowance as wrong codes.
          const userId = (await getSessionFromCtx(ctx))?.user.id;
          if (userId) {
            if (twoFactorThrottle.retryAfter(userId) > 0)
              throw new APIError('TOO_MANY_REQUESTS', {
                code: 'TOO_MANY_ATTEMPTS',
                message: 'Too many attempts. Please try again later.',
              });
            passwordChecks.set(ctx.context, userId);
          }
        }
        // Password policy beyond length: common passwords, repeated characters, name/email.
        if (
          ctx.path === '/sign-up/email' ||
          ctx.path === '/change-password' ||
          ctx.path === '/reset-password' ||
          ctx.path === '/set-password'
        ) {
          const password = ctx.path === '/sign-up/email' ? body.password : body.newPassword;
          const problem = checkPassword(password, {
            email: typeof body.email === 'string' ? body.email : null,
            name: typeof body.name === 'string' ? body.name : null,
          });
          if (problem) throw new APIError('BAD_REQUEST', { code: 'PASSWORD_TOO_WEAK', message: problem });
        }
        // Deleting an account that has a password always asks for it (a fresh session alone is not enough).
        if (ctx.path === '/delete-user' && !body.password && !body.token) {
          const session = await getSessionFromCtx(ctx);
          if (session) {
            const accounts = await ctx.context.internalAdapter.findAccounts(session.user.id);
            if (accounts.some((account) => account.providerId === 'credential')) {
              throw new APIError('BAD_REQUEST', {
                code: 'PASSWORD_REQUIRED',
                message: 'Enter your password to delete your account.',
              });
            }
          }
        }
        // A new password always signs out every other session, whatever the browser asked for.
        if (ctx.path === '/change-password')
          return { context: { body: { ...body, revokeOtherSessions: true } } };
      }),

      after: createAuthMiddleware(async (ctx) => {
        const returned = ctx.context.returned as unknown;
        const failed = isAPIError(returned);
        if (!failed && SECURITY_CHANGE_PATHS.has(ctx.path)) recordSecurityEvent('account_security_change');
        const checkedPasswordOf = passwordChecks.get(ctx.context);
        if (checkedPasswordOf && failed && returned.body?.code === 'INVALID_PASSWORD')
          twoFactorThrottle.recordFailure(checkedPasswordOf);
        // Count wrong second-factor codes per account (and forget the count after a right one).
        const attemptedBy = twoFactorAttempts.get(ctx.context);
        if (attemptedBy) {
          if (!failed) twoFactorThrottle.recordSuccess(attemptedBy);
          else if (TWO_FACTOR_FAILURE_CODES.has(String(returned.body?.code))) {
            twoFactorThrottle.recordFailure(attemptedBy);
            recordSecurityEvent('twofactor_failed');
          }
          // Two-factor just went on: sessions made earlier with the password alone end, except the new one that
          // Better Auth just swapped in (otherwise an old session would pass for a two-factor sign-in, e.g. as admin).
          const enabledFor = twoFactorEnabling.get(ctx.context);
          const kept = ctx.context.newSession?.session.id;
          if (!failed && enabledFor && kept) {
            db.prepare('DELETE FROM session WHERE userId = ? AND id <> ?').run(enabledFor, kept);
            recordSecurityEvent('account_security_change');
          }
          return;
        }
        // Better Auth's two-factor plugin only guards the email + password sign-in. A sign-in through Google,
        // Microsoft, Apple or Facebook would otherwise skip the second factor, so the same challenge is started here.
        if (!SOCIAL_SIGN_IN_PATHS.has(ctx.path)) return;
        const signedIn = ctx.context.newSession;
        if (!(signedIn?.user as { twoFactorEnabled?: boolean } | undefined)?.twoFactorEnabled) return;
        deleteSessionCookie(ctx, true);
        await ctx.context.internalAdapter.deleteSession(signedIn!.session.token);
        ctx.context.setNewSession(null);
        const cookie = ctx.context.createAuthCookie(TWO_FACTOR_COOKIE, {
          maxAge: TWO_FACTOR_CHALLENGE_SECONDS,
        });
        const identifier = `2fa-${generateRandomString(20)}`;
        const expiresAt = new Date(Date.now() + TWO_FACTOR_CHALLENGE_SECONDS * 1000);
        await ctx.context.internalAdapter.createVerificationValue({
          value: signedIn!.user.id,
          identifier,
          expiresAt,
        });
        await ctx.context.internalAdapter.createVerificationValue({
          value: '0',
          identifier: `2fa-attempts-${identifier}`,
          expiresAt,
        });
        await ctx.setSignedCookie(cookie.name, identifier, ctx.context.secret, cookie.attributes);
        const location = failed ? new Headers(returned.headers).get('location') : null;
        if (!location) return ctx.json({ twoFactorRedirect: true, twoFactorMethods: ['totp'] });
        // Back to the sign-in page, on its second step, remembering where the person was going.
        const next = appPathOf(location, settings);
        throw ctx.redirect(
          `${settings.basePath}/sign-in?twoFactor=1${next ? `&next=${encodeURIComponent(next)}` : ''}`,
        );
      }),
    },

    databaseHooks: {
      user: {
        create: {
          // Admin switch (Settings): new accounts paused. Existing accounts still sign in.
          before: async (user, ctx) => {
            if (isEmailBlocked(db, user.email)) throw emailBlocked();
            if (!readSettings(db).registrationsOpen)
              throw new APIError('FORBIDDEN', {
                code: 'REGISTRATIONS_CLOSED',
                message: 'New sign-ups are paused for now. Please try again later.',
              });
            // The account's language starts as the one the person signed up in (page, saved choice or browser),
            // so emails and their other devices use it; the language switcher changes it later.
            const locale = requestLocale(ctx?.headers ?? ctx?.request?.headers);
            if (locale) return { data: { ...user, locale } };
          },
        },
        // Both deletions (the account page and the admin) go through the adapter's user delete, so this is the
        // one place the account's support tickets, files and usage links are erased (the unconfirmed sign-ups
        // cleanup only deletes accounts no table refers to). Before, not after: the delete would already have unlinked the tickets (ON DELETE SET NULL).
        delete: {
          before: async (user) => {
            eraseUserData(db, supportFilesDir(settings.dbPath), user.id);
          },
        },
      },
      session: {
        create: {
          // The only place a session is born (password, social, and after verification), so the
          // plan's session limit is enforced here, on the server, whatever the browser does.
          before: async (session, ctx) => {
            // Every session in this app is created inside an endpoint. If that ever stops being true the
            // limit cannot be checked, so refuse rather than let the session through unchecked.
            const internal = ctx?.context.internalAdapter;
            if (!internal)
              throw new APIError('INTERNAL_SERVER_ERROR', { message: 'Could not start a session.' });
            const owner = (await internal.findUserById(session.userId)) as { suspended?: unknown } | null;
            if (owner?.suspended === true || owner?.suspended === 1)
              throw new APIError('FORBIDDEN', {
                code: 'ACCOUNT_SUSPENDED',
                message: 'This account is suspended. Contact support.',
              });
            if (beforeSecondFactor(ctx, owner)) return { data: { createdAt: new Date() } };
            const { subject, max, active } = await sessionsOf(
              internal,
              session.userId,
              replacedSessionId(ctx),
            );
            if (max !== null && EntitlementService.sessionLimitReached(subject, active.length))
              throw limitReached(session.userId, max);
            // Stamp the creation time as late as possible: the check above is followed by an insert, and
            // the `after` hook ranks sessions by this time.
            return { data: { createdAt: new Date() } };
          },
          // The check above and the insert are not one step, so sign-ins that arrive together can all pass
          // it. Count again now that the row exists: the oldest sessions are kept, the newest beyond the
          // limit are revoked, and a sign-in whose own session was revoked is refused like the 5th one.
          after: async (session, ctx) => {
            const internal = ctx?.context.internalAdapter;
            if (!internal) return;
            if (beforeSecondFactor(ctx, await internal.findUserById(session.userId))) return;
            const { max, active } = await sessionsOf(internal, session.userId, replacedSessionId(ctx));
            if (max === null) return;
            for (const extra of active.slice(max))
              if (extra.id !== session.id) await internal.deleteSession(extra.token);
            const rank = active.findIndex((existing) => existing.id === session.id);
            if (rank !== -1 && rank < max) return;
            if (rank !== -1) await internal.deleteSession(session.token);
            throw limitReached(session.userId, max);
          },
        },
      },
    },
  } satisfies BetterAuthOptions;
}

const emailBlocked = () => {
  recordSecurityEvent('blocked_email');
  return new APIError('FORBIDDEN', {
    code: 'EMAIL_BLOCKED',
    message: 'This email address cannot be used on PDF NOVA. Contact support if you think this is a mistake.',
  });
};

/** @public Exported so the `Auth` type below is not lint-flagged as a type-only use. */
export function createAuth(settings: AuthSettings, db: DatabaseSync, send?: SendMail) {
  return betterAuth(buildAuthOptions(settings, db, send));
}

export type Auth = ReturnType<typeof createAuth>;
