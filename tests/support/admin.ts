import { expect, type Locator, type Page } from '@playwright/test';
import { BASE, makeAdmin, signUpAndSignIn, sql, turnOnTwoFactor } from './accounts';

/** Admin e2e helpers on top of the shared account helpers (tests/support/accounts.ts). */
export { BASE, PASSWORD, signUpAndSignIn, sql, unique, userId } from './accounts';

/** Signs up a verified account, makes it an admin with `role` and turns on two-factor. Returns its id. */
export async function becomeAdmin(page: Page, email: string, role = 'SUPER_ADMIN') {
  await signUpAndSignIn(page, email);
  const id = makeAdmin(email, role);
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
