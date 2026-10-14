import { describe, expect, it } from 'vitest';
import { authErrorMessage, socialErrorMessage } from './error-messages';

describe('authErrorMessage', () => {
  it('uses one generic message for wrong password and unknown email', () => {
    expect(authErrorMessage({ code: 'INVALID_EMAIL_OR_PASSWORD', status: 401 })).toBe(
      'Incorrect email or password.',
    );
  });

  it('shows our own server text for the session limit and weak passwords', () => {
    expect(
      authErrorMessage({
        code: 'SESSION_LIMIT_REACHED',
        message: 'You already have 4 active sessions.',
        status: 403,
      }),
    ).toBe('You already have 4 active sessions.');
    expect(
      authErrorMessage({ code: 'PASSWORD_TOO_WEAK', message: 'Use at least 10 characters.', status: 400 }),
    ).toBe('Use at least 10 characters.');
  });

  it('does not echo unknown server text', () => {
    expect(
      authErrorMessage({ code: 'SOMETHING_ELSE', message: '<script>alert(1)</script>', status: 500 }),
    ).toBe('Something went wrong. Please try again.');
    expect(authErrorMessage(null, 'custom')).toBe('custom');
  });

  it('explains two-factor failures without saying more than the person needs', () => {
    expect(authErrorMessage({ code: 'INVALID_CODE', status: 401 })).toMatch(/not correct/);
    expect(authErrorMessage({ code: 'INVALID_BACKUP_CODE', status: 401 })).toMatch(/already used/);
    expect(authErrorMessage({ code: 'INVALID_TWO_FACTOR_COOKIE', status: 401 })).toMatch(/Sign in again/);
    expect(authErrorMessage({ code: 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE', status: 400 })).toMatch(
      /Sign in again/,
    );
    // The lock answers 429: the generic wait message wins, and nothing says who or why.
    expect(authErrorMessage({ code: 'ACCOUNT_TEMPORARILY_LOCKED', status: 429 })).toMatch(
      /Too many attempts/,
    );
  });

  it('explains rate limits and missing configuration', () => {
    expect(authErrorMessage({ status: 429 })).toMatch(/Too many attempts/);
    expect(authErrorMessage({ status: 503 })).toMatch(/not set up/);
  });
});

describe('socialErrorMessage', () => {
  it('maps known codes and ignores descriptions', () => {
    expect(socialErrorMessage('SESSION_LIMIT_REACHED')).toBe('You already have 4 active sessions.');
    expect(socialErrorMessage('account_not_linked')).toMatch(/already exists/);
    expect(socialErrorMessage('access_denied')).toBe('Sign-in was cancelled.');
  });

  it('is generic for unknown codes and silent without one', () => {
    expect(socialErrorMessage('<img src=x onerror=alert(1)>')).toBe(
      'Signing in with that provider did not complete. Please try again.',
    );
    expect(socialErrorMessage(undefined)).toBeNull();
    expect(socialErrorMessage('')).toBeNull();
  });
});
