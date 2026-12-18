import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  BASE,
  dbPath,
  PASSWORD,
  signUpAndSignIn,
  sql,
  turnOnTwoFactor,
  unique as uniqueEmail,
  userId,
} from '../support/accounts';

/**
 * Admin dashboard end to end against a production build with accounts on (throwaway AUTH_SECRET and SQLite
 * file from playwright.config.ts). Admin rows are written straight into that database, as the server-side
 * bootstrap would: there is no way to become an admin from the website itself.
 */
const unique = (label: string) => uniqueEmail(`admin-${label}`);

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(health.accounts.canSendEmail, 'Assumes no mail server (sign in right after sign-up)');
});

const post = (page: Page, path: string, data: unknown) =>
  page.request.post(BASE + path, { data, headers: { origin: new URL(page.url()).origin } });

test('guests, customers and admins without 2FA are kept out of /admin and its API', async ({
  page,
  request,
}) => {
  await page.goto(BASE + '/admin');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin$/);
  // The admin follows the site language: French/Arabic sign-in, back to the same-language admin.
  await page.goto(BASE + '/fr/admin/users');
  await expect(page).toHaveURL(/\/fr\/sign-in\?next=%2Ffr%2Fadmin$/);
  await page.goto(BASE + '/ar/admin');
  await expect(page).toHaveURL(/\/ar\/sign-in\?next=%2Far%2Fadmin$/);
  // Languages without an admin translation go to the English admin (query kept).
  const de = await request.get(BASE + '/de/admin/users?q=x', { maxRedirects: 0 });
  expect(de.status()).toBe(307);
  const target = new URL(de.headers().location, 'http://localhost');
  expect(target.pathname + target.search).toMatch(/\/admin\/users\?q=x$/);
  expect((await request.post(BASE + '/api/admin/settings', { data: {} })).status()).toBe(403); // no Origin
  const origin = new URL(page.url()).origin;
  expect(
    (
      await request.post(BASE + '/api/admin/settings', {
        data: { key: 'aiEnabled', value: false },
        headers: { origin },
      })
    ).status(),
  ).toBe(401);

  const email = unique('customer');
  await signUpAndSignIn(page, email);
  await page.goto(BASE + '/admin');
  await expect(page.getByText('Access denied')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Admin' })).toHaveCount(0);
  expect((await post(page, '/api/admin/settings', { key: 'aiEnabled', value: false })).status()).toBe(403);
  // Even a forged role on a customer account in the browser changes nothing: roles live on the server only.
  await page.evaluate(() => localStorage.setItem('role', 'SUPER_ADMIN'));
  await page.goto(BASE + '/admin/users');
  await expect(page.getByText('Access denied')).toBeVisible();

  // An admin row without two-factor sign-in is not enough.
  const id = userId(email);
  sql((db) => {
    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(id);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPER_ADMIN', 'active', 0, 0)",
    ).run(id);
  });
  await page.goto(BASE + '/admin');
  await expect(page.getByText('Two-factor sign-in required')).toBeVisible();
  expect((await post(page, '/api/admin/settings', { key: 'aiEnabled', value: false })).status()).toBe(403);
  sql((db) => db.prepare('DELETE FROM user WHERE id = ?').run(id));
});

test('a Super Admin with 2FA manages users, tools and settings; every change is audited; roles are enforced', async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  test.skip(!existsSync(dbPath), 'The account database of this server is not reachable from the test');
  const adminEmail = unique('owner');
  const customerEmail = unique('target');

  // A customer with a live session in another browser.
  const other = await browser.newContext();
  const customer = await other.newPage();
  await signUpAndSignIn(customer, customerEmail);

  await signUpAndSignIn(page, adminEmail);
  const adminId = userId(adminEmail);
  sql((db) => {
    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(adminId);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPER_ADMIN', 'active', 0, 0)",
    ).run(adminId);
  });
  await turnOnTwoFactor(page);

  // Overview: real counts from the database.
  await page.goto(BASE + '/admin');
  await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible();
  await expect(page.getByText('MRR', { exact: true })).toBeVisible();
  let total = 0;
  sql((db) => (total = (db.prepare('SELECT COUNT(*) AS n FROM user').get() as { n: number }).n));
  await expect(page.getByText('Registered', { exact: true }).locator('..')).toContainText(
    new Intl.NumberFormat('en-US').format(total),
  );
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toMatch(/noindex/);

  // French and Arabic (right-to-left) admin; the header switch keeps the page and its query string.
  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(customerEmail)}`);
  await page.getByRole('button', { name: /English/ }).click();
  await page.getByRole('link', { name: 'Français' }).click();
  await page.waitForURL(/\/fr\/admin\/users\?/);
  expect(new URL(page.url()).searchParams.get('q')).toBe(customerEmail);
  await expect(page.getByRole('heading', { level: 1, name: 'Utilisateurs' })).toBeVisible();
  await expect(page.getByRole('link', { name: customerEmail })).toHaveAttribute(
    'href',
    /\/fr\/admin\/users\//,
  );
  await page.goto(BASE + '/ar/admin');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1, name: 'لوحة التحكم' })).toBeVisible();
  for (const path of ['/ar/admin', '/ar/admin/analytics', '/fr/admin/content']) {
    await page.goto(BASE + path);
    // No horizontal page scroll (phones included): wide tables scroll inside their card.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBeLessThanOrEqual(1);
  }

  // Users: server-side search, then suspend with a reason → the customer is signed out and cannot sign in.
  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(customerEmail)}`);
  await page.getByRole('link', { name: customerEmail }).click();
  // The list rows have the same buttons: wait for the user page.
  await page.waitForURL(/\/admin\/users\/[^/?]+$/);
  await page.getByRole('button', { name: 'Suspend' }).click();
  const reasonBox = page.getByRole('dialog').getByRole('textbox', { name: 'Reason (kept in the audit log)' });
  await reasonBox.fill('e2e test');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('button', { name: 'Reactivate' })).toBeVisible();
  await customer.goto(BASE + '/account');
  await expect(customer).toHaveURL(/\/sign-in/);
  await customer.getByLabel('Email').fill(customerEmail);
  await customer.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await customer.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(customer).toHaveURL(/\/sign-in/);
  await page.getByRole('button', { name: 'Reactivate' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByRole('button', { name: 'Suspend' })).toBeVisible();

  // Tool maintenance shows on the public tool page, then goes away again.
  await page.goto(BASE + '/admin/tools');
  page.once('dialog', (d) => void d.accept());
  await page.getByLabel('Tool').selectOption('merge-pdf');
  await page.getByLabel(/Note for visitors/).fill('Merge is down for e2e maintenance.');
  await page.getByRole('button', { name: 'Put in maintenance' }).click();
  await expect(page.getByText('Merge is down for e2e maintenance.')).toBeVisible();
  await customer.goto(BASE + '/merge-pdf');
  await expect(
    customer.getByRole('alert').filter({ hasText: 'Merge is down for e2e maintenance.' }),
  ).toBeVisible();
  await page
    .getByRole('listitem')
    .filter({ hasText: '/merge-pdf' })
    .getByRole('button', { name: 'Bring back online' })
    .click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Merge is down for e2e maintenance.')).toHaveCount(0);

  // Bad values are refused by the server.
  expect((await post(page, '/api/admin/settings', { key: 'aiDailyCapPerUser', value: -5 })).status()).toBe(
    400,
  );
  expect((await post(page, '/api/admin/settings', { key: 'nope', value: 1 })).status()).toBe(400);

  // Block the customer's email (account suspended, sign-up refused), then delete the account for good.
  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(customerEmail)}`);
  await page.getByRole('link', { name: customerEmail }).click();
  // The list rows have the same buttons: wait for the user page.
  await page.waitForURL(/\/admin\/users\/[^/?]+$/);
  await page.getByRole('button', { name: 'Block email' }).click();
  await reasonBox.fill('e2e block');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Email blocked', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reactivate' })).toBeVisible();
  expect(
    (
      await customer.request.post(BASE + '/api/auth/sign-up/email', {
        data: { name: 'Again', email: customerEmail.toUpperCase(), password: PASSWORD },
        headers: { origin: new URL(customer.url()).origin },
      })
    ).status(),
  ).toBe(403);
  await page.getByRole('button', { name: 'Delete account' }).click();
  await reasonBox.fill('e2e delete');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.waitForURL(/\/admin\/users$/);
  sql((db) =>
    expect(db.prepare('SELECT COUNT(*) AS n FROM user WHERE email = ?').get(customerEmail)).toEqual({ n: 0 }),
  );
  // The block outlives the account until it is lifted on the Users page.
  await page.goto(BASE + '/admin/users');
  const blockedRow = page.getByRole('row').filter({ hasText: customerEmail });
  await blockedRow.getByRole('button', { name: 'Unblock' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(blockedRow).toHaveCount(0);

  // Audit log lists what happened.
  await page.goto(BASE + '/admin/audit');
  for (const action of [
    'user.suspend',
    'user.reactivate',
    'setting.disabledTools',
    'email.block',
    'user.delete',
    'email.unblock',
  ])
    await expect(page.getByRole('cell', { name: action, exact: true }).first()).toBeVisible();

  // Security page: counters and the privacy note, in the admin's role as Super Admin.
  await page.goto(BASE + '/admin/security');
  await expect(page.getByRole('heading', { name: 'Security', level: 1 })).toBeVisible();
  await expect(page.getByText('Counts only: no IP addresses')).toBeVisible();

  // A read-only analyst (role changed on the server) loses write access everywhere, and the refusal is audited.
  sql((db) =>
    db.prepare("UPDATE admin_member SET role = 'READ_ONLY_ANALYST' WHERE user_id = ?").run(adminId),
  );
  await page.goto(BASE + '/admin/settings');
  await expect(page.getByText('No access')).toBeVisible();
  await page.goto(BASE + '/admin/users');
  await expect(page.getByText('No access')).toBeVisible();
  expect((await post(page, '/api/admin/settings', { key: 'notice', value: 'hi' })).status()).toBe(403);
  expect(
    (
      await post(page, '/api/admin/team', { action: 'grant', email: adminEmail, role: 'SUPER_ADMIN' })
    ).status(),
  ).toBe(403);
  let denied = 0;
  sql(
    (db) =>
      (denied = (
        db
          .prepare("SELECT COUNT(*) AS n FROM admin_audit WHERE actor_id = ? AND result = 'denied'")
          .get(adminId) as {
          n: number;
        }
      ).n),
  );
  expect(denied).toBeGreaterThanOrEqual(2);

  // Removing the admin row takes effect on the next request.
  sql((db) => db.prepare('DELETE FROM admin_member WHERE user_id = ?').run(adminId));
  await page.goto(BASE + '/admin');
  await expect(page.getByText('Access denied')).toBeVisible();

  await other.close();
  sql((db) => {
    db.prepare('DELETE FROM user WHERE email IN (?, ?)').run(adminEmail, customerEmail);
  });
});
