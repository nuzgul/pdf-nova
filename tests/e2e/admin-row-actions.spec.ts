import { expect, test } from '@playwright/test';
import { BASE, becomeAdmin, confirmAction, setting, signUpAndSignIn, sql, unique } from '../support/admin';

/**
 * The Actions column of the admin tables: Deactivate / Activate a tool (enforced on the server-rendered tool
 * page), and Suspend / Block email / Delete from a Users row. Production build with accounts on.
 */
test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(
    !health.accounts?.configured || health.accounts.canSendEmail,
    'Needs accounts on and no mail server',
  );
});

const MAINTENANCE = 'Under maintenance — we’ll be back soon with cooler features';

test('tool rows deactivate and activate a tool for visitors', async ({ page, browser }) => {
  test.setTimeout(150_000);
  await becomeAdmin(page, unique('admin-rows-tools'));
  // Start from an active tool even if an earlier run stopped half-way (the e2e database is reused).
  sql((db) =>
    db
      .prepare(
        `UPDATE site_setting SET value = json_remove(value, '$."rotate-pdf"') WHERE key = 'disabledTools'`,
      )
      .run(),
  );
  const visitor = await (await browser.newContext()).newPage();
  const html = async (path: string) => (await visitor.request.get(BASE + path)).text();

  const robots = async (path: string) => (await html(path)).match(/<meta name="robots"[^>]*>/)?.[0] ?? null;
  const robotsBefore = await robots('/rotate-pdf');
  await page.goto(BASE + '/admin/tools');
  const row = page.getByRole('row').filter({ hasText: '/rotate-pdf' });
  await confirmAction(page, 'Deactivate', { within: row });
  await expect(row.getByRole('button', { name: 'Activate', exact: true })).toBeVisible();
  expect(setting('disabledTools')).toHaveProperty(['rotate-pdf'], '');

  // Server-rendered: the HTML itself carries the message (no workspace), in the page language; still indexable.
  await expect.poll(() => html('/rotate-pdf'), { timeout: 20_000 }).toContain(MAINTENANCE);
  await expect.poll(() => html('/fr/rotate-pdf')).toContain('En maintenance — nous revenons bientôt');
  expect(await robots('/rotate-pdf')).toBe(robotsBefore);
  await visitor.goto(BASE + '/rotate-pdf');
  await expect(visitor.getByTestId('tool-maintenance')).toContainText(MAINTENANCE);
  await expect(visitor.getByRole('button', { name: /Choose (a )?files?/ })).toHaveCount(0);
  expect(await (await visitor.request.get(BASE + '/api/tool-status?slug=rotate-pdf')).json()).toMatchObject({
    disabled: '',
  });

  await confirmAction(page, 'Activate', { within: row });
  await expect(row.getByRole('button', { name: 'Deactivate', exact: true })).toBeVisible();
  expect(setting('disabledTools')).not.toHaveProperty(['rotate-pdf']);
  await expect.poll(() => html('/rotate-pdf'), { timeout: 20_000 }).not.toContain(MAINTENANCE);

  await page.goto(BASE + '/admin/audit');
  await expect(page.getByRole('cell', { name: 'setting.disabledTools', exact: true }).first()).toBeVisible();
  await visitor.context().close();
});

test('user rows suspend, block and delete; never your own row', async ({ page, browser }) => {
  test.setTimeout(150_000);
  const adminEmail = unique('admin-rows-users');
  await becomeAdmin(page, adminEmail);
  const customerEmail = unique('admin-rows-target');
  const other = await browser.newContext();
  await signUpAndSignIn(await other.newPage(), customerEmail);
  await other.close();

  // Your own row has no buttons.
  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(adminEmail)}`);
  const own = page.getByRole('row').filter({ hasText: adminEmail });
  await expect(own).toHaveCount(1);
  await expect(own.getByRole('button')).toHaveCount(0);

  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(customerEmail)}`);
  // The first table lists accounts (the Blocked emails table below may list the same address).
  const row = page.getByRole('table').first().getByRole('row').filter({ hasText: customerEmail });
  await confirmAction(page, 'Suspend', { within: row, reason: 'e2e row suspend' });
  await expect(row.getByText('Suspended', { exact: true })).toBeVisible();
  await confirmAction(page, 'Reactivate', { within: row });
  await expect(row.getByText('Active', { exact: true })).toBeVisible();

  await confirmAction(page, 'Block email', { within: row, reason: 'e2e row block' });
  await expect(row.getByRole('button', { name: 'Unblock email', exact: true })).toBeVisible();
  await expect(row.getByText('Suspended', { exact: true })).toBeVisible();

  await confirmAction(page, 'Delete account', { within: row, reason: 'e2e row delete' });
  await expect(row).toHaveCount(0);
  expect(
    sql((db) => db.prepare('SELECT COUNT(*) AS n FROM user WHERE email = ?').get(customerEmail)),
  ).toEqual({ n: 0 });

  // Lift the block (Blocked emails card) so the address leaves no trace.
  await page.goto(BASE + '/admin/users');
  const blocked = page.getByRole('row').filter({ hasText: customerEmail });
  await confirmAction(page, 'Unblock', { within: blocked });
  await expect(blocked).toHaveCount(0);

  await page.goto(BASE + '/admin/audit');
  for (const action of ['user.suspend', 'user.reactivate', 'email.block', 'user.delete'])
    await expect(page.getByRole('cell', { name: action, exact: true }).first()).toBeVisible();
});
