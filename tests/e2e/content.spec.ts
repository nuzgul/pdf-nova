import { existsSync } from 'node:fs';
import { loadEnvConfig } from '@next/env';
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { dbPath } from '../support/accounts';
import { BASE, becomeAdmin, confirmAction, post, signUpAndSignIn, sql, unique } from '../support/admin';

/**
 * Content & SEO (docs/CONTENT_CMS.md) against a production build (`next start`): drafts stay private, the preview
 * shows them to the admin only, and publishing changes the live, statically generated HTML without a rebuild
 * (revalidatePath + ISR). Everything published here is unpublished or deleted again at the end.
 */
loadEnvConfig(process.cwd(), false);
test.describe.configure({ mode: 'serial' });

let allowIndexing = false;
const stamp = Date.now().toString(36);
const SEO_TITLE = `E2E merge title ${stamp}`;
const FAQ_Q = `E2E question ${stamp}?`;
const FAQ_A = `E2E answer ${stamp}.`;
const HEADING = `E2E heading ${stamp}`;
const SLUG = `e2e-article-${stamp}`;
const ARTICLE = `E2E article ${stamp}`;

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(health.accounts.canSendEmail, 'Assumes no mail server (sign in right after sign-up)');
  test.skip(!existsSync(dbPath), 'The account database of this server is not reachable from the test');
  allowIndexing = (await import('../../src/config/site')).siteConfig.allowIndexing;
});

test.afterAll(() => {
  // Leftovers of a failed run must not leak into other specs (their pages still regenerate within 5 minutes).
  sql((db) =>
    db.prepare("DELETE FROM content_entry WHERE key IN ('/merge-pdf', 'merge-pdf', 'home', ?)").run(SLUG),
  );
});

/** The public HTML, as a visitor without cookies gets it. */
async function publicHtml(request: APIRequestContext, path: string) {
  const response = await request.get(BASE + path);
  return { status: response.status(), html: await response.text() };
}
const titleOf = (html: string) => /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const value = JSON.parse(m[1]) as unknown;
    return (Array.isArray(value) ? value : [value]) as Record<string, unknown>[];
  });
/** Waits until the regenerated page shows (or no longer shows) `text`. */
const eventually = (request: APIRequestContext, path: string, check: (html: string) => boolean) =>
  expect.poll(async () => check((await publicHtml(request, path)).html), { timeout: 30_000 }).toBe(true);

async function saveDraft(page: Page) {
  await page.getByRole('button', { name: /^(Save|Create) draft$/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Saved.' })).toBeVisible();
}

test('non-admins cannot preview drafts or call the content API', async ({ page, request }) => {
  expect((await request.get(`${BASE}/api/admin/content/preview?path=/merge-pdf`)).status()).toBe(401);
  await page.goto(BASE + '/');
  const origin = new URL(page.url()).origin;
  expect((await request.post(`${BASE}/api/admin/content`, { data: {}, headers: { origin } })).status()).toBe(
    401,
  );
  const email = unique('content-customer');
  await signUpAndSignIn(page, email);
  expect((await page.request.get(`${BASE}/api/admin/content/preview?path=/merge-pdf`)).status()).toBe(403);
  const body = { action: 'save', kind: 'seo', key: '/merge-pdf', locale: 'en', title: 'hacked' };
  expect((await post(page, '/api/admin/content', body)).status()).toBe(403);
  sql((db) => db.prepare('DELETE FROM user WHERE email = ?').run(email));
});

test('draft → preview → publish → unpublish changes the live pages without a rebuild', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(240_000);
  const email = unique('content-admin');
  await becomeAdmin(page, email);
  const defaultTitle = titleOf((await publicHtml(request, '/merge-pdf')).html);
  const defaultHome = (await publicHtml(request, '/')).html;
  expect(defaultTitle).toContain('PDF NOVA');

  // 1. SEO title as a draft: the public page is unchanged; the admin's preview shows it.
  await page.goto(BASE + '/admin/content?tab=seo&locale=en&path=%2Fmerge-pdf');
  await page.getByLabel(/^Meta title/).fill(SEO_TITLE);
  await saveDraft(page);
  expect(titleOf((await publicHtml(request, '/merge-pdf')).html)).toBe(defaultTitle);
  expect(
    (
      await post(page, '/api/admin/content', {
        action: 'save',
        kind: 'seo',
        key: '/merge-pdf',
        locale: 'en',
        title: 'x'.repeat(121),
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await post(page, '/api/admin/content', { action: 'save', kind: 'seo', key: '/admin', locale: 'en' })
    ).status(),
  ).toBe(400);

  await page.goto(`${BASE}/api/admin/content/preview?path=${encodeURIComponent('/merge-pdf')}`);
  await expect(page).toHaveURL(/\/merge-pdf$/);
  await expect(page).toHaveTitle(new RegExp(SEO_TITLE));
  await expect(page.getByText('Preview — draft content')).toBeVisible();
  // The draft-mode cookie alone (in a browser without the admin's session) shows nothing private.
  const bypass = (await page.context().cookies()).find((c) => c.name === '__prerender_bypass');
  expect(bypass).toBeTruthy();
  const stranger = await browser.newContext();
  await stranger.addCookies([bypass!]);
  const strangerPage = await stranger.newPage();
  await strangerPage.goto(BASE + '/merge-pdf');
  await expect(strangerPage).not.toHaveTitle(new RegExp(SEO_TITLE));
  await expect(strangerPage.getByText('Preview — draft content')).toHaveCount(0);
  await stranger.close();
  await page.getByRole('button', { name: 'Exit preview' }).click();
  await expect(page.getByText('Preview — draft content')).toHaveCount(0);
  await expect(page).not.toHaveTitle(new RegExp(SEO_TITLE));

  await page.goto(BASE + '/admin/content?tab=seo&locale=en&path=%2Fmerge-pdf');
  await confirmAction(page, 'Publish');
  await eventually(request, '/merge-pdf', (html) => titleOf(html).includes(SEO_TITLE));

  // 2. A tool FAQ: visible on the page and in its FAQPage structured data.
  await page.goto(BASE + '/admin/content?tab=tools&locale=en&tool=merge-pdf');
  await page.getByLabel('FAQ 1 — question').fill(FAQ_Q);
  await page.getByLabel('FAQ 1 — answer').fill(FAQ_A);
  await saveDraft(page);
  await confirmAction(page, 'Publish');
  await eventually(request, '/merge-pdf', (html) => html.includes(FAQ_Q));
  const tool = (await publicHtml(request, '/merge-pdf')).html;
  const faq = jsonLd(tool).find((d) => d['@type'] === 'FAQPage') as
    { mainEntity: { name: string; acceptedAnswer: { text: string } }[] } | undefined;
  expect(faq?.mainEntity[0]).toMatchObject({ name: FAQ_Q, acceptedAnswer: { text: FAQ_A } });

  // 3. A homepage heading.
  await page.goto(BASE + '/admin/content?tab=home&locale=en&section=hero');
  await page.getByLabel('hero.titleLine1', { exact: true }).fill(HEADING);
  await saveDraft(page);
  await confirmAction(page, 'Publish');
  await eventually(request, '/', (html) => html.includes(HEADING));

  // 4. An article: private while a draft, then listed, rendered safely and in the sitemap.
  await page.goto(BASE + '/admin/content?tab=blog');
  await page.getByLabel('Slug (a-z, 0-9, -)').fill(SLUG);
  // The article's language (the admin header has its own "Language" switch too).
  await page.locator('select[name="locale"]').selectOption('en');
  await page.getByLabel(/^Title \/ H1/).fill(ARTICLE);
  await page.getByLabel(/^Description/).fill('An end-to-end test article about merging PDF files.');
  await page
    .getByLabel(/^Body/)
    .fill(
      '## First section\n\nRead about [merging](/merge-pdf) and **bold** text.\n\n<script>window.x=1</script>',
    );
  await saveDraft(page);
  expect((await publicHtml(request, `/blog/${SLUG}`)).status).toBe(404);
  await page.getByRole('link', { name: 'Edit' }).first().click();
  await expect(page.getByRole('heading', { name: `/blog/${SLUG} — English` })).toBeVisible();
  await confirmAction(page, 'Publish');
  await eventually(request, '/blog', (html) => html.includes(ARTICLE));
  await eventually(request, `/blog/${SLUG}`, (html) => html.includes(ARTICLE));
  const article = await publicHtml(request, `/blog/${SLUG}`);
  expect(article.status).toBe(200);
  expect(article.html).toMatch(new RegExp(`<h1[^>]*>${ARTICLE}</h1>`));
  expect(article.html).toContain('<h2>First section</h2>');
  expect(article.html).toContain('href="/merge-pdf"');
  expect(article.html).not.toContain('<script>window.x=1</script>');
  expect(article.html).toContain('&lt;script&gt;window.x=1&lt;/script&gt;');
  expect(jsonLd(article.html).find((d) => d['@type'] === 'BlogPosting')).toMatchObject({ headline: ARTICLE });
  expect(article.html).toMatch(new RegExp(`rel="canonical" href="[^"]*/blog/${SLUG}"`));
  expect(article.html).toContain('<meta property="og:type" content="article"');
  const sitemap = (await publicHtml(request, '/sitemap.xml')).html;
  if (allowIndexing) expect(sitemap).toContain(`/blog/${SLUG}</loc>`);
  else expect(sitemap).not.toContain('<loc>'); // local build: indexing off, empty sitemap

  // 5. Unpublish / delete: the defaults come back.
  await page.goto(BASE + '/admin/content?tab=seo&locale=en&path=%2Fmerge-pdf');
  await confirmAction(page, 'Unpublish');
  await page.goto(BASE + '/admin/content?tab=tools&locale=en&tool=merge-pdf');
  await confirmAction(page, 'Revert to default');
  await page.goto(BASE + '/admin/content?tab=home&locale=en&section=hero');
  await confirmAction(page, 'Unpublish');
  await page.goto(`${BASE}/admin/content?tab=blog&locale=en&slug=${SLUG}`);
  await confirmAction(page, 'Delete article');
  await eventually(request, '/merge-pdf', (html) => titleOf(html) === defaultTitle && !html.includes(FAQ_Q));
  await eventually(request, '/', (html) => !html.includes(HEADING));
  expect(titleOf((await publicHtml(request, '/')).html)).toBe(titleOf(defaultHome));
  await expect
    .poll(async () => (await publicHtml(request, `/blog/${SLUG}`)).status, { timeout: 30_000 })
    .toBe(404);

  // Every step is in the audit log, without the texts themselves.
  const actions = sql((db) =>
    (
      db
        .prepare("SELECT action, summary FROM admin_audit WHERE actor_email = ? AND action LIKE 'content.%'")
        .all(email) as { action: string; summary: string | null }[]
    ).map((r) => r),
  );
  for (const action of ['content.save', 'content.publish', 'content.unpublish', 'content.delete'])
    expect(actions.map((a) => a.action)).toContain(action);
  expect(JSON.stringify(actions)).not.toContain(FAQ_A);
  sql((db) => db.prepare('DELETE FROM user WHERE email = ?').run(email));
});
