import 'server-only';
import { createHmac } from 'node:crypto';
import type { BetterAuthPlugin } from 'better-auth';
import type { DatabaseSync } from 'node:sqlite';

/**
 * A one-time code must be one time. Better Auth accepts a TOTP code for as long as its 30-second step is within one
 * step of the clock (about 90 seconds) and does not remember that it was used, so a code that was seen over somebody's
 * shoulder (or typed into a phishing page) could be used again. This remembers, per account, the last time step that
 * was accepted (`twoFactor.lastUsedStep`) and refuses any code that belongs to that step or an earlier one.
 *
 * It follows Better Auth's own TOTP settings in `auth.ts`: SHA-1, 6 digits, 30-second steps, accepts the previous,
 * current and next step. The secret Better Auth stores is a random string whose raw bytes are the HMAC key.
 */
const PERIOD_MS = 30_000;
const DIGITS = 6;
const WINDOW = 1;

function hotp(secret: string, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const hash = createHmac('sha1', Buffer.from(secret, 'utf8')).update(message).digest();
  const offset = hash[hash.length - 1]! & 0xf;
  const binary =
    ((hash[offset]! & 0x7f) << 24) | (hash[offset + 1]! << 16) | (hash[offset + 2]! << 8) | hash[offset + 3]!;
  return String(binary % 10 ** DIGITS).padStart(DIGITS, '0');
}

/**
 * The time step a code belongs to (the latest one, if it fits several), or null when it is not a valid code for this
 * secret right now. Compared exactly like Better Auth compares: no trimming, so only a code it would accept matches.
 */
export function matchingTotpStep(secret: string, code: string, now = Date.now()): number | null {
  if (!/^\d+$/.test(code) || code.length !== DIGITS) return null;
  const current = Math.floor(now / PERIOD_MS);
  for (let step = current + WINDOW; step >= current - WINDOW; step--) {
    if (hotp(secret, step) === code) return step;
  }
  return null;
}

/**
 * Marks a time step as used for this account. True when it is newer than every step accepted before; false when it was
 * already used or is older (a replay). One SQL statement, so two requests with the same code cannot both win.
 */
export function claimTotpStep(db: DatabaseSync, userId: string, step: number): boolean {
  const result = db
    .prepare(
      'UPDATE twoFactor SET lastUsedStep = ? WHERE userId = ? AND (lastUsedStep IS NULL OR lastUsedStep < ?)',
    )
    .run(step, userId, step);
  return Number(result.changes) === 1;
}

/** Adds the `lastUsedStep` column to Better Auth's two-factor table (created and migrated with the rest of the schema). */
export const totpReplayColumn = {
  id: 'totp-replay-column',
  schema: {
    twoFactor: {
      fields: {
        lastUsedStep: { type: 'number', required: false, input: false, returned: false },
      },
    },
  },
} satisfies BetterAuthPlugin;
