import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Markdown, safeHref } from '@/features/content/Markdown';
import { getTool } from '@/features/tools/registry';
import en from '@/i18n/messages/en';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { applyStrings, applyToolText, ContentError, homeKeys, validateContent, type SeoData } from './model';
import { sitemapEntries } from './sitemap';
import { deleteEntry, getEntry, publishEntry, saveDraft, unpublishEntry, visibleContent } from './store';

async function database() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'content-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  await createMigratedAuth(status.settings, db);
  return db;
}

const html = (source: string) => renderToStaticMarkup(createElement(Markdown, { source }));

describe('content validation', () => {
  it('checks lengths, images and booleans of SEO entries and warns past the snippet length', () => {
    const ok = validateContent('seo', {
      title: '  T\u0007itle  ',
      description: 'd'.repeat(200),
      image: '/og/x.png',
      noindex: true,
      sitemap: false,
    });
    expect(ok.data).toEqual({
      title: 'T itle',
      description: 'd'.repeat(200),
      image: '/og/x.png',
      noindex: true,
      sitemap: false,
    });
    expect(ok.warnings).toHaveLength(1);
    expect(validateContent('seo', { title: '', sitemap: true }).data).toEqual({});
    expect(() => validateContent('seo', { title: 'x'.repeat(121) })).toThrow(ContentError);
    expect(() => validateContent('seo', { description: 'x'.repeat(321) })).toThrow(/at most 320/);
    for (const image of [
      'http://x.test/a.png',
      'javascript:alert(1)',
      '//evil.test/a.png',
      'data:image/png;base64,AA',
    ])
      expect(() => validateContent('seo', { image }), image).toThrow(/Image URL/);
    expect(validateContent('seo', { image: 'https://cdn.example.com/a.png' }).data.image).toBe(
      'https://cdn.example.com/a.png',
    );
    expect(() => validateContent('seo', { noindex: 'yes' })).toThrow(/true or false/);
  });

  it('validates tool texts, FAQ pairs, homepage keys and articles', () => {
    expect(
      validateContent('tool', { h1: 'H', howTo: [' a ', '', 'b'], faqs: [{ q: 'Q?', a: 'A.' }] }).data,
    ).toEqual({ h1: 'H', howTo: ['a', 'b'], faqs: [{ q: 'Q?', a: 'A.' }] });
    expect(() => validateContent('tool', { faqs: [{ q: 'Q?', a: '' }] })).toThrow(/both/);
    expect(() => validateContent('tool', { howTo: Array(13).fill('s') })).toThrow(/12 steps/);
    const keys = new Set(Object.keys(homeKeys(en.home)));
    expect(keys.has('hero.titleLine1')).toBe(true);
    expect(keys.has('meta.title')).toBe(false); // SEO tab only
    expect(validateContent('home', { 'hero.titleLine1': 'New', 'hero.intro': ' ' }, keys).data).toEqual({
      'hero.titleLine1': 'New',
    });
    expect(() => validateContent('home', { __proto__x: 'x' }, keys)).toThrow(/Unknown homepage text/);
    expect(() => validateContent('home', { 'meta.title': 'x' }, keys)).toThrow(/Unknown/);
    const article = validateContent('article', { title: 'T', description: 'D', body: 'a\r\n\r\nb' });
    expect(article.data).toEqual({ title: 'T', description: 'D', body: 'a\n\nb' });
    expect(() => validateContent('article', { title: 'T', description: 'D', body: '' })).toThrow(/Body/);
    expect(() =>
      validateContent('article', { title: 'T', description: 'D', body: 'x'.repeat(50_001) }),
    ).toThrow(/50000/);
  });
});

describe('override merging', () => {
  it('lays tool text over the registry entry and keeps everything else', () => {
    const tool = getTool('merge-pdf')!;
    const merged = applyToolText(tool, { h1: 'Merge now', faqs: [{ q: 'Q?', a: 'A.' }] });
    expect(merged.seo).toEqual({ ...tool.seo, h1: 'Merge now' });
    expect(merged.faqs).toEqual([{ q: 'Q?', a: 'A.' }]);
    expect(merged.howTo).toBe(tool.howTo);
    expect(applyToolText(tool, undefined)).toBe(tool);
  });

  it('replaces only existing string leaves of the homepage messages', () => {
    const out = applyStrings(en.home, {
      'hero.titleLine1': 'Hello',
      'security.dark.items.0.title': 'First',
      'hero.nope': 'x',
      'hero.__proto__.polluted': 'x',
      catalog: 'not a leaf',
    });
    expect(out.hero.titleLine1).toBe('Hello');
    expect(out.security.dark.items[0].title).toBe('First');
    expect(out.security.dark.items[1].title).toBe(en.home.security.dark.items[1].title);
    expect('nope' in out.hero).toBe(false);
    expect(out.catalog).toEqual(en.home.catalog);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(en.home.hero.titleLine1).not.toBe('Hello'); // the defaults are never mutated
  });
});

describe('safe Markdown', () => {
  it('renders the subset', () => {
    expect(html('## Title\n\nSome **bold** and *it* text\ncontinued.\n\n- one\n- two\n\n1. first')).toBe(
      '<h2>Title</h2><p>Some <strong>bold</strong> and <em>it</em> text continued.</p><ul><li>one</li><li>two</li></ul><ol><li>first</li></ol>',
    );
    expect(html('[Docs](https://example.com/a)')).toBe(
      '<p><a href="https://example.com/a" rel="noopener noreferrer" target="_blank">Docs</a></p>',
    );
    expect(html('[Merge](/merge-pdf)')).toContain('href="/merge-pdf"');
  });

  it('renders site-path images on their own line, nothing else', () => {
    const out = html('![Merge page](/blog/a/start.webp "The tool")');
    expect(out).toMatch(/^<figure><img src="\/blog\/a\/start.webp" alt="Merge page"[^>]*>/);
    expect(out).toContain('<figcaption class="mt-2 text-center text-body-sm">The tool</figcaption>');
    for (const bad of [
      '![x](https://evil.test/a.png)',
      '![x](//evil.test/a.png)',
      '![x](javascript:alert(1))',
      'text ![x](/a.png)',
    ])
      expect(html(bad), bad).not.toContain('<img');
  });

  it('never renders HTML, scripts or unsafe link targets', () => {
    const out = html(
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[x](javascript:void0) [y](data:text/html,hi) [z](//evil.test) [w](http://plain.test)',
    );
    expect(out).not.toMatch(/<script|<img|href=/);
    expect(out).toContain('&lt;script&gt;');
    expect(out).toContain('<p>x y z w</p>');
    for (const href of [
      'javascript:alert(1)',
      'JAVASCRIPT:alert(1)',
      'vbscript:x',
      '//evil.test',
      'http://x.test',
    ])
      expect(safeHref(href), href).toBeNull();
  });
});

describe('content store', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps the public updated date through draft saves and moves it only on a changing publish', async () => {
    const db = await database();
    const now = vi.spyOn(Date, 'now');
    now.mockReturnValue(1_000);
    saveDraft(db, 'seo', '/a', 'en', { title: 'One' }, 'admin');
    now.mockReturnValue(2_000);
    publishEntry(db, 'seo', '/a', 'en', 'admin');
    expect(visibleContent(db, 'seo', 'en', false).get('/a')?.updatedAt).toBe(2_000);
    now.mockReturnValue(3_000);
    saveDraft(db, 'seo', '/a', 'en', { title: 'Two' }, 'admin');
    expect(visibleContent(db, 'seo', 'en', false).get('/a')?.updatedAt).toBe(2_000);
    expect(visibleContent(db, 'seo', 'en', true).get('/a')?.updatedAt).toBe(3_000);
    now.mockReturnValue(4_000);
    publishEntry(db, 'seo', '/a', 'en', 'admin');
    expect(visibleContent(db, 'seo', 'en', false).get('/a')?.updatedAt).toBe(4_000);
    now.mockReturnValue(5_000);
    publishEntry(db, 'seo', '/a', 'en', 'admin'); // nothing changed
    expect(visibleContent(db, 'seo', 'en', false).get('/a')?.updatedAt).toBe(4_000);
  });

  it('shows drafts only in a preview; publish, unpublish and delete', async () => {
    const db = await database();
    saveDraft(db, 'seo', '/merge-pdf', 'en', { title: 'Draft title' }, 'admin');
    expect(visibleContent(db, 'seo', 'en', false).size).toBe(0);
    expect(visibleContent(db, 'seo', 'en', true).get('/merge-pdf')?.data).toEqual({ title: 'Draft title' });
    expect(visibleContent(db, 'seo', 'fr', true).size).toBe(0);

    expect(publishEntry(db, 'seo', '/merge-pdf', 'en', 'admin')).toBe(true);
    const published = getEntry(db, 'seo', '/merge-pdf', 'en')!;
    expect(published.status).toBe('published');
    expect(visibleContent(db, 'seo', 'en', false).get('/merge-pdf')?.data).toEqual({ title: 'Draft title' });

    expect(saveDraft(db, 'seo', '/merge-pdf', 'en', { title: 'Newer' }, 'admin')).toBe('changed');
    expect(visibleContent(db, 'seo', 'en', false).get('/merge-pdf')?.data.title).toBe('Draft title');
    expect(visibleContent(db, 'seo', 'en', true).get('/merge-pdf')?.data.title).toBe('Newer');
    expect(saveDraft(db, 'seo', '/merge-pdf', 'en', { title: 'Draft title' }, 'admin')).toBe('published');

    publishEntry(db, 'seo', '/merge-pdf', 'en', 'admin');
    expect(getEntry(db, 'seo', '/merge-pdf', 'en')!.publishedAt).toBe(published.publishedAt);
    expect(unpublishEntry(db, 'seo', '/merge-pdf', 'en')).toBe(true);
    expect(visibleContent(db, 'seo', 'en', false).size).toBe(0);
    expect(getEntry(db, 'seo', '/merge-pdf', 'en')!.status).toBe('draft');
    expect(unpublishEntry(db, 'seo', '/merge-pdf', 'en')).toBe(false);
    expect(deleteEntry(db, 'seo', '/merge-pdf', 'en')).toBe(true);
    expect(getEntry(db, 'seo', '/merge-pdf', 'en')).toBeNull();
    expect(publishEntry(db, 'seo', '/merge-pdf', 'en', 'admin')).toBe(false);

    db.prepare(
      "INSERT INTO content_entry (kind, key, locale, draft, published, status, updated_at) VALUES ('tool', 'x', 'en', '{', '{', 'published', 0)",
    ).run();
    expect(visibleContent(db, 'tool', 'en', false).size).toBe(0); // corrupted JSON = no override
  });
});

describe('sitemap with SEO entries', () => {
  it('drops noindex languages (and their hreflang) and sitemap-excluded URLs', () => {
    const seo = new Map<string, Map<string, SeoData>>([
      ['fr', new Map([['/merge-pdf', { noindex: true }]])],
      ['de', new Map([['/merge-pdf', { sitemap: false }]])],
      ['en', new Map([['/tools', { noindex: true }]])],
    ]);
    const entries = sitemapEntries(
      [
        { path: '/merge-pdf', locales: ['en', 'fr', 'de'], priority: 0.8, changeFrequency: 'monthly' },
        { path: '/tools', locales: ['en'], priority: 0.9, changeFrequency: 'weekly' },
        { path: '/blog/hello', locales: ['it'], priority: 0.5, changeFrequency: 'monthly' },
      ],
      (l) => seo.get(l) ?? new Map(),
    );
    const urls = entries.map((e) => e.url);
    expect(urls).toHaveLength(2);
    expect(urls[0]).toMatch(/\/merge-pdf$/);
    expect(urls[1]).toMatch(/\/it\/blog\/hello$/);
    const languages = entries[0].alternates!.languages as Record<string, string>;
    expect(Object.keys(languages).sort()).toEqual(['de', 'en', 'x-default']);
  });
});
