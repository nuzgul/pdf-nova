import { PLANS } from '@/lib/entitlements/plans';

/** What the account forms show for an error returned by the auth API. Plain, specific and never leaks account existence. */
export interface AuthApiError {
  code?: string;
  message?: string;
  status?: number;
}

const BY_CODE: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Incorrect email or password.',
  INVALID_PASSWORD: 'That password is not correct.',
  EMAIL_NOT_VERIFIED: 'Verify your email first. We have sent you a new link.',
  TOO_MANY_ATTEMPTS: 'Too many sign-in attempts. Please try again in a few minutes.',
  USER_ALREADY_EXISTS: 'An account with this email already exists. Try signing in instead.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'An account with this email already exists. Try signing in instead.',
  INVALID_EMAIL: 'Enter a valid email address.',
  PASSWORD_TOO_SHORT: 'Use at least 10 characters.',
  PASSWORD_TOO_LONG: 'Use at most 128 characters.',
  PASSWORD_REQUIRED: 'Enter your password to delete your account.',
  SESSION_EXPIRED: 'For your security, sign in again and retry within 10 minutes.',
  SESSION_NOT_FRESH: 'For your security, sign in again and retry within 10 minutes.',
  INVALID_TOKEN: 'This link has expired or was already used. Request a new one.',
  TOKEN_EXPIRED: 'This link has expired or was already used. Request a new one.',
  FAILED_TO_UNLINK_LAST_ACCOUNT: 'You cannot remove your only way to sign in. Add another one first.',
  SOCIAL_ACCOUNT_ALREADY_LINKED: 'That account is already connected.',
  LINKED_ACCOUNT_ALREADY_EXISTS: 'That account is already connected.',
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    'This account has no password. Sign in with the provider you used to create it.',
  INVALID_CODE: 'That code is not correct. Check your authenticator app and try again.',
  INVALID_BACKUP_CODE: 'That backup code is not correct, or it was already used.',
  INVALID_TWO_FACTOR_COOKIE: 'This step expired. Sign in again with your password.',
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: 'Too many wrong codes. Sign in again with your password.',
  ACCOUNT_TEMPORARILY_LOCKED: 'Too many wrong codes. Please try again in a few minutes.',
  TOTP_NOT_ENABLED: 'Two-factor sign-in is not set up yet. Start the set-up again.',
  TOTP_ALREADY_ENABLED: 'Two-factor sign-in is already on.',
  TWO_FACTOR_NOT_ENABLED: 'Two-factor sign-in is not on.',
  PASSWORD_ALREADY_SET: 'This account already has a password. Use “Change password” instead.',
  INVALID_ORIGIN: 'This request did not come from the site. Reload the page and try again.',
  INVALID_REDIRECT: 'This request did not come from the site. Reload the page and try again.',
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED:
    'This request did not come from the site. Reload the page and try again.',
};

/** Codes whose server text is written by us and safe to show as is. */
const OWN_MESSAGE = new Set(['PASSWORD_TOO_WEAK', 'SESSION_LIMIT_REACHED']);

export function authErrorMessage(
  error: AuthApiError | null | undefined,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!error) return fallback;
  if (error.status === 429) return 'Too many attempts. Please wait a moment and try again.';
  if (error.code && OWN_MESSAGE.has(error.code) && error.message) return error.message;
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code];
  if (error.status === 503) return 'Accounts are not set up on this site yet.';
  return fallback;
}

/**
 * Messages for the `?error=` code Better Auth appends when a social sign-in fails. The accompanying
 * `error_description` is attacker-controllable text, so it is never shown.
 */
export function socialErrorMessage(code: string | undefined | null): string | null {
  if (!code) return null;
  switch (code) {
    case 'SESSION_LIMIT_REACHED':
      return `You already have ${PLANS.enterprise.limits.maxSessions} active sessions.`;
    case 'account_not_linked':
    case 'unable_to_link_account':
      return 'An account with this email already exists. Sign in the way you did before, then connect this provider from your Account page.';
    case 'email_not_found':
      return 'That provider did not share an email address, so we could not create an account.';
    case 'email_does_not_match':
      return 'That account uses a different email address than your PDF NOVA account.';
    case 'account_already_linked_to_different_user':
      return 'That account is already connected to another PDF NOVA account.';
    case 'access_denied':
      return 'Sign-in was cancelled.';
    default:
      return 'Signing in with that provider did not complete. Please try again.';
  }
}
