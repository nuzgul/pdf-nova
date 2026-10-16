import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, type Locator, type Page } from '@playwright/test';
import { totpCode } from './totp';

/** Shared helpers for the admin e2e specs (accounts on, no mail server, throwaway SQLite file). */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
export const PASSWORD = 'correct horse battery staple';
export const dbPath =
  process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${Number(process.env.PORT || 3100)}.sqlite`);

export const unique = (label: string) =>
  `e2e-admin-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

export function sql<T = void>(run: (db: DatabaseSync) => T): T {
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  try {
    return run(db);
  } finally {
    db.close();
  }
}

export const userId = (email: string) =>
  sql((db) => (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id);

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

/** Signs up a verified account, makes it an admin with `role` and turns on two-factor. Returns its id. */
export async function becomeAdmin(page: Page, email: string, role = 'SUPER_ADMIN') {
  await signUpAndSignIn(page, email);
  const id = userId(email);
  sql((db) => {
    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(id);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, ?, 'active', 0, 0)",
    ).run(id, role);
  });
  await turnOnTwoFactor(page);
  return id;
}

export const post = (page: Page, path: string, data: unknown) =>
  page.request.post(BASE + path, { data, headers: { origin: new URL(page.url()).origin } });

/** Clicks an ActionButton (optionally inside `within`, e.g. a table row) and confirms its dialog. */
export async function confirmAction(
  page: Page,
  label: string,
  options: { reason?: string; within?: Locator } = {},
) {
  await (options.within ?? page).getByRole('button', { name: label, exact: true }).first().click();
  const dialog = page.getByRole('dialog', { name: label });
  if (options.reason) await dialog.getByRole('textbox').fill(options.reason);
  await dialog.getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog).toBeHidden();
}

export function setting(key: string): unknown {
  return sql((db) => {
    const row = db.prepare('SELECT value FROM site_setting WHERE key = ?').get(key) as
      { value: string } | undefined;
    return row ? JSON.parse(row.value) : undefined;
  });
}
