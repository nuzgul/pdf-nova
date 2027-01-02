import { loadEnvConfig } from '@next/env';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { LOCALE_READY, LOCALES } from '../../src/i18n/config';

// Same environment as `next build` (canonical origin, indexing), as in seo.spec.ts.
loadEnvConfig(process.cwd(), false);

const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
let origin: string;
let allowIndexing: boolean;

test.beforeAll(async () => {
  const { siteConfig } = await import('../../src/config/site');
  origin = siteConfig.url;
  allowIndexing = siteConfig.allowIndexing;
});

/** Server HTML (no JavaScript) → the head facts this spec checks. */
async function head(request: APIRequestContext, path: string) {
  // Under a base path the home page is /pdf-nova (Next 308s /pdf-nova/ there).
  const response = await request.get(BASE && path === '/' ? BASE : `${BASE}${path}`, { maxRedirects: 0 });
  const html = await response.text();
  const attr = (re: RegExp) => re.exec(html)?.[1] ?? null;
  const alternates = Object.fromEntries(
    [...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], m[2]]),
  );
  return {
    status: response.status(),
    lang: attr(/<html[^>]* lang="([^"]+)"/),
    dir: attr(/<html[^>]* dir="([^"]+)"/),
    canonical: attr(/<link rel="canonical" href="([^"]+)"/),
    robots: attr(/<meta name="robots" content="([^"]+)"/),
    h1: attr(/<h1[^>]*>(?:<span[^>]*>.*?<\/span>)?([^<]+)/),
    alternates,
  };
}

test('English URLs are unchanged: 200, unprefixed canonical, lang="en"', async ({ request }) => {
  for (const path of ['/', '/tools', '/pricing', '/privacy', '/merge-pdf', '/compress-pdf']) {
    const page = await head(request, path);
    expect(page.status, path).toBe(200);
    expect(page.lang, path).toBe('en');
    expect(page.dir, path).toBe('ltr');
    expect(new URL(page.canonical!).href, path).toBe(new URL(`${origin}${path === '/' ? '' : path}`).href);
  }
});

test('/fr/merge-pdf is French with hreflang for every published language and x-default', async ({
  request,
}) => {
  const page = await head(request, '/fr/merge-pdf');
  expect(page.status).toBe(200);
  expect(page.lang).toBe('fr');
  expect(page.h1).toContain('Fusionner des PDF');
  expect(page.canonical).toBe(`${origin}/fr/merge-pdf`);
  // A build without indexing makes tool pages noindex, and hreflang links only indexable pages (buildMetadata).
  if (!allowIndexing) {
    expect(page.alternates).toEqual({});
    expect((await head(request, '/fr')).alternates).toMatchObject({
      fr: `${origin}/fr`,
      'x-default': origin,
    });
    return;
  }
  // Every published language (LOCALE_READY) plus x-default; never an unpublished one.
  const published = LOCALES.filter((l) => LOCALE_READY[l]);
  expect(page.alternates).toEqual({
    ...Object.fromEntries(published.map((l) => [l, `${origin}${l === 'en' ? '' : `/${l}`}/merge-pdf`])),
    'x-default': `${origin}/merge-pdf`,
  });
  expect(page.alternates).toMatchObject({ en: `${origin}/merge-pdf`, fr: `${origin}/fr/merge-pdf` });
  // The English page links back the same way.
  expect((await head(request, '/merge-pdf')).alternates).toEqual(page.alternates);
  expect((await head(request, '/fr')).alternates).toMatchObject({ fr: `${origin}/fr`, 'x-default': origin });
});

test('Arabic is right-to-left; unfinished languages render but stay noindex without hreflang', async ({
  request,
}) => {
  const ar = await head(request, '/ar');
  expect(ar.status).toBe(200);
  expect(ar.lang).toBe('ar');
  expect(ar.dir).toBe('rtl');
  const unpublished = LOCALES.filter((l) => !LOCALE_READY[l]);
  for (const path of unpublished.flatMap((l) => [`/${l}`, `/${l}/merge-pdf`])) {
    const page = await head(request, path);
    expect(page.robots, path).toContain('noindex');
    expect(page.alternates, path).toEqual({});
  }
});

test('/en/… redirects permanently to the unprefixed URL; unknown languages and pages 404', async ({
  request,
}) => {
  for (const [from, to] of [
    ['/en/merge-pdf', '/merge-pdf'],
    ['/en', '/'],
    ['/en/tools?x=1', '/tools?x=1'],
  ]) {
    const response = await request.get(`${BASE}${from}`, { maxRedirects: 0 });
    expect(response.status(), from).toBe(308);
    const location = new URL(response.headers().location, 'http://localhost');
    // Under a base path the home page may be written with or without the trailing slash.
    expect((location.pathname + location.search).replace(/(.)\/$/, '$1'), from).toBe(
      `${BASE}${to}`.replace(/(.)\/$/, '$1'),
    );
  }
  for (const path of ['/xx/merge-pdf', '/fr/not-a-tool', '/fr/merge-pdf/extra', '/zz']) {
    expect((await request.get(`${BASE}${path}`, { maxRedirects: 0 })).status(), path).toBe(404);
  }
});

test('private pages stay noindex in French and out of the sitemap', async ({ request }) => {
  for (const path of ['/fr/dashboard', '/fr/files', '/fr/settings', '/fr/sign-in', '/fr/account']) {
    const response = await request.get(`${BASE}${path}`);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).toMatch(/<meta name="robots" content="[^"]*noindex/);
  }
  const sitemap = await (await request.get(`${BASE}/sitemap.xml`)).text();
  // Normalized, so the home page matches with or without its trailing slash.
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).href);
  const url = (path: string) => new URL(`${origin}${path}`).href;
  const unpublished = LOCALES.filter((l) => !LOCALE_READY[l]).flatMap((l) => [`/${l}`, `/${l}/merge-pdf`]);
  for (const path of ['/fr/dashboard', '/fr/files', '/dashboard', ...unpublished])
    expect(locs).not.toContain(url(path));
  if (!allowIndexing) {
    expect(locs).toEqual([]);
    return;
  }
  for (const path of [
    '',
    '/fr',
    '/merge-pdf',
    '/fr/merge-pdf',
    '/fr/tools',
    '/fr/pricing',
    '/privacy',
    '/fr/privacy',
  ])
    expect(locs).toContain(url(path));
  expect(sitemap).toContain(`<xhtml:link rel="alternate" hreflang="fr" href="${origin}/fr/merge-pdf" />`);
  expect(sitemap).toContain(`<xhtml:link rel="alternate" hreflang="x-default" href="${origin}/merge-pdf" />`);
});

test('the language switcher keeps the page, and links stay in the chosen language', async ({ page }) => {
  await page.goto(`${BASE}/merge-pdf`);
  await page.getByRole('button', { name: 'Language: English' }).first().click();
  await page.getByRole('link', { name: 'Français' }).first().click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/fr/merge-pdf$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toContainText('Fusionner des PDF');
  // Internal links keep the locale (breadcrumb, related tools).
  await expect(
    page.getByRole('navigation', { name: 'Fil d’Ariane' }).getByRole('link', { name: 'Outils', exact: true }),
  ).toHaveAttribute('href', `${BASE}/fr/tools`);
  await expect(page.locator('section[aria-labelledby="related-heading"] a').first()).toHaveAttribute(
    'href',
    new RegExp(`^${BASE}/fr/`),
  );
  await page
    .getByRole('button', { name: /^Langue\s*:\s*Français/ })
    .first()
    .click();
  await page.getByRole('link', { name: 'العربية' }).first().click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/ar/merge-pdf$`));
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page
    .getByRole('button', { name: /العربية/ })
    .first()
    .click();
  await page.getByRole('link', { name: 'English' }).first().click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/merge-pdf$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the French home page, directory and pricing render translated text', async ({ page }) => {
  await page.goto(`${BASE}/fr`);
  await expect(page.locator('h1')).toContainText('Tout ce qu’il faut pour vos PDF.');
  await expect(page.getByRole('link', { name: 'Ouvrir l’outil Fusionner des PDF' })).toHaveAttribute(
    'href',
    `${BASE}/fr/merge-pdf`,
  );
  await page.goto(`${BASE}/fr/tools`);
  await expect(page.locator('h1')).toHaveText('Annuaire des outils PDF');
  await expect(page.getByRole('heading', { name: 'Organiser les pages', level: 2 })).toBeVisible();
  await page.goto(`${BASE}/fr/pricing`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).not.toHaveText('Subscription & Plans');
});
