import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, test, type Page } from '@playwright/test';
import { totpCode } from '../support/totp';

/**
 * Admin dashboard end to end against a production build with accounts on (throwaway AUTH_SECRET and SQLite
 * file from playwright.config.ts). Admin rows are written straight into that database, as the server-side
 * bootstrap would: there is no way to become an admin from the website itself.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
const PASSWORD = 'correct horse battery staple';
const dbPath =
  process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${Number(process.env.PORT || 3100)}.sqlite`);

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(health.accounts.canSendEmail, 'Assumes no mail server (sign in right after sign-up)');
});

const unique = (label: string) =>
  `e2e-admin-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

async function signUpAndSignIn(page: Page, email: string) {
  await page.goto(BASE + '/sign-up');
  await page.getByLabel('Name').fill('Admin Test');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
}

function sql(run: (db: DatabaseSync) => void) {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  try {
    run(db);
  } finally {
    db.close();
  }
}

const userId = (email: string) => {
  let id = '';
  sql((db) => (id = (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id));
  return id;
};

async function turnOnTwoFactor(page: Page) {
  await page.goto(BASE + '/account');
  const panel = page.getByTestId('two-factor');
  await panel.getByRole('button', { name: 'Set up two-factor sign-in' }).click();
  await panel.getByLabel('Confirm with your password').fill(PASSWORD);
  await panel.getByRole('button', { name: 'Continue' }).click();
  const secret = ((await panel.getByTestId('totp-key').textContent()) ?? '').replace(/\s+/g, '');
  await panel.getByLabel('6-digit code').fill(totpCode(secret));
  await panel.getByRole('button', { name: 'Turn on' }).click();
  await panel.getByLabel('I have saved my backup codes').check();
  await panel.getByRole('button', { name: 'Done' }).click();
  await expect(panel.getByText('On', { exact: true })).toBeVisible();
}

const post = (page: Page, path: string, data: unknown) =>
  page.request.post(BASE + path, { data, headers: { origin: new URL(page.url()).origin } });

test('guests, customers and admins without 2FA are kept out of /admin and its API', async ({
  page,
  request,
}) => {
  await page.goto(BASE + '/admin');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin$/);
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
  await expect(page.getByText('Revenue, MRR, ARR and subscriptions: configuration required')).toBeVisible();
  let total = 0;
  sql((db) => (total = (db.prepare('SELECT COUNT(*) AS n FROM user').get() as { n: number }).n));
  await expect(page.getByText('Registered', { exact: true }).locator('..')).toContainText(
    new Intl.NumberFormat('en-US').format(total),
  );
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toMatch(/noindex/);

  // Users: server-side search, then suspend with a reason → the customer is signed out and cannot sign in.
  await page.goto(BASE + `/admin/users?q=${encodeURIComponent(customerEmail)}`);
  await page.getByRole('link', { name: customerEmail }).click();
  await page.getByRole('button', { name: 'Suspend' }).click();
  await page.getByLabel('Reason (kept in the audit log)').fill('e2e test');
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
  await page.getByLabel(/Message shown to visitors/).fill('Merge is down for e2e maintenance.');
  await page.getByRole('button', { name: 'Put in maintenance' }).click();
  await expect(page.getByText('Merge is down for e2e maintenance.')).toBeVisible();
  await customer.goto(BASE + '/merge-pdf');
  await expect(
    customer.getByRole('alert').filter({ hasText: 'Merge is down for e2e maintenance.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Bring back online' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Merge is down for e2e maintenance.')).toHaveCount(0);

  // Bad values are refused by the server.
  expect((await post(page, '/api/admin/settings', { key: 'aiDailyCapPerUser', value: -5 })).status()).toBe(
    400,
  );
  expect((await post(page, '/api/admin/settings', { key: 'nope', value: 1 })).status()).toBe(400);

  // Audit log lists what happened.
  await page.goto(BASE + '/admin/audit');
  for (const action of ['user.suspend', 'user.reactivate', 'setting.disabledTools'])
    await expect(page.getByRole('cell', { name: action, exact: true }).first()).toBeVisible();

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
