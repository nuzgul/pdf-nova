import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
const { claimQuota, quotaState, quotaSubject } = await import('./free-quota');

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 12, 10);
const guest = { userId: null, address: '203.0.113.7', userAgent: 'Mozilla/5.0 Chrome/140' };

describe('free daily allowance', () => {
  it('allows the limit, refuses the next one, and starts again the next day', () => {
    const db = new DatabaseSync(':memory:');
    const key = quotaSubject(db, guest, NOW);
    expect(key).not.toContain('203.0.113.7');
    for (let i = 1; i <= 3; i++)
      expect(claimQuota(db, key, 'edit-pdf', 3, NOW)).toEqual({ allowed: true, used: i, limit: 3 });
    expect(claimQuota(db, key, 'edit-pdf', 3, NOW)).toEqual({ allowed: false, used: 3, limit: 3 });
    expect(quotaState(db, key, 'edit-pdf', 3, NOW).used).toBe(3);

    const tomorrow = NOW + DAY;
    const next = quotaSubject(db, guest, tomorrow);
    expect(next).not.toBe(key); // the daily code changes with the day's salt
    expect(claimQuota(db, next, 'edit-pdf', 3, tomorrow).allowed).toBe(true);
    // Two days later yesterday's rows are gone.
    claimQuota(db, quotaSubject(db, guest, NOW + 2 * DAY), 'edit-pdf', 3, NOW + 2 * DAY);
    expect(quotaState(db, key, 'edit-pdf', 3, NOW).used).toBe(0);
  });

  it('counts guests by address and browser, accounts by account, and never counts an unlimited plan', () => {
    const db = new DatabaseSync(':memory:');
    const a = quotaSubject(db, guest, NOW);
    const b = quotaSubject(db, { ...guest, userAgent: 'Mozilla/5.0 Firefox/150' }, NOW);
    const u = quotaSubject(db, { ...guest, userId: 'user-1' }, NOW);
    expect(new Set([a, b, u]).size).toBe(3);
    expect(quotaSubject(db, { ...guest, address: '198.51.100.1', userId: 'user-1' }, NOW)).toBe(u);
    expect(claimQuota(db, u, 'edit-pdf', null, NOW)).toEqual({ allowed: true, used: 0, limit: null });
    expect(quotaState(db, u, 'edit-pdf', null, NOW).used).toBe(0);
  });
});
