import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, type Page } from '@playwright/test';
import { totpCode } from './totp';

/**
 * Account helpers for the browser tests that need accounts and admins (admin.spec.ts, support.spec.ts). They run
 * against a production build with accounts on (throwaway AUTH_SECRET and SQLite file from playwright.config.ts)
 * and no mail server; admin rows are written straight into that database, as the server-side bootstrap would.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
export const PASSWORD = 'correct horse battery staple';
export const dbPath =
  process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${Number(process.env.PORT || 3100)}.sqlite`);

/** Where the server writes support emails in the tests (E2E_MAIL_OUTBOX, playwright.config.ts). */
export const mailOutbox =
  process.env.E2E_MAIL_OUTBOX ?? join(tmpdir(), `pdfnova-e2e-mail-${Number(process.env.PORT || 3100)}`);

export const unique = (label: string) =>
  `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

export async function signUpAndSignIn(page: Page, email: string, name = 'Admin Test') {
  await page.goto(BASE + '/sign-up');
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
}

export function sql<T = void>(run: (db: DatabaseSync) => T): T {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  try {
    return run(db);
  } finally {
    db.close();
  }
}

export const userId = (email: string) => {
  let id = '';
  sql((db) => (id = (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id));
  return id;
};

/** Verified email + an active admin row with `role` (what a Super Admin would grant). */
export function makeAdmin(email: string, role = 'SUPER_ADMIN'): string {
  const id = userId(email);
  sql((db) => {
    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(id);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, ?, 'active', 0, 0)",
    ).run(id, role);
  });
  return id;
}

export async function turnOnTwoFactor(page: Page) {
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
