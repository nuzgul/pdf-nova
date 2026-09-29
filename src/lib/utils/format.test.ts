import { describe, expect, it } from 'vitest';
import { formatBytes, pluralize, timeAgo } from './format';

describe('format helpers', () => {
  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(250 * 1024 * 1024)).toBe('250 MB');
  });

  it('pluralizes', () => {
    expect(pluralize(1, 'page')).toBe('1 page');
    expect(pluralize(3, 'page')).toBe('3 pages');
  });

  it('describes relative times', () => {
    const now = 1_700_000_000_000;
    expect(timeAgo(now - 10_000, now)).toBe('just now');
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5 minutes ago');
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe('3 hours ago');
    expect(timeAgo(now - 26 * 3_600_000, now)).toBe('yesterday');
  });
});
