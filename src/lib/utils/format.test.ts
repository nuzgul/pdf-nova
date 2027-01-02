import { describe, expect, it } from 'vitest';
import { formatBytes, pluralize, timeAgo } from './format';

describe('format helpers', () => {
  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(250 * 1024 * 1024)).toBe('250 MB');
    expect(formatBytes(1024 * 1024)).toBe('1.0 MB');
    // Other languages: Intl units and separators.
    expect(formatBytes(1536 * 1024, 'fr').replace(/\s/g, ' ')).toBe('1,5 Mo');
    expect(formatBytes(1536, 'de')).toBe('1,5 kB');
    expect(formatBytes(1536 * 1024, 'ar')).toMatch(/^1\.5 /);
  });

  it('pluralizes', () => {
    expect(pluralize(1, 'page')).toBe('1 page');
    expect(pluralize(3, 'page')).toBe('3 pages');
  });

  it('describes relative times', () => {
    const now = 1_700_000_000_000;
    expect(timeAgo(now - 10_000, 'en', now)).toBe('just now');
    expect(timeAgo(now - 5 * 60_000, 'en', now)).toBe('5 minutes ago');
    expect(timeAgo(now - 3 * 3_600_000, 'en', now)).toBe('3 hours ago');
    expect(timeAgo(now - 26 * 3_600_000, 'en', now)).toBe('yesterday');
    expect(timeAgo(now - 5 * 60_000, 'fr', now)).toBe('il y a 5 minutes');
  });
});
