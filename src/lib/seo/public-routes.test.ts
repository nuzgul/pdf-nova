import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://pdf.example.org');
  for (const name of [
    'NEXT_PUBLIC_ALLOW_INDEXING',
    'ANONYMOUS_PLAN',
    'GOTENBERG_URL',
    'LIBREOFFICE_PATH',
    'CLOUDCONVERT_API_KEY',
    'ANTHROPIC_API_KEY',
    'SIGNING_SERVICE_URL',
  ])
    vi.stubEnv(name, undefined);
});
afterEach(() => vi.unstubAllEnvs());

async function seo() {
  const [{ publicRoutes }, { default: sitemap }, { default: robots }, { buildMetadata }] = await Promise.all([
    import('./public-routes'),
    import('@/app/sitemap'),
    import('@/app/robots'),
    import('./metadata'),
  ]);
  return { publicRoutes, sitemap, robots, buildMetadata };
}

describe('deployment sitemap and metadata', () => {
  it('lists marketing pages and only usable tools, once each, on the configured origin', async () => {
    const { publicRoutes, sitemap, robots, buildMetadata } = await seo();
    const { TOOLS } = await import('@/features/tools/registry');
    const paths = publicRoutes().map((r) => r.path);
    expect(paths).toEqual([
      '/',
      '/tools',
      '/pricing',
      '/about',
      '/contact',
      '/privacy',
      '/terms',
      ...TOOLS.filter((t) => t.status === 'live').map((t) => `/${t.slug}`),
    ]);
    expect(new Set(paths).size).toBe(paths.length);
    // Every page in English (unprefixed) and in each published language, with hreflang alternates.
    const entries = await sitemap();
    const urls = entries.map((r) => r.url);
    expect(urls.filter((u) => !/^https:\/\/pdf\.example\.org\/(?:fr|es|de|it|ar)(?:\/|$)/.test(u))).toEqual(
      paths.map((path) => `https://pdf.example.org${path}`),
    );
    // Legal pages are translated too.
    expect(urls).toContain('https://pdf.example.org/fr/terms');
    expect(urls).toContain('https://pdf.example.org/fr');
    expect(urls).toContain('https://pdf.example.org/fr/merge-pdf');
    expect(new Set(urls).size).toBe(urls.length);
    // (toMatchObject: more languages join as they are published.)
    expect(entries.find((e) => e.url === 'https://pdf.example.org/fr/merge-pdf')?.alternates).toMatchObject({
      languages: {
        en: 'https://pdf.example.org/merge-pdf',
        fr: 'https://pdf.example.org/fr/merge-pdf',
        'x-default': 'https://pdf.example.org/merge-pdf',
      },
    });
    expect(robots().sitemap).toBe('https://pdf.example.org/sitemap.xml');
    expect(
      buildMetadata({ title: 'Merge PDF', description: 'Merge files.', path: '/merge-pdf' }),
    ).toMatchObject({
      alternates: { canonical: 'https://pdf.example.org/merge-pdf' },
      robots: { index: true, follow: true },
    });
    expect(
      buildMetadata({ title: 'Files', description: 'Tab files.', path: '/files', noindex: true }).robots,
    ).toMatchObject({ index: false, follow: true });
    // Social image: the 1200×630 card unless the page brings its own image and says how large it is.
    const og = (input: object) =>
      buildMetadata({ title: 'Guide', description: 'How to.', path: '/blog/guide', ...input }).openGraph;
    expect(og({})).toMatchObject({ type: 'website', images: [{ width: 1200, height: 630 }] });
    expect(
      og({ type: 'article', image: '/blog/guide/workspace.webp', imageSize: { width: 1280, height: 800 } }),
    ).toMatchObject({
      type: 'article',
      images: [{ url: '/blog/guide/workspace.webp', width: 1280, height: 800 }],
    });
    expect(og({ image: '/uploaded.png', imageSize: null })?.images).toEqual([
      { url: '/uploaded.png', alt: 'Guide' },
    ]);
  }, 30_000); // loads every published locale's tool dictionaries

  it.each([
    { origin: undefined, override: undefined },
    { origin: 'http://localhost:3000', override: 'true' },
    { origin: 'https://preview.example.org', override: 'false' },
  ])('does not advertise or index local/preview pages: $origin', async ({ origin, override }) => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', origin);
    vi.stubEnv('NEXT_PUBLIC_ALLOW_INDEXING', override);
    const { publicRoutes, sitemap, robots, buildMetadata } = await seo();
    expect(publicRoutes()).toEqual([]);
    expect(await sitemap()).toEqual([]);
    expect(robots()).not.toHaveProperty('sitemap');
    // Keep pages crawlable so crawlers can read noindex rather than hiding it in robots.txt.
    // Every crawler may read the site (the second group only opts AI-training bots out, robots.ts).
    expect((robots().rules as unknown[])[0]).toEqual({ userAgent: '*', allow: '/', disallow: ['/api/'] });
    expect(buildMetadata({ title: 'Home', description: 'PDF tools.', path: '/' }).robots).toEqual({
      index: false,
      follow: true,
      googleBot: { index: false, follow: true },
    });
  });

  it('adds supported cloud tools only when both provider and visitor plan allow them', async () => {
    vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
    const { publicRoutes } = await seo();
    // CloudConvert bills per conversion, so a Free visitor plan does not get Word → PDF from it.
    expect(publicRoutes().map((r) => r.path)).not.toContain('/word-to-pdf');
    // PDF → Excel and PowerPoint run in the browser, so they are listed whatever the provider or plan.
    expect(publicRoutes().map((r) => r.path)).toContain('/pdf-to-excel');
    expect(publicRoutes().map((r) => r.path)).toContain('/pdf-to-powerpoint');
    expect(publicRoutes().map((r) => r.path)).not.toContain('/ask-pdf');
    vi.stubEnv('ANONYMOUS_PLAN', 'pro');
    expect(publicRoutes().map((r) => r.path)).toContain('/word-to-pdf');
    expect(publicRoutes().map((r) => r.path)).toContain('/ask-pdf');
    expect(publicRoutes().map((r) => r.path)).not.toContain('/pdf-to-pdfa');
    expect(publicRoutes().map((r) => r.path)).toContain('/translate-pdf');
  });
});
