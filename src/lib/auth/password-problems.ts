/**
 * The password rules' limits and refusal reasons, without the blocklist: small enough for the browser (the
 * account forms translate the reasons). The checks themselves are in ./password-policy.ts.
 */
export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 128;

/** Why a password was refused. The account forms translate these (`account-forms` → `password.*`). */
export type PasswordProblem = 'required' | 'tooShort' | 'tooLong' | 'common' | 'repetitive' | 'personal';

/** The English reasons, as the server sends them (Better Auth refusals, API answers). */
export const PROBLEM_TEXT: Record<PasswordProblem, string> = {
  required: 'Enter a password.',
  tooShort: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  tooLong: `Use at most ${MAX_PASSWORD_LENGTH} characters.`,
  common: 'That password is too common. Choose something less guessable.',
  repetitive: 'That password is too repetitive. Choose something less guessable.',
  personal: 'Do not use your name or email address as your password.',
};

/** The reason behind one of the English sentences `checkPassword` produces (so a client can translate it), or null. */
export function passwordProblemOf(message: unknown): PasswordProblem | null {
  const found = (Object.entries(PROBLEM_TEXT) as [PasswordProblem, string][]).find(
    ([, text]) => text === message,
  );
  return found?.[0] ?? null;
}
