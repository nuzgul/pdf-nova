import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { makePdf } from './fixtures';
import {
  BASE,
  dbPath,
  makeAdmin,
  signUpAndSignIn,
  sql,
  turnOnTwoFactor,
  unique,
  userId,
} from '../support/accounts';

/**
 * Cookieless analytics (docs/ANALYTICS.md) against a production build with accounts on: beacons from real page
 * views and real tool runs land in the database without file data, and only admins see the dashboard.
 */
const count = (query: string, ...args: string[]) =>
  sql((db) => (db.prepare(query).get(...args) as { n: number }).n);
const RUNS = "SELECT COUNT(*) AS n FROM tool_run WHERE tool = ? AND outcome = 'ok'";
const beacon = (page: Page, data: unknown, headers: Record<string, string> = {}) =>
  page.request.post(BASE + '/api/analytics', {
    data,
    headers: { origin: new URL(page.url()).origin, ...headers },
  });

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(!existsSync(dbPath), 'The account database of this server is not reachable from the test');
});

test('counts page views and finished tool runs, never file data; refuses foreign, unknown and bot beacons', async ({
  page,
  request,
}) => {
  const bodies: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).pathname.endsWith('/api/analytics')) bodies.push(req.postData() ?? '');
  });
  const runsBefore = count(RUNS, 'merge-pdf');
  await page.goto(BASE + '/merge-pdf');
  await expect.poll(() => bodies.length).toBeGreaterThan(0);
  // Opening a tool is not a run.
  expect(count(RUNS, 'merge-pdf')).toBe(runsBefore);

  const tool = page.getByRole('region', { name: 'Merge PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles([
      { name: 'secret-contract.pdf', mimeType: 'application/pdf', buffer: await makePdf(1, 'A') },
      { name: 'second.pdf', mimeType: 'application/pdf', buffer: await makePdf(1, 'B') },
    ]);
  await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Merge & Download PDF/ }).click(),
  ]);
  await expect.poll(() => count(RUNS, 'merge-pdf')).toBe(runsBefore + 1);

  // Beacons carry only the page path (+ referrer on landing) or the run's random id, tool slug and outcome.
  for (const body of bodies) {
    expect(body).not.toMatch(/secret-contract|second\.pdf/);
    const keys = Object.keys(JSON.parse(body));
    const allowed =
      JSON.parse(body).kind === 'view'
        ? ['kind', 'path', 'landing', 'ref']
        : ['id', 'kind', 'outcome', 'tool'];
    expect(keys.every((k) => allowed.includes(k))).toBe(true);
  }
  await expect
    .poll(() => count("SELECT COUNT(*) AS n FROM analytics_daily WHERE dim = 'page' AND key = '/merge-pdf'"))
    .toBeGreaterThan(0);
  // A guest run: no account, no plan.
  const last = sql(
    (db) =>
      db
        .prepare("SELECT user_id, plan FROM tool_run WHERE tool = 'merge-pdf' ORDER BY at DESC LIMIT 1")
        .get() as {
        user_id: string | null;
        plan: string | null;
      },
  );
  expect(last).toEqual({ user_id: null, plan: null });

  // A resent beacon (same id) is counted once.
  const id = randomUUID();
  const splitBefore = count(RUNS, 'split-pdf');
  for (let i = 0; i < 2; i++)
    expect((await beacon(page, { kind: 'run', id, tool: 'split-pdf', outcome: 'ok' })).status()).toBe(204);
  expect(count(RUNS, 'split-pdf')).toBe(splitBefore + 1);

  // Other sites, made-up tools and crawlers are refused or dropped.
  expect((await request.post(BASE + '/api/analytics', { data: { kind: 'view' } })).status()).toBe(403);
  expect(
    (await beacon(page, { kind: 'run', id: randomUUID(), tool: 'made-up', outcome: 'ok' })).status(),
  ).toBe(400);
  const botId = randomUUID();
  await beacon(
    page,
    { kind: 'run', id: botId, tool: 'split-pdf', outcome: 'ok' },
    { 'user-agent': 'HeadlessChrome/141' },
  );
  await beacon(page, { kind: 'run', id: randomUUID(), tool: 'split-pdf', outcome: 'ok' }, { 'sec-gpc': '1' });
  expect(count(RUNS, 'split-pdf')).toBe(splitBefore + 1);
  expect(count('SELECT COUNT(*) AS n FROM tool_run WHERE id = ?', botId)).toBe(0);
});

test('only admins open the dashboard; it shows member runs by plan, filters work, and it fits a phone', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.goto(BASE + '/admin/analytics');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin$/);

  const email = unique('analytics');
  await signUpAndSignIn(page, email);
  const id = userId(email);
  // The signed-in page view is classified as a Free account.
  await expect
    .poll(() => count("SELECT COUNT(*) AS n FROM visitor_day WHERE user_id = ? AND plan = 'free'", id))
    .toBe(1);
  expect(
    (await beacon(page, { kind: 'run', id: randomUUID(), tool: 'watermark-pdf', outcome: 'ok' })).status(),
  ).toBe(204);
  expect(
    (await beacon(page, { kind: 'run', id: randomUUID(), tool: 'watermark-pdf', outcome: 'error' })).status(),
  ).toBe(204);
  expect(
    count(
      "SELECT COUNT(*) AS n FROM tool_run WHERE user_id = ? AND plan = 'free' AND tool = 'watermark-pdf'",
      id,
    ),
  ).toBe(2);

  // A Free user refused a Pro tool, who then opens Pricing.
  expect((await beacon(page, { kind: 'limit', limit: 'upgrade', tool: 'ask-pdf' })).status()).toBe(204);
  expect((await beacon(page, { kind: 'limit', limit: 'made-up', tool: 'ask-pdf' })).status()).toBe(400);
  await page.goto(BASE + '/pricing');
  await expect
    .poll(() => count('SELECT COUNT(*) AS n FROM visitor_day WHERE user_id = ? AND pricing = 1', id))
    .toBe(1);

  // A customer gets no data.
  await page.goto(BASE + '/admin/analytics');
  await expect(page.getByText('Access denied')).toBeVisible();
  await expect(page.getByText('Most used PDF tools')).toHaveCount(0);

  makeAdmin(email);
  await turnOnTwoFactor(page);
  await page.goto(BASE + '/admin/analytics?range=today');
  await expect(page.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Analytics' })).toBeVisible(); // admin navigation entry
  const row = page.getByRole('row').filter({ hasText: 'Watermark PDF' });
  await expect(row).toBeVisible();
  await expect(row.getByRole('cell').nth(3)).not.toHaveText('0'); // failed runs column
  const limitRow = page.getByRole('row').filter({ hasText: 'Pro-only tool' }).filter({ hasText: 'Ask PDF' });
  await expect(limitRow).toBeVisible();
  await expect(limitRow.getByRole('cell').last()).not.toHaveText(/^0/); // opened Pricing
  await expect(page.getByRole('row').filter({ hasText: '/pricing' }).first()).toBeVisible(); // top pages

  await page.getByRole('link', { name: 'Last 30 days' }).click();
  await expect(page).toHaveURL(/range=30d/);
  await expect(page.getByRole('link', { name: 'Last 30 days' })).toHaveAttribute('aria-current', 'page');
  await page.getByLabel('From', { exact: true }).fill('2026-01-01');
  await page.getByLabel('To', { exact: true }).fill('2026-01-31');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/range=custom&from=2026-01-01&to=2026-01-31/);
  await expect(page.getByText('Showing 2026-01-01 → 2026-01-31')).toBeVisible();
  await expect(page.getByText('No tool runs in this range.')).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(BASE + '/admin/analytics?range=7d');
  await expect(page.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  ).toBeLessThanOrEqual(0);

  sql((db) => db.prepare('DELETE FROM user WHERE id = ?').run(id));
});
