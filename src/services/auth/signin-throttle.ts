import 'server-only';
import { createHash } from 'node:crypto';

/**
 * Failed-sign-in throttling per email address, on top of the per-IP limits: after MAX_FAILURES wrong
 * attempts within WINDOW_MS the address is refused (whatever password is sent) until the window ends.
 * That stops a botnet that spreads one guess per IP across a single account (credential stuffing).
 * The tradeoff is that someone can briefly lock out a known address; it clears by itself, and
 * password reset (when mail is configured) still works. Keys are hashes, never logged.
 *
 * ponytail: counters are in this process's memory and reset on restart — fine for the single app
 * container; move to the database before running several instances.
 */
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ENTRIES = 20_000;

export class SignInThrottle {
  private readonly entries = new Map<string, { failures: number; resetAt: number }>();

  private key(email: string): string {
    return createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  }

  /** Seconds to wait before this email may try again, or 0 when it may. */
  retryAfter(email: string, now = Date.now()): number {
    const entry = this.entries.get(this.key(email));
    if (!entry || entry.resetAt <= now || entry.failures < MAX_FAILURES) return 0;
    return Math.ceil((entry.resetAt - now) / 1000);
  }

  recordFailure(email: string, now = Date.now()): void {
    const key = this.key(email);
    const entry = this.entries.get(key);
    if (entry && entry.resetAt > now) {
      entry.failures++;
      return;
    }
    // Oldest entries first: they expire first because every window has the same length.
    for (const [oldKey, old] of this.entries) {
      if (old.resetAt > now && this.entries.size < MAX_ENTRIES) break;
      this.entries.delete(oldKey);
    }
    this.entries.delete(key);
    this.entries.set(key, { failures: 1, resetAt: now + WINDOW_MS });
  }

  recordSuccess(email: string): void {
    this.entries.delete(this.key(email));
  }
}

export const signInThrottle = new SignInThrottle();
