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
  // The link is labelled with the site it is posted on (apps open links without a referrer): counted as that site.
  const fromYouTube =
    "SELECT COUNT(*) AS n FROM visitor_log WHERE source = 'youtube.com' AND page = '/merge-pdf'";
  const labelledBefore = count(fromYouTube);
  await page.goto(BASE + '/merge-pdf?utm_source=youtube.com');
  await expect.poll(() => bodies.length).toBeGreaterThan(0);
  await expect.poll(() => count(fromYouTube)).toBeGreaterThan(labelledBefore);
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

  // Beacons carry only a random id and the page path (+ referrer on landing) or the run's tool slug and outcome.
  for (const body of bodies) {
    expect(body).not.toMatch(/secret-contract|second\.pdf/);
    const keys = Object.keys(JSON.parse(body));
    const allowed =
      JSON.parse(body).kind === 'view'
        ? ['id', 'kind', 'path', 'landing', 'ref', 'src']
        : ['id', 'kind', 'outcome', 'tool'];
    expect(keys.every((k) => allowed.includes(k))).toBe(true);
  }
  await expect
    .poll(() => count("SELECT COUNT(*) AS n FROM analytics_daily WHERE dim = 'page' AND key = '/merge-pdf'"))
    .toBeGreaterThan(0);
  // The visitor log has the run. No proxy in front of this test server: Next itself fills in the loopback
  // address, which is reserved, so the country is Unknown.
  expect(
    count(
      "SELECT COUNT(*) AS n FROM visitor_log WHERE tool = 'merge-pdf' AND status = 'ok' AND country IS NULL",
    ),
  ).toBeGreaterThan(0);
  expect(
    count("SELECT COUNT(*) AS n FROM visitor_log WHERE page = '/merge-pdf' AND status = 'view'"),
  ).toBeGreaterThan(0);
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

  // A resent beacon (same id) is counted once. Behind Apache the IP is the last X-Forwarded-For hop (the one the
  // proxy appends); earlier hops come from the browser and are ignored. Its country comes from DB-IP.
  const id = randomUUID();
  const splitBefore = count(RUNS, 'split-pdf');
  const proxied = { 'x-forwarded-for': '203.0.113.9, 73.0.0.9' }; // Comcast (US), not a data center
  for (let i = 0; i < 2; i++)
    expect(
      (await beacon(page, { kind: 'run', id, tool: 'split-pdf', outcome: 'ok' }, proxied)).status(),
    ).toBe(204);
  expect(count(RUNS, 'split-pdf')).toBe(splitBefore + 1);
  expect(count('SELECT COUNT(*) AS n FROM visitor_log WHERE event = ?', `run:${id}`)).toBe(1);
  expect(
    sql((db) => db.prepare('SELECT ip, country FROM visitor_log WHERE event = ?').get(`run:${id}`)),
  ).toEqual({
    ip: '73.0.0.9',
    country: 'US',
  });
  const viewId = randomUUID();
  for (let i = 0; i < 2; i++)
    await beacon(page, { kind: 'view', id: viewId, path: '/fr/pricing?x=1' }, proxied);
  expect(
    sql((db) => db.prepare('SELECT page FROM visitor_log WHERE event = ?').all(`view:${viewId}`)),
  ).toEqual([{ page: '/pricing' }]);

  // Other sites, made-up tools and crawlers are refused or dropped.
  // A beacon without the site's origin is dropped quietly (204, nothing recorded, no security event).
  expect((await request.post(BASE + '/api/analytics', { data: { kind: 'view' } })).status()).toBe(204);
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

  // Guests from data-center / crawler networks (a Google mail link scanner, a Google Cloud VM) run JavaScript with a
  // normal browser User-Agent; they are dropped too and never reach the visitor log.
  for (const ip of ['2607:f8b0:400d:c05::11', '34.123.170.104']) {
    const dcId = randomUUID();
    expect(
      (await beacon(page, { kind: 'view', id: dcId, path: '/sign-in' }, { 'x-forwarded-for': ip })).status(),
    ).toBe(204);
    expect(count('SELECT COUNT(*) AS n FROM visitor_log WHERE event = ? OR ip = ?', `view:${dcId}`, ip)).toBe(
      0,
    );
  }
});

test('only admins open the dashboard; it shows member runs by plan, filters work, and it fits a phone', async ({
  page,
  playwright,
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

  // A member page view from a (simulated) proxy, for the visitor log below (8.8.4.0/24 is in the US; random so
  // rows from earlier runs on the same test database do not match). It is a Google address: signed-in accounts are
  // real people and are counted from data-center networks too (only guests are dropped).
  const ip = `8.8.4.${1 + Math.floor(Math.random() * 254)}`;
  await beacon(
    page,
    { kind: 'view', id: randomUUID(), path: '/compress-pdf', landing: true, ref: 'https://www.google.com/' },
    { 'x-forwarded-for': ip },
  );

  // A customer gets no data.
  await page.goto(BASE + '/admin/analytics');
  await expect(page.getByText('Access denied')).toBeVisible();
  await expect(page.getByText('Most used PDF tools')).toHaveCount(0);
  await page.goto(BASE + '/admin/visitors');
  await expect(page.getByText('Access denied')).toBeVisible();
  await expect(page.getByText(ip)).toHaveCount(0);

  // A read-only analyst sees the statistics but not the IP log.
  makeAdmin(email, 'READ_ONLY_ANALYST');
  await turnOnTwoFactor(page);
  await page.goto(BASE + '/admin/visitors');
  await expect(page.getByText('No access')).toBeVisible();
  await expect(page.getByText(ip)).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Visitor Logs' })).toHaveCount(0);
  sql((db) => db.prepare("UPDATE admin_member SET role = 'SUPER_ADMIN' WHERE user_id = ?").run(id));

  await page.goto(BASE + '/admin/analytics?range=today');
  await expect(page.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Analytics' })).toBeVisible(); // admin navigation entry
  // The row of the tool-usage table (the only one with a "Retries" column): other tables can name the same tool,
  // e.g. "Top pages" (/watermark-pdf) and the visitors-by-country table, whose last cell is each country's top tool.
  const toolTable = page
    .getByRole('table')
    .filter({ has: page.getByRole('columnheader', { name: 'Retries' }) });
  const row = toolTable.getByRole('row').filter({ hasText: 'Watermark PDF' });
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

  // Visitors by country (the proxied view → United States).
  await page.goto(BASE + '/admin/analytics?range=today');
  await expect(page.getByRole('cell', { name: /United States/ })).toBeVisible();

  // Visitor logs: IP with its country, account, plan, page; filters, sorting.
  await page.getByRole('link', { name: 'Visitor Logs' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Visitor logs' })).toBeVisible();
  const ipCell = page.getByRole('cell', { name: `${ip} Hide`, exact: true }); // the IP and its Hide button
  const logRow = page.getByRole('row').filter({ has: ipCell });
  await expect(logRow).toContainText('United States');
  await expect(logRow).toContainText(/Desktop|Mobile|Tablet/);
  await expect(logRow).toContainText(/Windows|macOS|Linux|Android|iOS/);
  await expect(logRow).toContainText(/(Chrome|Edge|Firefox|Safari) \d+/);
  await expect(logRow).toContainText('google.com');
  await expect(logRow).toContainText('Registered');
  await expect(logRow).toContainText(email);
  await expect(logRow).toContainText('Free');
  await expect(logRow).toContainText('/compress-pdf');
  await expect(logRow).toContainText('Page view');
  await page.getByLabel('IP address').fill(ip);
  await page.getByLabel('Country').selectOption('US');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/country=US/);
  expect(new URL(page.url()).searchParams.get('ip')).toBe(ip);
  await expect(ipCell).toHaveCount(1);
  // Every row left is from the US and starts with the searched IP (earlier test runs may add 8.8.4.1x rows).
  await expect(page.getByRole('row').filter({ hasNotText: 'United States' })).toHaveCount(1); // the header
  await page.getByLabel('Country').selectOption('unknown');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('No visitor activity matches these filters.')).toBeVisible();
  await page.getByRole('link', { name: 'Reset' }).click();
  await page.getByRole('link', { name: /^IP address/ }).click();
  await expect(page).toHaveURL(/sort=ip&dir=desc/);
  await expect(page.getByRole('columnheader', { name: /IP address/ })).toHaveAttribute(
    'aria-sort',
    'descending',
  );

  // The owner hides his own addresses: the row leaves the log (nothing deleted), and hits from a hidden address
  // are not recorded at all. "Show again" brings the rows back.
  await page.goto(BASE + `/admin/visitors?ip=${ip}`);
  await logRow.getByRole('button', { name: 'Hide' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click();
  await expect(ipCell).toHaveCount(0);
  const hiddenEntry = page
    .locator('span')
    .filter({ hasText: ip })
    .filter({ has: page.getByRole('button') });
  await expect(hiddenEntry.getByRole('button', { name: 'Show again' })).toBeVisible();
  const home = `73.0.0.${1 + Math.floor(Math.random() * 254)}`; // Comcast (US), not a data center
  const other = `73.0.1.${1 + Math.floor(Math.random() * 254)}`;
  const origin = new URL(page.url()).origin;
  const hide = (data: object) =>
    page.request.post(BASE + '/api/admin/visitors', { data, headers: { origin } });
  expect((await hide({ action: 'hide', ip: home })).status()).toBe(200);
  // No session cookie (a guest), with a real browser's User-Agent.
  const guest = await playwright.request.newContext({
    userAgent: await page.evaluate(() => navigator.userAgent),
  });
  for (const from of [home, other]) {
    const res = await guest.post(BASE + '/api/analytics', {
      data: { kind: 'view', id: randomUUID(), path: '/' },
      headers: { origin, 'x-forwarded-for': from },
    });
    expect(res.status()).toBe(204);
  }
  await guest.dispose();
  const rowsFrom = (from: string) => count('SELECT COUNT(*) AS n FROM visitor_log WHERE ip = ?', from);
  expect(rowsFrom(home)).toBe(0);
  expect(rowsFrom(other)).toBe(1);
  expect((await hide({ action: 'show', address: home })).status()).toBe(200);
  await page.reload();
  await hiddenEntry.getByRole('button', { name: 'Show again' }).click();
  await expect(ipCell).toHaveCount(1);

  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ['/admin/analytics?range=7d', '/admin/visitors']) {
    await page.goto(BASE + path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBeLessThanOrEqual(0);
  }

  // The admin's own visits are never recorded: the account on the server, and this browser (flagged by the admin
  // pages) sends nothing at all, even signed out.
  expect(await page.evaluate(() => localStorage.getItem('pdfnova:analytics-excluded'))).toBe('1');
  const adminRows = () => count('SELECT COUNT(*) AS n FROM visitor_log WHERE user_id = ?', id);
  const before = adminRows();
  expect((await beacon(page, { kind: 'view', id: randomUUID(), path: '/' })).status()).toBe(204);
  expect(
    (await beacon(page, { kind: 'run', id: randomUUID(), tool: 'merge-pdf', outcome: 'ok' })).status(),
  ).toBe(204);
  expect(adminRows()).toBe(before);
  const sent: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).pathname.endsWith('/api/analytics')) sent.push(req.url());
  });
  await page.goto(BASE + '/merge-pdf');
  await page.goto(BASE + '/pricing');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(sent).toEqual([]);

  sql((db) => db.prepare('DELETE FROM user WHERE id = ?').run(id));
});
