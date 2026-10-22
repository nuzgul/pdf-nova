import 'server-only';

/**
 * Counts events per key inside a fixed window, in memory, with a hard cap on the number of keys.
 *
 * When the cap is reached only EXPIRED keys are dropped. If every key is still live, new keys are
 * refused (`retryAfter` > 0) instead of evicting a live one: otherwise someone could flood the table
 * with throw-away keys to reset the counter of the key they are really attacking. With `evictOldest` the
 * oldest live key is dropped instead, for a counter where a refused new key is worse than a reset old one
 * (the auth mail cap: refusing would silence every new recipient).
 *
 * ponytail: in this process's memory (reset on restart); move to the database before running several instances.
 */
export class WindowCounter {
  private readonly entries = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly windowMs: number,
    private readonly maxKeys: number,
    private readonly evictOldest = false,
  ) {}

  /** Live count of a key (0 when unknown or expired). */
  count(key: string, now = Date.now()): number {
    const entry = this.entries.get(key);
    return entry && entry.resetAt > now ? entry.count : 0;
  }

  /**
   * Seconds until `key` may be used again: when it has reached `max`, or when it is new and the table is
   * full of live keys. 0 when it may.
   */
  retryAfter(key: string, max: number, now = Date.now()): number {
    const entry = this.entries.get(key);
    if (entry && entry.resetAt > now) return entry.count >= max ? seconds(entry.resetAt - now) : 0;
    if (this.entries.size < this.maxKeys) return 0;
    // Full: drop what has expired; if nothing has, wait for the first window to end. Insertion order is
    // window-end order (see `hit`), so expired keys are at the front and the first live key ends soonest.
    let soonest = Infinity;
    for (const [oldKey, old] of this.entries) {
      if (old.resetAt > now) {
        soonest = old.resetAt;
        break;
      }
      this.entries.delete(oldKey);
    }
    if (this.entries.size < this.maxKeys) return 0;
    if (this.evictOldest) {
      // Insertion order is window-end order (see `hit`), so the first key is the oldest.
      this.entries.delete(this.entries.keys().next().value!);
      return 0;
    }
    return seconds(soonest - now);
  }

  /** Counts one event. Returns false (and counts nothing) when the key is new and there is no room. */
  hit(key: string, now = Date.now()): boolean {
    const entry = this.entries.get(key);
    if (entry && entry.resetAt > now) {
      entry.count++;
      return true;
    }
    if (this.retryAfter(key, Infinity, now) > 0) return false;
    // Re-inserted, so the table stays ordered by when each window ends.
    this.entries.delete(key);
    this.entries.set(key, { count: 1, resetAt: now + this.windowMs });
    return true;
  }

  delete(key: string): void {
    this.entries.delete(key);
  }
}

const seconds = (ms: number) => Math.max(1, Math.ceil(ms / 1000));
