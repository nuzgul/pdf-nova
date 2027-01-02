import { describe, expect, it } from 'vitest';
import enErrors from '@/i18n/messages/en/workspaces/errors';
import en from '@/i18n/messages/en/workspaces/account-forms';
import { checkPassword, passwordProblem } from '@/lib/auth/password-policy';
import {
  AccountApiError,
  accountErrorText,
  authErrorMessage,
  passwordProblemText,
  socialErrorMessage,
} from './error-messages';

const auth = (error: Parameters<typeof authErrorMessage>[0], fallback?: string) =>
  authErrorMessage(error, en, 'en', fallback);

describe('authErrorMessage', () => {
  it('uses one generic message for wrong password and unknown email', () => {
    expect(auth({ code: 'INVALID_EMAIL_OR_PASSWORD', status: 401 })).toBe('Incorrect email or password.');
  });

  it('shows our own server text for the session limit and weak passwords', () => {
    expect(
      auth({
        code: 'SESSION_LIMIT_REACHED',
        message: 'You already have 4 active sessions.',
        status: 403,
      }),
    ).toBe('You already have 4 active sessions.');
    expect(auth({ code: 'PASSWORD_TOO_WEAK', message: 'Use at least 10 characters.', status: 400 })).toBe(
      'Use at least 10 characters.',
    );
  });

  it('translates those server sentences instead of echoing them', () => {
    const fr = {
      ...en,
      password: { ...en.password, tooShort: 'Au moins {min} caractères.' },
      errors: {
        ...en.errors,
        sessionLimit: { one: '{count} session.', other: '{count} sessions.' },
        wrongCode: 'Code incorrect.',
      },
    };
    expect(
      authErrorMessage(
        { code: 'PASSWORD_TOO_WEAK', message: 'Use at least 10 characters.', status: 400 },
        fr,
        'fr',
      ),
    ).toBe('Au moins 10 caractères.');
    expect(authErrorMessage({ code: 'PASSWORD_TOO_SHORT', status: 400 }, fr, 'fr')).toBe(
      'Au moins 10 caractères.',
    );
    expect(
      authErrorMessage(
        { code: 'SESSION_LIMIT_REACHED', message: 'You already have 4 active sessions.', status: 403 },
        fr,
        'fr',
      ),
    ).toBe('4 sessions.');
    expect(authErrorMessage({ code: 'INVALID_CODE', status: 401 }, fr, 'fr')).toBe('Code incorrect.');
  });

  it('does not echo unknown server text', () => {
    expect(auth({ code: 'SOMETHING_ELSE', message: '<script>alert(1)</script>', status: 500 })).toBe(
      'Something went wrong. Please try again.',
    );
    expect(auth({ code: 'PASSWORD_TOO_WEAK', message: '<script>alert(1)</script>', status: 400 })).toBe(
      'Something went wrong. Please try again.',
    );
    expect(auth(null, 'custom')).toBe('custom');
  });

  it('explains two-factor failures without saying more than the person needs', () => {
    expect(auth({ code: 'INVALID_CODE', status: 401 })).toMatch(/not correct/);
    expect(auth({ code: 'INVALID_BACKUP_CODE', status: 401 })).toMatch(/already used/);
    expect(auth({ code: 'INVALID_TWO_FACTOR_COOKIE', status: 401 })).toMatch(/Sign in again/);
    expect(auth({ code: 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE', status: 400 })).toMatch(/Sign in again/);
    // The lock answers 429: the generic wait message wins, and nothing says who or why.
    expect(auth({ code: 'ACCOUNT_TEMPORARILY_LOCKED', status: 429 })).toMatch(/Too many attempts/);
  });

  it('explains rate limits and missing configuration', () => {
    expect(auth({ status: 429 })).toMatch(/Too many attempts/);
    expect(auth({ status: 503 })).toMatch(/not set up/);
  });

  it('names the change-password button in the "already has a password" hint', () => {
    expect(auth({ code: 'PASSWORD_ALREADY_SET', status: 400 })).toBe(
      'This account already has a password. Use “Change password” instead.',
    );
  });
});

describe('password rules', () => {
  it('has English texts identical to what the server sends', () => {
    const samples = {
      required: undefined,
      tooShort: 'nine-char',
      tooLong: 'x'.repeat(129),
      common: 'Password123',
      repetitive: 'abababababab',
    } as const;
    for (const [problem, password] of Object.entries(samples)) {
      expect(passwordProblem(password), problem).toBe(problem);
      expect(passwordProblemText(en, problem as keyof typeof samples), problem).toBe(checkPassword(password));
    }
    expect(passwordProblemText(en, 'personal')).toBe(
      checkPassword('someone@example.com', { email: 'someone@example.com' }),
    );
  });
});

describe('socialErrorMessage', () => {
  it('maps known codes and ignores descriptions', () => {
    expect(socialErrorMessage('SESSION_LIMIT_REACHED', en, 'en')).toBe('You already have 4 active sessions.');
    expect(socialErrorMessage('account_not_linked', en, 'en')).toMatch(/already exists/);
    expect(socialErrorMessage('access_denied', en, 'en')).toBe('Sign-in was cancelled.');
  });

  it('is generic for unknown codes and silent without one', () => {
    expect(socialErrorMessage('<img src=x onerror=alert(1)>', en, 'en')).toBe(
      'Signing in with that provider did not complete. Please try again.',
    );
    expect(socialErrorMessage(undefined, en, 'en')).toBeNull();
    expect(socialErrorMessage('', en, 'en')).toBeNull();
  });
});

describe('accountErrorText', () => {
  const text = (error: unknown) => accountErrorText(error, en, enErrors, 'en');

  it('shows the message of the server key, with the error body as parameters', () => {
    expect(text(new AccountApiError('x', 'api.freshSession', { minutes: 10 }, 'FORBIDDEN'))).toBe(
      'For your security, sign in again and retry within 10 minutes.',
    );
  });

  it('translates a password rule that arrives as plain English', () => {
    const fr = { ...en, password: { ...en.password, common: 'Trop courant.' } };
    expect(
      accountErrorText(
        new AccountApiError('That password is too common. Choose something less guessable.'),
        fr,
        enErrors,
        'fr',
      ),
    ).toBe('Trop courant.');
  });

  it('falls back to the server message without a key, and never shows raw exception text', () => {
    expect(text(new AccountApiError('Plain server text.'))).toBe('Plain server text.');
    expect(text(new TypeError('Failed to fetch'))).toBe('Something went wrong. Please try again.');
  });
});
