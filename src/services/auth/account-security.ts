import 'server-only';
import { isAPIError } from 'better-auth/api';
import { checkPassword } from '@/lib/auth/password-policy';
import { ApiError } from '@/services/api/errors';
import type { Auth } from './auth';
import { FRESH_SESSION_MINUTES } from './auth';
import type { AccountSession } from './session';
import { twoFactorThrottle } from './signin-throttle';

/**
 * Two account changes that Better Auth only offers on the server (or that need more than it checks), so the
 * site has routes of its own: adding a password to an account that signed up with a provider, and turning
 * two-factor sign-in off. Both take the browser's headers, so the person must be signed in.
 */

const TOO_MANY = 'Too many attempts. Please try again later.';

/** A Better Auth refusal as the answer this site gives; anything unexpected is rethrown (and logged by the route). */
function describe(error: unknown): ApiError | null {
  if (!isAPIError(error)) return null;
  const body = error.body as { code?: string; message?: string } | undefined;
  switch (body?.code) {
    case 'INVALID_PASSWORD':
      return new ApiError('BAD_REQUEST', 'That password is not correct.');
    case 'INVALID_CODE':
    case 'INVALID_BACKUP_CODE':
      return new ApiError('BAD_REQUEST', 'That code is not correct.');
    case 'TOO_MANY_ATTEMPTS':
    case 'ACCOUNT_TEMPORARILY_LOCKED':
      return new ApiError('RATE_LIMITED', TOO_MANY);
    case 'PASSWORD_TOO_WEAK':
    case 'PASSWORD_TOO_SHORT':
    case 'PASSWORD_TOO_LONG':
      return new ApiError('BAD_REQUEST', body.message ?? 'Choose a different password.');
    case 'PASSWORD_ALREADY_SET':
      return new ApiError(
        'BAD_REQUEST',
        'This account already has a password. Use “Change password” instead.',
      );
    case 'SESSION_LIMIT_REACHED':
      return new ApiError('FORBIDDEN', body.message ?? 'You already have the maximum number of sessions.');
    case 'UNAUTHORIZED':
      return new ApiError('UNAUTHORIZED', 'Sign in again to continue.');
    case 'PASSWORD_REQUIRED':
      return new ApiError('BAD_REQUEST', 'Enter your password to delete your account.');
    case 'SESSION_EXPIRED':
    case 'SESSION_NOT_FRESH':
      return new ApiError(
        'FORBIDDEN',
        `For your security, sign in again and retry within ${FRESH_SESSION_MINUTES} minutes.`,
      );
    case 'TOTP_NOT_ENABLED':
    case 'TWO_FACTOR_NOT_ENABLED':
    case 'BACKUP_CODES_NOT_ENABLED':
      return new ApiError('BAD_REQUEST', 'Two-factor sign-in is not turned on for this account.');
    default:
      // Any other refusal is a client error (status below 500) and not worth a 500 page.
      return error.statusCode >= 400 && error.statusCode < 500
        ? new ApiError('BAD_REQUEST', 'That request could not be completed.')
        : null;
  }
}

/** Runs a Better Auth call, turning its expected refusals into ApiErrors. */
async function attempt<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw describe(error) ?? error;
  }
}

/** Whether a sign-in is recent enough to change how the account can be entered (same window as Better Auth's `freshAge`). */
export function isFreshSession(session: Pick<AccountSession, 'signedInAt'>, now = Date.now()): boolean {
  return now - session.signedInAt < FRESH_SESSION_MINUTES * 60_000;
}

/**
 * Adds a password to an account that has none (it signed up with Google, Microsoft, Apple or Facebook), so the person
 * can also sign in with their email. The password rules are the usual ones. Because this adds a new way in, it needs
 * a sign-in from the last 10 minutes and an email address that is verified (an unverified address, e.g. a Facebook
 * one, could belong to somebody else).
 */
export async function setAccountPassword(
  auth: Auth,
  headers: Headers,
  session: AccountSession,
  newPassword: unknown,
): Promise<void> {
  if (!isFreshSession(session)) {
    throw new ApiError(
      'FORBIDDEN',
      `For your security, sign in again and then add the password within ${FRESH_SESSION_MINUTES} minutes.`,
    );
  }
  if (!session.user.emailVerified) {
    throw new ApiError('FORBIDDEN', 'Verify your email address first, then add a password.');
  }
  const problem = checkPassword(newPassword, { email: session.user.email, name: session.user.name });
  if (problem) throw new ApiError('BAD_REQUEST', problem);
  await attempt(() => auth.api.setPassword({ headers, body: { newPassword: newPassword as string } }));
}

/** Six digits (spaces allowed) are an authenticator code; anything else is treated as a backup code. */
export function looksLikeTotp(code: string): boolean {
  return /^\d{6}$/.test(code.replace(/\s+/g, ''));
}

const NEED_CODE = 'Enter a code from your authenticator app, or a backup code.';

/** The password of the signed-in person. A wrong one counts against the account's hourly allowance (`twoFactorThrottle`). */
async function verifyOwnPassword(
  auth: Auth,
  headers: Headers,
  userId: string,
  password: string,
): Promise<void> {
  try {
    await auth.api.verifyPassword({ headers, body: { password } });
  } catch (error) {
    if (isAPIError(error)) twoFactorThrottle.recordFailure(userId);
    throw describe(error) ?? error;
  }
}

/**
 * A current authenticator code or an unused backup code of the signed-in person. The Better Auth hooks count a wrong
 * code against the account's allowance, forget the count after a right one, and refuse a TOTP code that was already
 * used (`totp-replay.ts`).
 */
async function checkSecondFactor(auth: Auth, headers: Headers, code: unknown): Promise<void> {
  if (typeof code !== 'string' || code.trim().length === 0 || code.length > 64)
    throw new ApiError('BAD_REQUEST', NEED_CODE);
  const cleaned = code.trim();
  if (looksLikeTotp(cleaned)) {
    await attempt(() => auth.api.verifyTOTP({ headers, body: { code: cleaned.replace(/\s+/g, '') } }));
  } else {
    await attempt(() => auth.api.verifyBackupCode({ headers, body: { code: cleaned } }));
  }
}

/**
 * Turns two-factor sign-in off. Needs the password AND a current code (authenticator or backup), so a session on
 * its own, or a stolen password on its own, is not enough. Wrong passwords and wrong codes both count against the
 * account's hourly allowance (`twoFactorThrottle`). Returns the headers to send back: Better Auth swaps the session.
 */
export async function disableTwoFactorWithCode(
  auth: Auth,
  headers: Headers,
  userId: string,
  input: { password: unknown; code: unknown },
): Promise<Headers> {
  const { password, code } = input;
  if (typeof password !== 'string' || password.length === 0 || password.length > 128)
    throw new ApiError('BAD_REQUEST', 'Enter your password.');
  if (typeof code !== 'string' || code.trim().length === 0 || code.length > 64)
    throw new ApiError('BAD_REQUEST', NEED_CODE);
  if (twoFactorThrottle.retryAfter(userId) > 0) throw new ApiError('RATE_LIMITED', TOO_MANY);
  // Password first, so a wrong one never uses up a backup code.
  await verifyOwnPassword(auth, headers, userId, password);
  await checkSecondFactor(auth, headers, code);
  const result = await attempt(() =>
    auth.api.disableTwoFactor({ headers, body: { password }, returnHeaders: true }),
  );
  return result.headers;
}

/**
 * Deletes the signed-in account for good. An account with a password asks for it; an account with two-factor on ALSO
 * needs a current authenticator or backup code, so a stolen password plus a stolen session cannot erase it. (An account
 * without a password needs a sign-in from the last 10 minutes instead, which Better Auth checks.) Wrong passwords and
 * codes count against the account's hourly allowance. Returns the headers to send back: they clear the session cookie.
 */
export async function deleteAccountWithChecks(
  auth: Auth,
  headers: Headers,
  session: Pick<AccountSession, 'user'>,
  input: { password: unknown; code: unknown },
): Promise<Headers> {
  const { id: userId, twoFactorEnabled } = session.user;
  const { password, code } = input;
  const hasPassword = (await attempt(() => auth.api.listUserAccounts({ headers }))).some(
    (account) => account.providerId === 'credential',
  );
  if (hasPassword && (typeof password !== 'string' || password.length === 0 || password.length > 128))
    throw new ApiError('BAD_REQUEST', 'Enter your password to delete your account.');
  if (twoFactorEnabled && (typeof code !== 'string' || code.trim().length === 0 || code.length > 64))
    throw new ApiError('BAD_REQUEST', NEED_CODE);
  if (twoFactorThrottle.retryAfter(userId) > 0) throw new ApiError('RATE_LIMITED', TOO_MANY);

  if (hasPassword) await verifyOwnPassword(auth, headers, userId, password as string);
  if (twoFactorEnabled) await checkSecondFactor(auth, headers, code);
  const result = await attempt(() =>
    auth.api.deleteUser({
      headers,
      body: hasPassword ? { password: password as string } : {},
      returnHeaders: true,
    }),
  );
  return result.headers;
}

/** How many unused backup codes the account has left (the codes themselves never leave the server). */
export async function countBackupCodes(auth: Auth, userId: string): Promise<number> {
  try {
    const { backupCodes } = await auth.api.viewBackupCodes({ body: { userId } });
    return backupCodes.length;
  } catch {
    return 0;
  }
}
