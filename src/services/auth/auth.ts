import 'server-only';
import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { APIError, createAuthMiddleware, getSessionFromCtx } from 'better-auth/api';
import type { createInternalAdapter } from 'better-auth/db';
import type { DatabaseSync } from 'node:sqlite';
import { EntitlementService } from '@/lib/entitlements/service';
import { parsePlanId } from '@/lib/entitlements/plans';
import { checkPassword, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/lib/auth/password-policy';
import { type AuthSettings, isAppRedirect, refererOutsideApp, trustedOriginsFor } from './config';
import { type SendMail, existingAccountMail, passwordResetMail, verificationMail } from './mailer';
import { authRequestState } from './request-context';
import { WindowCounter } from './window-counter';

/**
 * The header the auth route overwrites with the address it derived itself (the last X-Forwarded-For
 * hop added by our reverse proxy). Better Auth's rate limiter and session records read the client
 * address from it, so a visitor cannot pick their own bucket by sending a fake X-Forwarded-For.
 */
export const CLIENT_IP_HEADER = 'x-pdfnova-client-ip';

export const MAX_NAME_LENGTH = 100;

type InternalAdapter = ReturnType<typeof createInternalAdapter>;

/** Request fields that tell Better Auth where to send the browser (or where a link in an email lands). */
const REDIRECT_FIELDS = ['callbackURL', 'redirectTo', 'errorCallbackURL', 'newUserCallbackURL'] as const;

/** At most this many auth emails (verify, reset, "you already have an account") per address per hour. */
export const MAX_MAILS_PER_RECIPIENT_PER_HOUR = 5;
const MAIL_WINDOW_MS = 60 * 60 * 1000;
const MAIL_TRACKED_RECIPIENTS = 10_000;

/** Prefix of every Better Auth cookie: `pdfnova.session_token`, `__Secure-pdfnova.session_token` over HTTPS. */
export const COOKIE_PREFIX = 'pdfnova';

/** Endpoints that hand tokens to the browser or that this site does not use. Reachable only server-side. */
export const DISABLED_PATHS = [
  '/get-session', // returns the session token; the site reads sessions on the server (/api/account/me)
  '/list-sessions', // ditto: our own /api/account/sessions lists sessions without their tokens
  '/revoke-session',
  '/revoke-sessions',
  '/get-access-token',
  '/refresh-token',
  '/account-info',
  '/list-accounts', // the account page lists sign-in methods on the server
  '/update-session',
  '/error', // Better Auth's own error page; errors go to our sign-in page instead
];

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
  const mailCount = new WindowCounter(MAIL_WINDOW_MS, MAIL_TRACKED_RECIPIENTS);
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
  /** Active sessions of a user, oldest first (ties by id, so racing requests agree on the order), and the plan's limit. */
  const sessionsOf = async (internal: InternalAdapter, userId: string) => {
    const user = await internal.findUserById(userId);
    const subject = { planId: parsePlanId((user as { plan?: unknown } | null)?.plan) };
    const max = EntitlementService.limit(subject, 'maxSessions');
    if (max === null) return { subject, max, active: [] }; // no limit on this plan: nothing to count
    const now = new Date();
    const active = (await internal.listSessions(userId, { onlyActiveSessions: true }))
      .filter((existing) => existing.expiresAt > now)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || (a.id < b.id ? -1 : 1),
      );
    return { subject, max, active };
  };
  // Not awaited: the response must not take longer when an email is sent (that would reveal whether
  // an address has an account). Senders never throw.
  const fireAndForget = (mail: Parameters<SendMail>[0]) => void sendMail(mail);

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
            sendResetPassword: async ({ user, url }: { user: { email: string }; url: string }) => {
              fireAndForget(passwordResetMail(user.email, url));
            },
            onExistingUserSignUp: async ({ user }: { user: { email: string } }) => {
              fireAndForget(
                existingAccountMail(user.email, `${settings.origin}${settings.basePath}/sign-in`),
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
          sendVerificationEmail: async ({ user, url }) => {
            fireAndForget(verificationMail(user.email, url));
          },
        }
      : undefined,

    socialProviders: {
      ...(providers.google && {
        google: {
          clientId: providers.google.clientId,
          get clientSecret() {
            return providers.google!.clientSecret();
          },
          prompt: 'select_account' as const,
        },
      }),
      ...(providers.microsoft && {
        microsoft: {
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
          clientId: providers.apple.clientId,
          // A getter: the secret is a JWT that is re-signed every 30 days.
          get clientSecret() {
            return providers.apple!.clientSecret();
          },
        },
      }),
    },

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
      },
      deleteUser: { enabled: true },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      // Deleting an account without a password needs a sign-in from the last 10 minutes.
      freshAge: 10 * 60,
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
          throw new APIError('FORBIDDEN', {
            code: 'INVALID_ORIGIN',
            message: 'This request did not come from the site.',
          });
        }
        const body = (ctx.body ?? {}) as Record<string, unknown>;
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
      }),
    },

    databaseHooks: {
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
            const { subject, max, active } = await sessionsOf(internal, session.userId);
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
            const { max, active } = await sessionsOf(internal, session.userId);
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

export function createAuth(settings: AuthSettings, db: DatabaseSync, send?: SendMail) {
  return betterAuth(buildAuthOptions(settings, db, send));
}

export type Auth = ReturnType<typeof createAuth>;
