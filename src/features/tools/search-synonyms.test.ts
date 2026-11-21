import { describe, expect, it } from 'vitest';
import { TOOLS } from './registry';
import { SEARCH_SYNONYMS } from './search-synonyms';

const slugs = new Set(TOOLS.map((t) => t.slug));

describe('search synonyms', () => {
  it('only names real tools', () => {
    for (const key of Object.keys(SEARCH_SYNONYMS)) expect(slugs.has(key), key).toBe(true);
  });

  it('covers every tool with six lower-case sections', () => {
    for (const slug of slugs) {
      const entry = SEARCH_SYNONYMS[slug];
      expect(entry, slug).toBeTruthy();
      const parts = entry.split(' | ');
      expect(parts, slug).toHaveLength(6);
      for (const p of parts) expect(p.trim(), slug).not.toBe('');
      expect(entry, slug).toBe(entry.toLowerCase());
    }
  });
});
