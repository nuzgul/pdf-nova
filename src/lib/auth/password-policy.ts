import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PROBLEM_TEXT,
  type PasswordProblem,
} from './password-problems';

export {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  passwordProblemOf,
  type PasswordProblem,
} from './password-problems';

function normalize(value: string): string {
  return value.toLowerCase().replace(/[\s._-]+/g, '');
}

/** A small list of the passwords attackers try first, compared after lowercasing and without separators. */
const COMMON_PASSWORDS = new Set(
  [
    'password1',
    'password12',
    'password123',
    'password1234',
    'passw0rd123',
    'p@ssw0rd123',
    '1234567890',
    '12345678910',
    '0123456789',
    '123456789a',
    'qwertyuiop',
    'qwerty12345',
    'qwerty123456',
    'qwertyuiop123',
    '1qaz2wsx3edc',
    'iloveyou123',
    'letmein123',
    'welcome123',
    'welcome1234',
    'administrator',
    'admin12345',
    'admin123456',
    'abcdefghij',
    'abcd1234567',
    'azertyuiop',
    'azerty12345',
    'changeme123',
    'trustno1234',
    'superman123',
    'football123',
    'baseball123',
    'monkey12345',
    'dragon12345',
    'sunshine123',
    'princess123',
    'pdfnova123',
    'pdfnova1234',
    'pdfnow12345',
  ].map(normalize),
);

/**
 * Password rules: 10–128 characters, not a well-known password, not made of one or two repeated
 * characters, and not just the person's email address or name. Returns why the password is refused,
 * or null when it is acceptable. Length plus a blocklist is what current guidance
 * (NIST SP 800-63B) recommends; there are no character-class rules.
 */
export function passwordProblem(
  password: unknown,
  context: { email?: string | null; name?: string | null } = {},
): PasswordProblem | null {
  if (typeof password !== 'string') return 'required';
  if (password.length < MIN_PASSWORD_LENGTH) return 'tooShort';
  if (password.length > MAX_PASSWORD_LENGTH) return 'tooLong';
  const plain = normalize(password);
  if (COMMON_PASSWORDS.has(plain)) return 'common';
  if (new Set(plain).size <= 2) return 'repetitive';
  const email = context.email?.trim().toLowerCase();
  const name = context.name ? normalize(context.name) : '';
  if (
    (email && (plain === normalize(email) || plain === normalize(email.split('@')[0] ?? '_'))) ||
    (name.length >= 4 && plain === name)
  ) {
    return 'personal';
  }
  return null;
}

/** `passwordProblem` as the English sentence the server sends back, or null when the password is acceptable. */
export function checkPassword(
  password: unknown,
  context: { email?: string | null; name?: string | null } = {},
): string | null {
  const problem = passwordProblem(password, context);
  return problem && PROBLEM_TEXT[problem];
}
