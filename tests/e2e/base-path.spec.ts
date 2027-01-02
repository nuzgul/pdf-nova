import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { makePdf } from './fixtures';

/**
 * The site served from a folder (NEXT_PUBLIC_BASE_PATH, e.g. /pdf-nova). Runs only when the build and this
 * run share that setting; the other specs cover the root build:
 *   NEXT_PUBLIC_BASE_PATH=/pdf-nova npm run build && NEXT_PUBLIC_BASE_PATH=/pdf-nova npx playwright test base-path
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
test.skip(!BASE, 'Needs a build with NEXT_PUBLIC_BASE_PATH');
test.describe.configure({ timeout: 180_000 });

/** Same-origin responses that failed (4xx/5xx). Checked at the end of every test. */
let failures: string[];
test.beforeEach(({ page, baseURL }) => {
  failures = [];
  const origin = new URL(baseURL!).origin;
  page.on('response', (r) => {
    if (r.url().startsWith(origin) && r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
  });
});
test.afterEach(() => expect(failures, 'failed requests').toEqual([]));

async function upload(tool: Locator, name: string, buffer: Buffer, mimeType = 'application/pdf') {
  await tool.locator('input[type="file"]').first().setInputFiles({ name, mimeType, buffer });
}

async function download(page: Page, click: Promise<void>) {
  const [file] = await Promise.all([page.waitForEvent('download', { timeout: 150_000 }), click]);
  return readFile((await file.path())!);
}

test('every page loads under the folder, with prefixed links and SEO URLs', async ({ page, request }) => {
  test.setTimeout(300_000); // ~50 pages
  const { siteConfig } = await import('../../src/config/site');
  expect(siteConfig.url.endsWith(BASE)).toBe(true);

  const sitemap = await (await request.get(`${BASE}/sitemap.xml`)).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBeGreaterThan(20);
  for (const loc of locs)
    expect(loc === siteConfig.url || loc.startsWith(`${siteConfig.url}/`), loc).toBe(true);

  const paths = [
    ...locs.map((loc) => new URL(loc).pathname),
    `${BASE}/dashboard`,
    `${BASE}/files`,
    `${BASE}/settings`,
  ];
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    const head = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      links: [...document.querySelectorAll('a[href^="/"], link[href^="/"]')].map((a) =>
        a.getAttribute('href')!,
      ),
    }));
    if (head.canonical) expect(head.canonical.startsWith(siteConfig.url), path).toBe(true);
    for (const href of head.links)
      expect(href === BASE || href.startsWith(`${BASE}/`), `${path}: ${href}`).toBe(true);
  }

  const manifest = (await (await request.get(`${BASE}/manifest.webmanifest`)).json()) as {
    start_url: string;
    scope: string;
    icons: { src: string }[];
  };
  expect(manifest.start_url).toBe(BASE);
  expect(manifest.scope).toBe(BASE);
  for (const icon of manifest.icons) expect((await request.get(icon.src)).status(), icon.src).toBe(200);
  expect(await (await request.get(`${BASE}/robots.txt`)).text()).toContain(`Disallow: ${BASE}/api/`);
  expect((await request.get(`${BASE}/api/health`)).status()).toBe(200);
});

test('internal links and the tool finder stay inside the folder', async ({ page }) => {
  await page.goto(BASE);
  await page
    .getByRole('link', { name: /Explore all \d+ tools/ })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/tools$`));
  await page
    .getByRole('link', { name: /^Merge PDF/ })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`${BASE}/merge-pdf$`));
  await expect(page.getByRole('region', { name: 'Merge PDF tool' })).toBeVisible();
});

test('PDF to JPG loads pdf.js assets from the folder', async ({ page }) => {
  await page.goto(`${BASE}/pdf-to-jpg`);
  const tool = page.getByRole('region', { name: 'PDF to JPG tool' });
  await upload(tool, 'slides.pdf', await makePdf(2));
  await tool.getByRole('radio', { name: /72 DPI/ }).click();
  const zip = await download(
    page,
    tool.getByRole('button', { name: /Convert & Download ZIP \(2\)/ }).click(),
  );
  expect(zip.subarray(0, 2).toString()).toBe('PK');
});

test('Protect PDF loads the qpdf WASM from the folder', async ({ page }) => {
  await page.goto(`${BASE}/protect-pdf`);
  const tool = page.getByRole('region', { name: 'Protect PDF tool' });
  await upload(tool, 'minutes.pdf', await makePdf(1));
  await tool.getByLabel('Password to open', { exact: true }).fill('folder-pass');
  await tool.getByLabel('Confirm password', { exact: true }).fill('folder-pass');
  const pdf = await download(page, tool.getByRole('button', { name: 'Encrypt & Download' }).click());
  expect(pdf.toString('latin1')).toContain('/Encrypt');
});

test('OCR loads Tesseract and its language data from the folder', async ({ page }) => {
  await page.goto(`${BASE}/ocr-pdf`);
  const png = await page.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 1400;
    c.height = 400;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#111';
    ctx.font = '72px sans-serif';
    ctx.fillText('Quarterly report ready', 80, 220);
    return c.toDataURL('image/png').split(',')[1];
  });
  const tool = page.getByRole('region', { name: 'OCR PDF tool' });
  await upload(tool, 'scan.png', Buffer.from(png, 'base64'), 'image/png');
  await download(page, tool.getByRole('button', { name: /^Run OCR/ }).click());
  await expect(tool.getByLabel('Recognised text')).toHaveValue(/report/i);
});

test('the editor loads a library font and a typed signature font from the folder', async ({ page }) => {
  await page.goto(`${BASE}/pdf-editor`);
  const tool = page.getByRole('region', { name: 'PDF Editor tool' });
  await upload(tool, 'letter.pdf', await makePdf(1));
  await expect(tool.getByRole('application')).toBeVisible({ timeout: 20_000 });

  await tool.getByRole('button', { name: 'Add Text', exact: true }).click();
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  await inspector.getByRole('button', { name: /^Font Library/ }).click();
  await inspector.getByRole('button', { name: /^Arimo/ }).click();
  await expect(inspector.getByRole('button', { name: 'Font Library: Arimo' })).toBeVisible();

  await tool.getByRole('button', { name: 'Signature', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Add your signature' });
  await dialog.getByRole('tab', { name: 'Type' }).click();
  await dialog.getByLabel('Your name').fill('Jane Doe');
  await dialog.getByRole('radio').nth(1).click();
  await dialog.getByRole('button', { name: 'Use signature', exact: true }).click();
  await expect(inspector.getByText('Signature', { exact: true })).toBeVisible();
});
