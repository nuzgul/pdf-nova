import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
  BASE,
  becomeAdmin,
  confirmAction,
  setting,
  signUpAndSignIn,
  sql,
  unique,
  userId,
} from '../support/admin';

/**
 * Website ads (Google AdSense, docs/ADVERTISING.md) on a production build with accounts on.
 * Without ADSENSE_PUBLISHER_ID everything is inactive; run again with ADSENSE_PUBLISHER_ID=ca-pub-0000000000000000
 * in the shell (the web server inherits it) for the serving checks. Google's hosts are blocked: nothing external
 * loads, the test only checks what the site itself does.
 */
const PUB = process.env.ADSENSE_PUBLISHER_ID?.trim();
const TOOL = '/add-page-numbers'; // a tall workspace: the slot below it starts outside the viewport
const GOOGLE = /googlesyndication|doubleclick|adtrafficquality|gstatic\.com|google\.com/;

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(
    !health.accounts?.configured || health.accounts.canSendEmail,
    'Needs accounts on and no mail server',
  );
});

/** Records (and blocks) every request to Google's ad hosts. */
async function blockGoogle(context: BrowserContext): Promise<string[]> {
  const seen: string[] = [];
  await context.route(GOOGLE, (route) => {
    seen.push(route.request().url());
    return route.abort();
  });
  return seen;
}

async function openToolAndScroll(page: Page) {
  const config = page.waitForResponse((r) => r.url().includes('/api/ads/config'));
  await page.goto(BASE + TOOL);
  await config;
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
}

test.describe('without a publisher id', () => {
  test.skip(Boolean(PUB), 'ADSENSE_PUBLISHER_ID is set for this run');

  test('everything is inactive and the admin says configuration required', async ({ page, context }) => {
    const res = await page.request.get(BASE + '/api/ads/config');
    expect(await res.json()).toEqual({ client: null });
    expect(res.headers()['cache-control']).toContain('no-store');
    expect((await page.request.get(BASE + '/ads.txt')).status()).toBe(404);

    const google = await blockGoogle(context);
    await openToolAndScroll(page);
    await expect(page.locator('ins.adsbygoogle')).toHaveCount(0);
    expect(google).toEqual([]);

    await becomeAdmin(page, unique('ads-admin'));
    await page.goto(BASE + '/admin/advertising');
    await expect(page.getByRole('heading', { level: 1, name: 'Advertising' })).toBeVisible();
    await expect(page.getByText('Configuration required', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/Management API not connected/)).toBeVisible();
  });
});

test.describe('with a publisher id', () => {
  test.skip(!PUB, 'Set ADSENSE_PUBLISHER_ID=ca-pub-0000000000000000 for the server and the test');
  test.afterAll(() => sql((db) => db.prepare("DELETE FROM site_setting WHERE key = 'ads'").run()));

  test('Free visitors get the slot, Pro accounts none; ads.txt and counters work', async ({
    page,
    browser,
  }) => {
    test.setTimeout(180_000);
    page.on('dialog', (d) => void d.accept());
    sql((db) => db.prepare("DELETE FROM ad_daily WHERE placement = 'tool-below'").run());

    // ads.txt carries the publisher line as soon as the id is set.
    const txt = await page.request.get(BASE + '/ads.txt');
    expect(txt.status()).toBe(200);
    expect(await txt.text()).toBe(`google.com, ${PUB!.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);

    // The admin configures a placement and switches ads on.
    await becomeAdmin(page, unique('ads-admin'));
    await page.goto(BASE + '/admin/advertising');
    await page.getByLabel('Status of tool-below').selectOption('true');
    await page.getByLabel('Ad unit id of tool-below').fill('1234567890');
    await page.getByRole('button', { name: 'Save tool-below' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await confirmAction(page, 'Switch ads on');
    expect(setting('ads')).toMatchObject({
      enabled: true,
      placements: { 'tool-below': { enabled: true, slot: '1234567890' } },
    });
    // Invalid ad unit ids are refused by the server.
    await page.getByLabel('Ad unit id of home-mid').fill('not-a-number');
    await page.getByLabel('Status of home-mid').selectOption('true');
    await page.getByRole('button', { name: 'Save home-mid' }).click();
    await expect(page.getByText(/home-mid: the ad unit id is the number/)).toBeVisible();

    // A visitor without an account (Free) gets the slot.
    const freeContext = await browser.newContext();
    const free = await freeContext.newPage();
    const google = await blockGoogle(freeContext);
    expect(await (await free.request.get(BASE + '/api/ads/config')).json()).toEqual({
      client: PUB,
      placements: { 'tool-below': '1234567890' },
    });
    const requested = free.waitForResponse(
      (r) => r.url().includes('/api/ads/event') && r.request().postData()?.includes('requested') === true,
    );
    await openToolAndScroll(free);
    const ins = free.locator('ins.adsbygoogle');
    await expect(ins).toHaveAttribute('data-ad-client', PUB!);
    await expect(ins).toHaveAttribute('data-ad-slot', '1234567890');
    await expect(free.getByRole('complementary', { name: 'Advertisement' })).toBeVisible();
    expect((await ins.boundingBox())?.height).toBe(280);
    expect((await requested).status()).toBe(204);
    expect(google.some((url) => url.includes('pagead/js/adsbygoogle.js?client=' + PUB))).toBe(true);
    // What AdSense does once it has an answer: the slot reports it.
    const filled = free.waitForResponse(
      (r) => r.url().includes('/api/ads/event') && r.request().postData()?.includes('filled') === true,
    );
    await ins.evaluate((el) => el.setAttribute('data-ad-status', 'filled'));
    expect((await filled).status()).toBe(204);
    await freeContext.close();

    // A Pro account gets nothing.
    const proContext = await browser.newContext();
    const pro = await proContext.newPage();
    const proGoogle = await blockGoogle(proContext);
    const proEmail = unique('ads-pro');
    await signUpAndSignIn(pro, proEmail, 'Pro Person');
    const proId = userId(proEmail);
    sql((db) => db.prepare("UPDATE user SET plan = 'pro' WHERE id = ?").run(proId));
    expect(await (await pro.request.get(BASE + '/api/ads/config')).json()).toEqual({ client: null });
    await openToolAndScroll(pro);
    await expect(pro.locator('ins.adsbygoogle')).toHaveCount(0);
    expect(proGoogle).toEqual([]);
    await proContext.close();

    // Our own counters on the admin page.
    const counts = sql(
      (db) =>
        db
          .prepare("SELECT status, count FROM ad_daily WHERE placement = 'tool-below' ORDER BY status")
          .all() as { status: string; count: number }[],
    );
    expect(counts).toEqual([
      { status: 'filled', count: 1 },
      { status: 'requested', count: 1 },
    ]);
    await page.goto(BASE + '/admin/advertising');
    const row = page.getByRole('row').filter({ hasText: 'tool-below' });
    await expect(row).toContainText('100%');
    await expect(page.getByText(/Found at .*\/ads\.txt with the AdSense line/).first()).toBeVisible();
  });
});
