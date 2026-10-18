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
 * The table holds at most MAX_ENTRIES addresses. When it is full of live counters it fails CLOSED:
 * addresses nobody has tried yet are refused until the oldest window ends, rather than evicting a
 * counter someone is hammering (see WindowCounter). Flooding it takes thousands of failed sign-ins, and
 * the cost is a few minutes without sign-in for addresses that are not already being counted.
 */
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 20_000;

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
    return createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  }

  /** Seconds to wait before this email may try again, or 0 when it may. */
  retryAfter(email: string, now = Date.now()): number {
    return this.counter.retryAfter(this.key(email), this.maxFailures, now);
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
 * Failed sign-ins per client address (same window). Never refuses anything by itself: from a few failures on, a
 * sign-in from that address (or for that email) must pass the bot check (`signInNeedsCaptcha` in handler.ts).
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
