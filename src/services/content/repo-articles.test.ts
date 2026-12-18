import { describe, expect, it, vi } from 'vitest';
import { loadArticles } from '../../../scripts/articles.mjs';

vi.mock('server-only', () => ({}));
const { repoArticles } = await import('./repo-articles');

/** The build's copy of the guides must equal what articles.mjs publishes, or prerendered links drift from live. */
describe('repoArticles', () => {
  it('matches articles.mjs for every language', () => {
    const published = loadArticles();
    for (const locale of ['en', 'fr', 'es', 'de', 'it', 'ar'] as const) {
      const built = repoArticles(locale);
      const expected = published.filter((a) => a.locale === locale);
      expect(built.size, locale).toBe(expected.length);
      for (const a of expected) expect(built.get(a.slug)?.data, `${locale}/${a.slug}`).toEqual(a.data);
    }
  });
});
