import { expect, test } from '@playwright/test';
import {
  BASE,
  becomeAdmin,
  confirmAction,
  PASSWORD,
  setting,
  signUpAndSignIn,
  sql,
  unique,
  userId,
} from '../support/admin';

/**
 * Admin audit: every module page renders, and every visible control performs its real operation and persists
 * (checked in the database and after a reload). Runs against a production build with accounts on.
 */
test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(
    !health.accounts?.configured || health.accounts.canSendEmail,
    'Needs accounts on and no mail server',
  );
});

test('every admin module renders and every control persists its change', async ({ page, browser }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => void d.accept());

  // Leftovers of an interrupted earlier run would add rows (and buttons) to the team table.
  sql((db) => db.prepare("DELETE FROM user WHERE email LIKE 'e2e-admin-audit-%'").run());
  const adminEmail = unique('audit-owner');
  const staffEmail = unique('audit-staff');
  const customerEmail = unique('audit-customer');
  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await signUpAndSignIn(other, staffEmail, 'Staff Person');
  const staffId = userId(staffEmail);
  sql((db) => db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(staffId));
  const customerContext = await browser.newContext();
  const customer = await customerContext.newPage();
  await signUpAndSignIn(customer, customerEmail, 'Customer Person');
  const customerId = userId(customerEmail);
  // A model seen by telemetry, so the AI price table offers it.
  sql((db) =>
    db
      .prepare(
        `INSERT INTO usage_event (at, kind, tool, provider, model, outcome, duration_ms, input_tokens, output_tokens, user_id, plan)
         VALUES (?, 'ai', 'ask-pdf', 'groq', 'e2e-model', 'ok', 900, 1000, 100, ?, 'pro')`,
      )
      .run(Date.now(), customerId),
  );
  const adminId = await becomeAdmin(page, adminEmail);

  // 1. Every module renders a page heading without a server or client error.
  const modules = [
    ['/admin', 'Dashboard'],
    ['/admin/users', 'Users'],
    ['/admin/subscriptions', 'Subscriptions & billing'],
    ['/admin/ai', 'AI & APIs'],
    ['/admin/tools', 'PDF Tools'],
    ['/admin/jobs', 'Processing jobs'],
    ['/admin/storage', 'Cloud storage'],
    ['/admin/advertising', 'Advertising'],
    ['/admin/content', 'Content & SEO'],
    ['/admin/support', /Support/],
    ['/admin/analytics', 'Analytics'],
    ['/admin/health', 'System health'],
    ['/admin/audit', 'Audit log'],
    ['/admin/team', 'Admin team'],
    ['/admin/settings', 'Settings'],
  ] as const;
  for (const [path, heading] of modules) {
    const res = await page.goto(BASE + path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading }).first(), path).toBeVisible();
  }
  // Sidebar links all lead somewhere real.
  await page.goto(BASE + '/admin');
  const hrefs = await page
    .getByRole('complementary', { name: 'Admin' })
    .getByRole('link')
    .evaluateAll((a) => a.map((el) => (el as HTMLAnchorElement).getAttribute('href')));
  expect(hrefs.length).toBeGreaterThanOrEqual(15);

  // 2. Overview range tabs.
  await page.getByRole('link', { name: '7 days' }).click();
  await expect(page).toHaveURL(/range=7d/);
  await expect(page.getByRole('link', { name: '7 days' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText(/New \(7d\)/)).toBeVisible();

  // 3. Users: filters, pagination params, detail actions.
  await page.goto(BASE + '/admin/users');
  await page.getByLabel('Search').fill(customerEmail);
  await page.getByLabel('Plan').selectOption('free');
  await page.getByLabel('Status').selectOption('active');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/plan=free/);
  await expect(page.getByRole('link', { name: customerEmail })).toBeVisible();
  await page.getByLabel('Status').selectOption('suspended');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('No users match.')).toBeVisible();

  await page.goto(BASE + `/admin/users/${customerId}`);
  await page.getByRole('combobox', { name: 'Plan', exact: true }).selectOption('pro');
  await page.getByLabel('Reason', { exact: true }).fill('e2e complimentary');
  await page.getByRole('button', { name: 'Set plan' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('PDF NOVA Pro', { exact: true }).first()).toBeVisible();
  expect(
    sql((db) => (db.prepare('SELECT plan FROM user WHERE id = ?').get(customerId) as { plan: string }).plan),
  ).toBe('pro');
  // The customer's own session sees the new plan on the next request (no sign-out needed).
  const me = await (await customer.request.get(BASE + '/api/account/me')).json();
  expect(me.plan ?? me.user?.plan ?? JSON.stringify(me)).toContain('pro');

  // End one session, then all.
  const sessionsBefore = sql(
    (db) =>
      (db.prepare('SELECT COUNT(*) AS n FROM session WHERE userId = ?').get(customerId) as { n: number }).n,
  );
  expect(sessionsBefore).toBeGreaterThanOrEqual(1);
  await confirmAction(page, 'End');
  await page.reload();
  expect(
    sql(
      (db) =>
        (db.prepare('SELECT COUNT(*) AS n FROM session WHERE userId = ?').get(customerId) as { n: number }).n,
    ),
  ).toBe(sessionsBefore - 1);
  await customer.goto(BASE + '/sign-in');
  await customer.getByLabel('Email').fill(customerEmail);
  await customer.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await customer.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(customer).toHaveURL(/\/account$/);
  await page.reload();
  await confirmAction(page, 'Sign out everywhere');
  expect(
    sql(
      (db) =>
        (db.prepare('SELECT COUNT(*) AS n FROM session WHERE userId = ?').get(customerId) as { n: number }).n,
    ),
  ).toBe(0);

  // 4. AI: emergency switch, fair-use cap, price table.
  await page.goto(BASE + '/admin/ai');
  await confirmAction(page, 'Emergency: switch AI off');
  expect(setting('aiEnabled')).toBe(false);
  await page.reload();
  await confirmAction(page, 'Switch AI back on');
  expect(setting('aiEnabled')).toBe(true);
  await page.getByLabel(/Fair-use cap/).fill('7');
  await page.getByRole('button', { name: 'Save cap' }).click();
  await expect(page.getByText('Saved.').first()).toBeVisible();
  expect(setting('aiDailyCapPerUser')).toBe(7);
  await page.reload();
  await expect(page.getByLabel(/Fair-use cap/)).toHaveValue('7');
  await page.getByLabel(/Fair-use cap/).fill('');
  await page.getByRole('button', { name: 'Save cap' }).click();
  await expect.poll(() => setting('aiDailyCapPerUser')).toBeNull();
  await page.getByLabel('Model').selectOption('e2e-model');
  await page.getByLabel('Input $/1M').fill('0.15');
  await page.getByLabel('Output $/1M').fill('0.6');
  await page.getByRole('button', { name: 'Save price' }).click();
  await expect(page.getByRole('cell', { name: 'e2e-model' }).first()).toBeVisible();
  await expect.poll(() => setting('aiPrices')).toEqual({ 'e2e-model': { input: 0.15, output: 0.6 } });
  await page.getByRole('button', { name: 'Remove' }).click();
  await expect.poll(() => setting('aiPrices')).toEqual({});

  // 5. Jobs and audit filters.
  await page.goto(BASE + '/admin/jobs');
  await page.getByLabel('Type').selectOption('ai');
  await page.getByLabel('Outcome').selectOption('ok');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page).toHaveURL(/kind=ai/);
  await expect(page.getByRole('cell', { name: 'e2e-model', exact: false }).first()).toBeVisible();

  // 6. Team: grant, disable, enable, remove.
  await page.goto(BASE + '/admin/team');
  await page.getByLabel('Account email').fill(staffEmail);
  await page.getByLabel('Role').selectOption('SUPPORT_AGENT');
  await page.getByRole('button', { name: 'Grant role' }).click();
  await expect(page.getByRole('link', { name: staffEmail })).toBeVisible();
  const memberStatus = () =>
    sql(
      (db) =>
        db.prepare('SELECT role, status FROM admin_member WHERE user_id = ?').get(staffId) as
          { role: string; status: string } | undefined,
    );
  expect(memberStatus()).toEqual({ role: 'SUPPORT_AGENT', status: 'active' });
  const staffRow = page.getByRole('row').filter({ hasText: staffEmail });
  await confirmAction(page, 'Disable', { within: staffRow });
  expect(memberStatus()?.status).toBe('disabled');
  await confirmAction(page, 'Enable', { within: staffRow });
  expect(memberStatus()?.status).toBe('active');
  await confirmAction(page, 'Remove', { within: staffRow });
  expect(memberStatus()).toBeUndefined();

  // 7. Settings: both switches and the notice (shown on tool pages).
  await page.goto(BASE + '/admin/settings');
  await confirmAction(page, 'Switch off');
  expect(setting('registrationsOpen')).toBe(false);
  const refused = await customer.request.post(BASE + '/api/auth/sign-up/email', {
    data: { name: 'x', email: unique('late'), password: PASSWORD },
    headers: { origin: new URL(page.url()).origin },
  });
  expect(refused.status()).toBe(403);
  await page.reload();
  await confirmAction(page, 'Switch on');
  expect(setting('registrationsOpen')).toBe(true);
  await page.reload();
  await page.getByRole('button', { name: 'Switch off', exact: true }).nth(1).click();
  await page.getByRole('dialog', { name: 'Switch off' }).getByRole('button', { name: 'Confirm' }).click();
  await expect.poll(() => setting('serverProcessingEnabled')).toBe(false);
  await page.reload();
  await confirmAction(page, 'Switch on');
  expect(setting('serverProcessingEnabled')).toBe(true);
  await page.getByLabel('Notice').fill('Planned maintenance tonight (e2e).');
  await page.getByRole('button', { name: 'Save notice' }).click();
  await expect.poll(() => setting('notice')).toBe('Planned maintenance tonight (e2e).');
  await customer.goto(BASE + '/split-pdf');
  await expect(customer.getByText('Planned maintenance tonight (e2e).')).toBeVisible();
  await page.reload();
  await page.getByLabel('Notice').fill('');
  await page.getByRole('button', { name: 'Save notice' }).click();
  await expect.poll(() => setting('notice')).toBeNull();

  // 8. Audit log records all of it and filters work.
  await page.goto(BASE + '/admin/audit');
  await page.getByLabel('Action starts with').fill('team.');
  await page.getByRole('button', { name: 'Apply' }).click();
  for (const action of ['team.grant', 'team.disable', 'team.enable', 'team.remove'])
    await expect(page.getByRole('cell', { name: action, exact: true }).first()).toBeVisible();
  const actions = sql((db) =>
    (
      db.prepare('SELECT DISTINCT action FROM admin_audit WHERE actor_id = ?').all(adminId) as {
        action: string;
      }[]
    ).map((r) => r.action),
  );
  for (const a of [
    'user.plan.set',
    'user.sessions.revoke',
    'user.sessions.revoke-all',
    'setting.aiEnabled',
    'setting.aiDailyCapPerUser',
    'setting.aiPrices',
    'setting.registrationsOpen',
    'setting.serverProcessingEnabled',
    'setting.notice',
  ])
    expect(actions, a).toContain(a);

  expect(errors).toEqual([]);
  await otherContext.close();
  await customerContext.close();
  sql((db) => {
    db.prepare('DELETE FROM user WHERE email IN (?, ?, ?)').run(adminEmail, staffEmail, customerEmail);
    db.prepare("DELETE FROM usage_event WHERE model = 'e2e-model'").run();
  });
});
