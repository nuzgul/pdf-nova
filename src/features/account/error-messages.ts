import { errorText, type ErrorParams } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import type accountForms from '@/i18n/messages/en/workspaces/account-forms';
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordProblemOf,
  type PasswordProblem,
} from '@/lib/auth/password-problems';
import { PLANS } from '@/lib/entitlements/plans';

/** The account form strings in the page language (`useWorkspaceMessages('account-forms', en)`). */
export type AccountFormsMessages = typeof accountForms;

/** What the account forms show for an error returned by the auth API. Plain, specific and never leaks account existence. */
export interface AuthApiError {
  code?: string;
  message?: string;
  status?: number;
}

type ErrorKey = keyof AccountFormsMessages['errors'];

/** Better Auth error codes → the message (in `account-forms` → `errors`) to show. */
const BY_CODE: Record<string, Exclude<ErrorKey, 'sessionLimit'>> = {
  INVALID_EMAIL_OR_PASSWORD: 'invalidEmailOrPassword',
  INVALID_PASSWORD: 'wrongPassword',
  EMAIL_NOT_VERIFIED: 'emailNotVerified',
  TOO_MANY_ATTEMPTS: 'tooManyAttempts',
  USER_ALREADY_EXISTS: 'accountExists',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'accountExists',
  INVALID_EMAIL: 'invalidEmail',
  PASSWORD_REQUIRED: 'passwordRequired',
  SESSION_EXPIRED: 'freshSession',
  SESSION_NOT_FRESH: 'freshSession',
  INVALID_TOKEN: 'linkExpired',
  TOKEN_EXPIRED: 'linkExpired',
  FAILED_TO_UNLINK_LAST_ACCOUNT: 'lastSignInMethod',
  SOCIAL_ACCOUNT_ALREADY_LINKED: 'alreadyConnected',
  LINKED_ACCOUNT_ALREADY_EXISTS: 'alreadyConnected',
  CREDENTIAL_ACCOUNT_NOT_FOUND: 'noPassword',
  INVALID_CODE: 'wrongCode',
  INVALID_BACKUP_CODE: 'wrongBackupCode',
  INVALID_TWO_FACTOR_COOKIE: 'stepExpired',
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: 'tooManyWrongCodesSignIn',
  ACCOUNT_TEMPORARILY_LOCKED: 'tooManyWrongCodes',
  TOTP_NOT_ENABLED: 'twoFactorNotSetUp',
  TOTP_ALREADY_ENABLED: 'twoFactorAlreadyOn',
  TWO_FACTOR_NOT_ENABLED: 'twoFactorNotOn',
  PASSWORD_ALREADY_SET: 'passwordAlreadySet',
  INVALID_ORIGIN: 'wrongOrigin',
  INVALID_REDIRECT: 'wrongOrigin',
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED: 'wrongOrigin',
  EMAIL_BLOCKED: 'emailBlocked',
  ACCOUNT_SUSPENDED: 'accountSuspended',
  CAPTCHA_REQUIRED: 'captchaRequired',
  CAPTCHA_FAILED: 'captchaFailed',
};

/** A password rule's text in the page language ({min}/{max} filled in). */
export function passwordProblemText(t: AccountFormsMessages, problem: PasswordProblem) {
  return fmt(t.password[problem], { min: MIN_PASSWORD_LENGTH, max: MAX_PASSWORD_LENGTH });
}

/**
 * The message for an error of the Better Auth client, in the page language. Server text is never echoed: codes
 * whose server text is written by us (`PASSWORD_TOO_WEAK`, `SESSION_LIMIT_REACHED`) are recognised by it and
 * shown from `t` instead.
 */
export function authErrorMessage(
  error: AuthApiError | null | undefined,
  t: AccountFormsMessages,
  locale: string,
  fallback: string = t.errors.generic,
): string {
  if (!error) return fallback;
  if (error.status === 429) return t.errors.rateLimited;
  if (error.code === 'PASSWORD_TOO_WEAK') {
    const problem = passwordProblemOf(error.message);
    if (problem) return passwordProblemText(t, problem);
  }
  if (error.code === 'PASSWORD_TOO_SHORT') return passwordProblemText(t, 'tooShort');
  if (error.code === 'PASSWORD_TOO_LONG') return passwordProblemText(t, 'tooLong');
  if (error.code === 'SESSION_LIMIT_REACHED') {
    const count = /^You already have (\d+) active sessions?\.$/.exec(error.message ?? '')?.[1];
    if (count) return plural(locale, t.errors.sessionLimit, Number(count));
  }
  const key = error.code ? BY_CODE[error.code] : undefined;
  if (key) return fmt(t.errors[key], { action: t.common.changePassword });
  if (error.status === 503) return t.errors.notSetUp;
  return fallback;
}

/**
 * Messages for the `?error=` code Better Auth appends when a social sign-in fails. The accompanying
 * `error_description` is attacker-controllable text, so it is never shown.
 */
export function socialErrorMessage(
  code: string | undefined | null,
  t: AccountFormsMessages,
  locale: string,
): string | null {
  if (!code) return null;
  switch (code) {
    case 'SESSION_LIMIT_REACHED': {
      const max = PLANS.enterprise.limits.maxSessions;
      return max === null ? t.social.failed : plural(locale, t.errors.sessionLimit, max);
    }
    case 'account_not_linked':
    case 'unable_to_link_account':
      return t.social.accountNotLinked;
    case 'email_not_found':
      return t.social.emailNotFound;
    case 'email_does_not_match':
      return t.social.emailMismatch;
    case 'account_already_linked_to_different_user':
      return t.social.linkedElsewhere;
    case 'access_denied':
      return t.social.cancelled;
    default:
      return t.social.failed;
  }
}

/**
 * An error answered by one of our /api/account/* routes: `{ error: { code, message, key?, ...params } }`. `key`
 * names a message of the `errors` namespace (`api.*`) and the body carries its parameters; `message` is the
 * English text, for logs and as a fallback.
 */
export class AccountApiError extends Error {
  constructor(
    message: string,
    readonly key?: string,
    readonly params?: ErrorParams,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'AccountApiError';
  }
}

/** The text of an error thrown by `accountFetch` (or anything else) in the page language. Never shows raw exception text. */
export function accountErrorText(
  error: unknown,
  t: AccountFormsMessages,
  errors: unknown,
  locale: string,
): string {
  if (!(error instanceof AccountApiError)) return t.errors.generic;
  if (error.key) return errorText(error, errors, locale);
  // Password rules come from the server as plain English sentences.
  const problem = passwordProblemOf(error.message);
  return problem ? passwordProblemText(t, problem) : errorText(error, errors, locale) || t.errors.generic;
}
