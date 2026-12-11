import { loadEnvConfig } from '@next/env';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

// Use the same environment as `next build`, including .env.production.local.
// Build and run these tests with the same NEXT_PUBLIC_SITE_URL/provider settings.
loadEnvConfig(process.cwd(), false);

const BOT = 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)';
const PUBLIC_PAGES = ['/', '/tools', '/pricing', '/about', '/contact', '/privacy', '/terms'];
const PRIVATE_PAGES = [
  '/dashboard',
  '/files',
  '/settings',
  '/account',
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  // Public, but account housekeeping rather than a search landing page.
  '/delete-account',
];
const LIVE_TOOLS = ['/merge-pdf', '/split-pdf', '/compress-pdf', '/pdf-to-word'];

let canonicalOrigin: string;
let allowIndexing: boolean;

test.use({ javaScriptEnabled: false, userAgent: BOT });

test.beforeAll(async () => {
  // Delayed import ensures Next's environment files have already been loaded.
  const { siteConfig } = await import('../../src/config/site');
  canonicalOrigin = siteConfig.url;
  allowIndexing = siteConfig.allowIndexing;
});

async function readPage(request: APIRequestContext, page: Page, path: string) {
  const response = await request.get(path, { headers: { 'user-agent': BOT } });
  expect(response.status(), path).toBe(200);
  expect(response.headers()['content-type'], path).toContain('text/html');

  // Parse the actual response, without hydration or script execution hiding an SSR regression.
  return page.evaluate(
    (html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const meta = (selector: string) => doc.querySelector(selector)?.getAttribute('content') ?? '';
      const schemas = Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).flatMap(
        (script) => {
          const value = JSON.parse(script.textContent ?? '') as
            Record<string, unknown> | Record<string, unknown>[];
          return Array.isArray(value) ? value : [value];
        },
      );
      const schemaTypes: string[] = [];
      function visit(value: unknown) {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) {
          value.forEach(visit);
        } else {
          const object = value as Record<string, unknown>;
          if (typeof object['@type'] === 'string') schemaTypes.push(object['@type']);
          Object.values(object).forEach(visit);
        }
      }
      visit(schemas);

      return {
        title: doc.title,
        description: meta('meta[name="description"]'),
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
        robots: meta('meta[name="robots"]'),
        googlebot: meta('meta[name="googlebot"]'),
        ogUrl: meta('meta[property="og:url"]'),
        ogImage: meta('meta[property="og:image"]'),
        twitterCard: meta('meta[name="twitter:card"]'),
        h1: Array.from(doc.querySelectorAll('h1')).map((heading) => heading.textContent?.trim()),
        schemaTypes,
      };
    },
    await response.text(),
  );
}

async function sitemapUrls(request: APIRequestContext, page: Page) {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('xml');
  return page.evaluate(
    (xml) => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('Invalid sitemap XML');
      return Array.from(doc.querySelectorAll('url > loc')).map((loc) => loc.textContent ?? '');
    },
    await response.text(),
  );
}

test('public pages have unique server-rendered metadata and deployment-aware indexing', async ({
  request,
  page,
}) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of [...PUBLIC_PAGES, ...LIVE_TOOLS]) {
    const result = await readPage(request, page, path);
    const canonical = new URL(path, canonicalOrigin).href;
    expect(result.title, path).toContain('PDF NOVA');
    expect(result.description.length, path).toBeGreaterThan(30);
    expect(titles.has(result.title), `Duplicate title: ${path}`).toBe(false);
    expect(descriptions.has(result.description), `Duplicate description: ${path}`).toBe(false);
    titles.add(result.title);
    descriptions.add(result.description);
    // Next normalizes a bare origin without the slash; both serialize to the same URL.
    expect(new URL(result.canonical).href, path).toBe(canonical);
    expect(new URL(result.ogUrl).href, path).toBe(canonical);
    expect(result.twitterCard, path).toBe('summary_large_image');
    expect(result.h1, path).toHaveLength(1);
    expect(result.h1[0], path).toBeTruthy();
    for (const directives of [result.robots, result.googlebot]) {
      expect(directives, path).toMatch(allowIndexing ? /(?:^|,\s*)index(?:,|$)/ : /\bnoindex\b/);
      expect(directives, path).toMatch(/(?:^|,\s*)follow(?:,|$)/);
    }
  }
});

test('sitemap and robots advertise only crawlable, canonical, usable pages', async ({ request, page }) => {
  test.setTimeout(120_000);
  const urls = await sitemapUrls(request, page);
  const robotsResponse = await request.get('/robots.txt');
  expect(robotsResponse.status()).toBe(200);
  const robots = await robotsResponse.text();
  expect(robots).toMatch(/Disallow: \/api\//);
  // AI-training crawlers are opted out; Googlebot is not named, so search keeps the * rule.
  expect(robots).toMatch(/User-Agent: GPTBot\nUser-Agent: ClaudeBot[\s\S]*?Disallow: \/\n/);
  expect(robots).not.toMatch(/User-Agent: Googlebot\n/);
  // Private pages stay crawlable so search engines can read their noindex directive.
  expect(robots).not.toMatch(/Disallow: \/(?:dashboard|files|settings|account|sign-in|sign-up)/);

  if (!allowIndexing) {
    expect(urls).toEqual([]);
    expect(robots).not.toMatch(/^Sitemap:/m);
    return;
  }

  expect(robots).toContain(`Sitemap: ${new URL('/sitemap.xml', canonicalOrigin).href}`);
  expect(new Set(urls).size).toBe(urls.length);
  for (const path of [...PUBLIC_PAGES, ...LIVE_TOOLS]) {
    expect(urls).toContain(new URL(path, canonicalOrigin).href);
  }
  for (const path of PRIVATE_PAGES) {
    expect(urls).not.toContain(new URL(path, canonicalOrigin).href);
  }
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const url of urls) {
    const target = new URL(url);
    expect(target.origin).toBe(canonicalOrigin);
    expect(target.search).toBe('');
    expect(target.hash).toBe('');
    const result = await readPage(request, page, target.pathname);
    expect(new URL(result.canonical).href, url).toBe(url);
    expect(result.robots, url).toMatch(/(?:^|,\s*)index(?:,|$)/);
    expect(result.robots, url).not.toContain('noindex');
    expect(titles.has(result.title), `Duplicate title: ${url}`).toBe(false);
    expect(descriptions.has(result.description), `Duplicate description: ${url}`).toBe(false);
    titles.add(result.title);
    descriptions.add(result.description);
    // Localized copies (/fr/tools …) are the same kind of page as their English URL.
    const unprefixed = target.pathname.replace(/^\/(?:fr|es|de|it|ar)(?=\/|$)/, '') || '/';
    // Blog pages (Content & SEO articles) carry Article/breadcrumb data, not WebApplication.
    if (!PUBLIC_PAGES.includes(unprefixed) && !/^\/blog(?:\/|$)/.test(unprefixed)) {
      expect(result.schemaTypes, url).toContain('WebApplication');
    }
  }
});

test('private pages remain noindex and unknown tool URLs return a real 404', async ({ request, page }) => {
  for (const path of PRIVATE_PAGES) {
    const result = await readPage(request, page, path);
    expect(result.robots, path).toContain('noindex');
    expect(result.googlebot, path).toContain('noindex');
  }
  const response = await request.get('/this-pdf-tool-does-not-exist', { headers: { 'user-agent': BOT } });
  expect(response.status()).toBe(404);
});

for (const path of ['/translate-pdf', '/pdf-to-pdfa']) {
  test(`unavailable ${path} retains breadcrumbs without advertising a working application`, async ({
    request,
    page,
  }) => {
    test.skip(
      path === '/pdf-to-pdfa' && Boolean(process.env.GOTENBERG_URL?.trim()),
      'PDF/A provider (Gotenberg) configured (PDF/A is Free)',
    );
    // With an AI key the page is available to Pro visitors, or to Pro accounts when accounts are on.
    test.skip(
      path === '/translate-pdf' &&
        Boolean((process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY)?.trim()),
      'AI provider configured',
    );
    const result = await readPage(request, page, path);
    expect(result.robots).toContain('noindex');
    expect(result.schemaTypes).toContain('BreadcrumbList');
    for (const type of ['WebApplication', 'Offer', 'FAQPage']) {
      expect(result.schemaTypes).not.toContain(type);
    }
    expect(await sitemapUrls(request, page)).not.toContain(new URL(path, canonicalOrigin).href);
  });
}

test('tool headings, related links and FAQ answers work without JavaScript and match structured data', async ({
  page,
}) => {
  const response = await page.goto('/merge-pdf');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('Merge PDF');
  await expect(
    page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Tools', exact: true }),
  ).toHaveAttribute('href', '/tools');
  await expect(page.locator('section[aria-labelledby="related-heading"] a[href="/split-pdf"]')).toBeVisible();

  const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(
    (text) => {
      const value = JSON.parse(text);
      return Array.isArray(value) ? value : [value];
    },
  );
  const faq = schemas.find((schema) => schema['@type'] === 'FAQPage');
  expect(faq).toBeDefined();
  const questions = faq.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
  const details = page.locator('section[aria-labelledby="faq-heading"] details');
  await expect(details).toHaveCount(questions.length);
  expect(questions.length).toBeGreaterThan(0);
  for (const [index, question] of questions.entries()) {
    const entry = details.nth(index);
    await expect(entry.locator('summary')).toHaveText(question.name);
    await entry.locator('summary').click();
    await expect(entry.locator('p')).toBeVisible();
    await expect(entry.locator('p')).toHaveText(question.acceptedAnswer.text);
    // The answer grows open (globals.css); with JavaScript off, Playwright's "stable" wait cannot finish if
    // the next question is still moving, so wait until the open entry keeps its height between two reads.
    let last = -1;
    await expect
      .poll(
        async () => {
          const height = await entry.evaluate((e) => e.getBoundingClientRect().height);
          const settled = height === last;
          last = height;
          return settled;
        },
        { intervals: [60] },
      )
      .toBe(true);
  }
});

test('homepage and tool social image metadata resolves to real PNG images', async ({ request, page }) => {
  const images: Buffer[] = [];
  for (const path of ['/', '/merge-pdf']) {
    const result = await readPage(request, page, path);
    const image = new URL(result.ogImage);
    expect(image.origin).toBe(canonicalOrigin);
    const response = await request.get(`${image.pathname}${image.search}`);
    expect(response.status(), image.pathname).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
    const png = await response.body();
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.subarray(12, 16).toString()).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
    images.push(png);
  }
  expect(images[0].equals(images[1]), 'Tool image must differ from the generic homepage card').toBe(false);
});
