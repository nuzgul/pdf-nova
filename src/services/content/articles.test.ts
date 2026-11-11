import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { BLOG_ARTICLES, imageSize, smallImage } from '@/features/content/blog-topics';
import { TOOLS } from '@/features/tools/registry';
import { loadArticles } from '../../../scripts/articles.mjs';
import { validateContent } from './model';

/** The blog guides in content/articles: valid Content & SEO data, only rendered Markdown, no broken links. */
const articles = loadArticles();
const PAGES = new Set([
  '/',
  '/tools',
  '/pricing',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/delete-account',
  '/blog',
  '/support',
]);
const TOOL_PATHS = new Set(TOOLS.map((t) => `/${t.slug}`));

describe('blog guides', () => {
  it('exist', () => expect(articles.length).toBeGreaterThan(0));

  it('have a topic and a real tool, and every guide exists in every language', () => {
    const slugs = new Set(articles.map((a) => a.slug));
    for (const slug of slugs) expect(BLOG_ARTICLES[slug], slug).toBeDefined();
    for (const [slug, { tool }] of Object.entries(BLOG_ARTICLES)) {
      if (tool) expect(TOOL_PATHS.has(`/${tool}`), tool).toBe(true);
      for (const locale of ['en', 'fr', 'es', 'de', 'it', 'ar'])
        expect(
          articles.some((a) => a.locale === locale && a.slug === slug),
          `${locale}/${slug}`,
        ).toBe(true);
    }
  });

  for (const { locale, slug, data } of articles) {
    it(`${locale}/${slug}`, async () => {
      expect(slug).toMatch(/^[a-z0-9-]{1,80}$/);
      const { data: valid, warnings } = validateContent('article', data);
      expect(valid).toEqual(data);
      expect(warnings).toEqual([]);

      for (const line of data.body.split('\n')) {
        // Only the subset of features/content/Markdown.tsx renders; anything else would show as raw text.
        expect(line, line).not.toMatch(/^\s*(#(?!##?\s)|\||```|>|<|---|\s{2,}[-*\d])/);
        if (line.includes('!['))
          expect(line, line).toMatch(/^!\[[^\]]+\]\(\/blog\/[a-z0-9-]+\/[a-z0-9-]+\.webp "[^"]+"\)$/);
      }
      const images = [...data.body.matchAll(/!\[[^\]]*\]\(([^ )]+)/g)].map((m) => m[1]);
      if (data.image) images.push(data.image);
      for (const src of images) expect(existsSync(`public${src}`), src).toBe(true);
      // The blog cards use the 640 px copy made by scripts/blog-screenshots.mjs.
      const card = smallImage(data.image);
      if (card) expect(existsSync(`public${card}`), card).toBe(true);
      // The guide page declares this size for its social image (og:image:width/height).
      if (data.image)
        expect(await sharp(`public${data.image}`).metadata(), data.image).toMatchObject(
          imageSize(data.image)!,
        );

      for (const [, href] of data.body.matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)\)/g)) {
        if (/^https:\/\//.test(href)) continue;
        const path = href.replace(/#.*$/, '');
        const post = /^\/blog\/([a-z0-9-]+)$/.exec(path);
        if (post)
          expect(
            articles.some((a) => a.locale === locale && a.slug === post[1]),
            href,
          ).toBe(true);
        else expect(PAGES.has(path) || TOOL_PATHS.has(path), href).toBe(true);
      }
    });
  }
});
