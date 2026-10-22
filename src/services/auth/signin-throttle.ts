import 'server-only';
import { createHash } from 'node:crypto';
import { WindowCounter } from './window-counter';

/**
 * Failed-sign-in throttling per email address, on top of the per-IP limits: after MAX_FAILURES wrong
 * attempts within WINDOW_MS the address is refused (whatever password is sent) until the window ends.
 * That stops a botnet that spreads one guess per IP across a single account (credential stuffing).
 * The tradeoff is that someone can briefly lock out a known address; it clears by itself, and
 * password reset (when mail is configured) still works. Keys are hashes, never logged.
 *
 * The table holds at most MAX_ENTRIES addresses (keys are 16-byte hashes, ~150 bytes per entry, so a full
 * table is ~30 MB). When it is full of live counters a live counter is never evicted (that would reset the
 * address someone is hammering, see WindowCounter) and nobody is refused either: an address that cannot be
 * counted must pass the bot check instead (`untracked`, used by handler.ts).
 */
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 200_000;

export class SignInThrottle {
  private readonly counter: WindowCounter;

  constructor(
    maxEntries = MAX_ENTRIES,
    private readonly maxFailures = MAX_FAILURES,
    windowMs = WINDOW_MS,
  ) {
    this.counter = new WindowCounter(windowMs, maxEntries);
  }

  private key(email: string): string {
    return createHash('sha256').update(email.trim().toLowerCase()).digest('base64url').slice(0, 22);
  }

  /** Seconds to wait before this email may try again (it has reached the failure limit), or 0 when it may. */
  retryAfter(email: string, now = Date.now()): number {
    const key = this.key(email);
    return this.counter.count(key, now) > 0 ? this.counter.retryAfter(key, this.maxFailures, now) : 0;
  }

  /** True when this email is not counted yet and the table is full, so a failure would not be counted. */
  untracked(email: string, now = Date.now()): boolean {
    const key = this.key(email);
    return this.counter.count(key, now) === 0 && this.counter.retryAfter(key, Infinity, now) > 0;
  }

  /** Failures counted for this email in the current window. */
  failures(email: string, now = Date.now()): number {
    return this.counter.count(this.key(email), now);
  }

  recordFailure(email: string, now = Date.now()): void {
    this.counter.hit(this.key(email), now);
  }

  recordSuccess(email: string): void {
    this.counter.delete(this.key(email));
  }
}

export const signInThrottle = new SignInThrottle();

/**
 * Failed sign-ins per client address (same window; IPv6 by /64, see `clientAddress`). Never refuses anything by
 * itself: from a few failures on, a sign-in from that address (or for that email) must pass the bot check.
 */
export const signInAddressFailures = new SignInThrottle(MAX_ENTRIES, Infinity);

/**
 * Wrong two-factor codes per account (keyed by user id): 10 an hour, on top of Better Auth's own limits
 * (5 per challenge, then a 15-minute account lock after 10 in a row). Someone who already has the password
 * can therefore try about 240 codes a day instead of about 960. Shared by the Better Auth hooks and the
 * "turn off two-factor" route, which Next.js may load as separate module copies, hence globalThis.
 */
const globalState = globalThis as typeof globalThis & { __pdfNovaTwoFactorThrottle?: SignInThrottle };
export const twoFactorThrottle = (globalState.__pdfNovaTwoFactorThrottle ??= new SignInThrottle(
  MAX_ENTRIES,
  10,
  60 * 60 * 1000,
));
