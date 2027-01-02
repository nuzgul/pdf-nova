import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { totpCode } from '../support/totp';

/**
 * Accounts end to end against a production build. Needs the server to run with AUTH_SECRET (the
 * Playwright config sets a throwaway one with its own SQLite file); skips when accounts are off.
 * Social providers cannot be exercised without real OAuth credentials: this spec checks that their
 * buttons only exist when the server says they are configured.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? '';
const PASSWORD = 'correct horse battery staple';

let providers: string[] = [];
let canSendEmail = false;

test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server (no AUTH_SECRET)');
  providers = health.accounts.providers;
  canSendEmail = health.accounts.canSendEmail;
  test.skip(canSendEmail, 'These tests assume no mail server (the person signs in right after sign-up)');
});

function uniqueEmail(label: string) {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
}

/** On the home page of the deployment (the domain root, or the folder it lives in). */
const expectHome = (page: Page) => expect(page).toHaveURL((url) => url.pathname.replace(/\/$/, '') === BASE);

const accountMenu = (page: Page) => page.getByRole('button', { name: /^Account menu/ });

async function signUp(page: Page, name: string, email: string, password = PASSWORD) {
  await page.goto(BASE + '/sign-up');
  await page.getByLabel('Name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();
}

/** Sign-up never signs anyone in (it answers the same for new and existing addresses): sign in next. */
async function signUpAndSignIn(page: Page, name: string, email: string, password = PASSWORD) {
  await signUp(page, name, email, password);
  await expect(page.getByText(`Now sign in with ${email}`)).toBeVisible();
  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

async function signIn(page: Page, email: string, password = PASSWORD, path = '/sign-in') {
  await page.goto(BASE + path);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

/** Console errors from the page, including Content-Security-Policy violations. */
function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  return problems;
}

async function newPage(browser: Browser) {
  const context = await browser.newContext();
  return { context, page: await context.newPage() };
}

test('the header menu offers sign in, create account and guest use while signed out', async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto(BASE + '/');
  const menu = accountMenu(page);
  await expect(menu).toBeVisible();
  await expect(menu).toHaveAttribute('aria-haspopup', 'menu');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');

  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  const items = page.getByRole('menu', { name: 'Account' }).getByRole('menuitem');
  // The dashboard (workspace home) works without an account: it moved here from the public header.
  await expect(items).toHaveText(['Sign in', 'Create account', 'Dashboard', 'Continue as guest']);

  // Escape closes the menu and returns focus to the button.
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();

  // Continue as guest closes it too, and the free tools stay available without an account.
  await menu.click();
  await page.getByRole('menuitem', { name: 'Continue as guest' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.goto(BASE + '/merge-pdf');
  await expect(page.getByRole('heading', { level: 1, name: /Merge PDF/ })).toBeVisible();
  expect(problems.filter((p) => /Content Security Policy|Refused to/i.test(p))).toEqual([]);
});

test('social sign-in buttons exist only for providers the server has configured', async ({ page }) => {
  for (const path of ['/sign-in', '/sign-up']) {
    await page.goto(BASE + path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const [id, label] of [
      ['google', 'Google'],
      ['microsoft', 'Microsoft'],
      ['apple', 'Apple'],
      ['facebook', 'Facebook'],
    ] as const) {
      const button = page.getByRole('button', { name: new RegExp(`(Continue|Sign up) with ${label}`) });
      await expect(button, `${label} on ${path}`).toHaveCount(providers.includes(id) ? 1 : 0);
    }
  }
});

test('sign up, view the account, sign out, sign in, rename, delete — then the account is gone', async ({
  page,
  context,
  baseURL,
}) => {
  const problems = watchConsole(page);
  const email = uniqueEmail('life');

  // Sign up creates the account but signs nobody in: it asks the person to sign in, with no session yet.
  await signUp(page, 'Ada Lovelace', email);
  await expect(page.getByText(`Now sign in with ${email}`)).toBeVisible();
  await expect(page).toHaveURL(/\/sign-up$/);
  expect((await context.cookies()).find((c) => c.name.endsWith('pdfnova.session_token'))).toBeUndefined();
  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Your account' })).toBeVisible();
  const profile = page.locator('#profile');
  await expect(profile.getByLabel('Name')).toHaveValue('Ada Lovelace');
  await expect(profile.getByText(email)).toBeVisible();
  await expect(profile.getByText('Not verified')).toBeVisible(); // no mail server: honest about it
  await expect(page.locator('#plan')).toContainText('Free Forever');
  await expect(page.locator('#plan')).toContainText('No subscription — payments are not enabled yet.');
  for (const id of ['storage', 'billing']) {
    await expect(page.locator(`#${id}`)).toContainText('Not available yet');
  }
  // Cloud drives: the configured drives, or an honest "not set up" (tests/e2e/cloud-drives.spec.ts covers both).
  await expect(page.locator('#cloud-drives')).toContainText(
    /No cloud drive is set up on this site yet\.|Connect/,
  );
  await expect(page.locator('#security')).toContainText('Two-factor sign-in');

  // The session list shows this device only.
  const sessions = page.locator('#sessions');
  await expect(sessions.getByText('This device')).toBeVisible();
  await expect(sessions.getByRole('listitem')).toHaveCount(1);

  // The session cookie is HttpOnly, SameSite=Lax and limited to the site's folder; scripts cannot read it.
  const cookies = await context.cookies();
  const session = cookies.find((c) => c.name.endsWith('pdfnova.session_token'));
  expect(session).toBeDefined();
  expect(session).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: BASE || '/' });
  expect(await page.evaluate(() => document.cookie)).not.toContain('session_token');
  expect(baseURL!.startsWith('https:') ? session!.secure : true).toBe(true);

  // The header shows who is signed in.
  await accountMenu(page).click();
  const menu = page.getByRole('menu', { name: 'Account' });
  await expect(menu).toContainText('Ada Lovelace');
  await expect(menu).toContainText(email);
  await expect(menu.getByRole('menuitem')).toHaveText([
    'Dashboard',
    'Account',
    'Billing & subscription',
    'Sign out',
  ]);

  // Sign out, then the account page asks for a sign-in again.
  await menu.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);

  // A wrong password gets the same generic answer as an unknown email.
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('not the right password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');
  await page.getByLabel('Email').fill(uniqueEmail('nobody'));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');

  // The right password returns to where the person was going.
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);

  // Change the name; it survives a reload and shows in the header.
  await page.locator('#profile').getByLabel('Name').fill('Ada King');
  await page.getByRole('button', { name: 'Save name' }).click();
  await expect(page.locator('#profile').getByText('Saved.')).toBeVisible();
  await page.reload();
  await expect(page.locator('#profile').getByLabel('Name')).toHaveValue('Ada King');
  await expect(accountMenu(page)).toHaveAccessibleName('Account menu for Ada King');

  // Deleting needs the right password.
  await page.getByRole('button', { name: 'Delete my account…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this account?' });
  await expect(dialog.getByLabel('Authenticator or backup code')).toHaveCount(0); // no two-factor: no code asked
  await dialog.getByLabel('Confirm with your password').fill('wrong password here');
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('That password is not correct.');
  await dialog.getByLabel('Confirm with your password').fill(PASSWORD);
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
  await page.waitForLoadState('load');

  // The account is gone: signing in fails with the same generic message.
  await signIn(page, email);
  await expect(page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');
  await page.goto(BASE + '/account');
  await expect(page).toHaveURL(/\/sign-in/);

  expect(problems.filter((p) => /Content Security Policy|Refused to|hydrat/i.test(p))).toEqual([]);
});

test('sessions: a second device appears in the list and can be signed out from the first', async ({
  page,
  browser,
}) => {
  const email = uniqueEmail('sessions');
  await signUpAndSignIn(page, 'Grace Hopper', email);
  await expect(page).toHaveURL(/\/account$/);

  const second = await newPage(browser);
  try {
    await signIn(second.page, email);
    await expect(second.page).toHaveURL(/\/account$/);

    await page.reload();
    const sessions = page.locator('#sessions');
    await expect(sessions.getByRole('listitem')).toHaveCount(2);
    await expect(sessions.getByText('This device')).toHaveCount(1);

    // Sign the other one out from here. The list never contains a token, only ids and device names.
    const html = await sessions.innerHTML();
    expect(html).not.toMatch(/token/i);
    await sessions.getByRole('button', { name: /^Sign out (?!all)/ }).click();
    await expect(sessions.getByRole('listitem')).toHaveCount(1);

    // The second device lost its session on the server, not just in its page.
    await second.page.reload();
    await expect(second.page).toHaveURL(/\/sign-in/);

    // Sign in again, then use "sign out all other devices".
    await signIn(second.page, email);
    await expect(second.page).toHaveURL(/\/account$/);
    await page.reload();
    await expect(sessions.getByRole('listitem')).toHaveCount(2);
    await page.getByRole('button', { name: 'Sign out all other devices' }).click();
    await expect(sessions.getByRole('listitem')).toHaveCount(1);
    await second.page.reload();
    await expect(second.page).toHaveURL(/\/sign-in/);
  } finally {
    await second.context.close();
  }

  // Clean up the account.
  await page.getByRole('button', { name: 'Delete my account…' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Confirm with your password').fill(PASSWORD);
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
});

test('signing up with an address that already has an account looks exactly like a new sign-up', async ({
  page,
  request,
}) => {
  const email = uniqueEmail('twice');
  await signUpAndSignIn(page, 'First Person', email);
  await expect(page).toHaveURL(/\/account$/);
  await expect(accountMenu(page)).toHaveAccessibleName('Account menu for First Person'); // the menu knows who is in
  await accountMenu(page).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);

  // The page gives the same answer (and nothing about the address existing).
  await signUp(page, 'Someone Else', email, 'a different long passphrase');
  await expect(page.getByText(`Now sign in with ${email}`)).toBeVisible();
  await expect(page.locator('#main [role="alert"]')).toHaveCount(0);
  await expect(page.getByText(/already exists/i)).toHaveCount(0);

  // The API answers 200 with no token, for a new address and for an existing one alike.
  const json = { name: 'X', password: 'a different long passphrase' };
  const origin = new URL(page.url()).origin;
  const post = (address: string) =>
    request.post(`${BASE}/api/auth/sign-up/email`, {
      data: { ...json, email: address },
      headers: { origin },
    });
  const fresh = await post(uniqueEmail('twice-fresh'));
  const duplicate = await post(email);
  expect(fresh.status()).toBe(200);
  expect(duplicate.status()).toBe(200);
  expect((await fresh.json()).token).toBeNull();
  expect((await duplicate.json()).token).toBeNull();

  // The original owner is unaffected: the old password still works, the new one does not.
  await signIn(page, email, 'a different long passphrase');
  await expect(page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');
  await signIn(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('button', { name: 'Delete my account…' }).click();
  await page.getByRole('dialog').getByLabel('Confirm with your password').fill(PASSWORD);
  await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
});

test('weak passwords are refused with a reason', async ({ page }) => {
  await signUp(page, 'Weak Pass', uniqueEmail('weak'), 'password123');
  await expect(page.locator('#main [role="alert"]')).toContainText('too common');
  await expect(page).toHaveURL(/\/sign-up$/);
});

test('the next parameter cannot send people to another site', async ({ page, baseURL }) => {
  const email = uniqueEmail('redirect');
  await signUpAndSignIn(page, 'Redirect Test', email);
  await expect(page).toHaveURL(/\/account$/);
  await accountMenu(page).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);

  for (const evil of ['https://evil.example/', '//evil.example', '/\\evil.example', 'javascript:alert(1)']) {
    await signIn(page, email, PASSWORD, `/sign-in?next=${encodeURIComponent(evil)}`);
    await expect(page).toHaveURL(/\/account$/);
    expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
    await accountMenu(page).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/sign-in/);
  }

  // A same-site path is honoured.
  await signIn(page, email, PASSWORD, `/sign-in?next=${encodeURIComponent('/pricing')}`);
  await expect(page).toHaveURL(/\/pricing$/);
  await page.goto(BASE + '/account');
  await page.getByRole('button', { name: 'Delete my account…' }).click();
  await page.getByRole('dialog').getByLabel('Confirm with your password').fill(PASSWORD);
  await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
});

test('token-carrying endpoints are closed and /api/account/me never exposes a token', async ({
  page,
  request,
}) => {
  for (const path of ['/api/auth/get-session', '/api/auth/list-sessions', '/api/auth/get-access-token']) {
    expect((await request.get(`${BASE}${path}`)).status(), path).toBe(404);
  }
  const anonymous = await request.get(`${BASE}/api/account/me`);
  expect(await anonymous.json()).toEqual({
    configured: true,
    user: null,
    plan: process.env.ANONYMOUS_PLAN?.trim() || 'free',
  });

  const email = uniqueEmail('me');
  await signUpAndSignIn(page, 'Me Test', email);
  await expect(page).toHaveURL(/\/account$/);
  const response = await page.request.get(`${BASE}/api/account/me`);
  const body = await response.json();
  expect(body).toEqual({
    configured: true,
    user: { name: 'Me Test', email },
    plan: process.env.ANONYMOUS_PLAN?.trim() || 'free',
    preferences: { locale: 'en', theme: null }, // the language it signed up in
    aiAllowance: null, // Free plan: no AI allowance
  });
  expect(JSON.stringify(body)).not.toMatch(/token/i);
  expect(response.headers()['cache-control']).toContain('no-store');

  const list = await (await page.request.get(`${BASE}/api/account/sessions`)).json();
  expect(JSON.stringify(list)).not.toMatch(/token/i);

  // A cross-site request without the site's Origin cannot change sessions.
  const forged = await page.request.delete(`${BASE}/api/account/sessions`, {
    headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
    data: { id: 'whatever' },
  });
  expect(forged.status()).toBe(403);
  const missing = await page.request.delete(`${BASE}/api/account/sessions`, {
    headers: { 'content-type': 'application/json' },
    data: { id: 'whatever' },
  });
  expect(missing.status()).toBe(403);

  // Without a session the account routes answer 401.
  expect((await request.get(`${BASE}/api/account/sessions`)).status()).toBe(401);
  expect((await request.get(`${BASE}/api/account/session-limit`)).status()).toBe(401);

  await page.getByRole('button', { name: 'Delete my account…' }).click();
  await page.getByRole('dialog').getByLabel('Confirm with your password').fill(PASSWORD);
  await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
});

test('password reset says it is not available when the site cannot send email', async ({ page }) => {
  await page.goto(BASE + '/forgot-password');
  await expect(page.getByRole('heading', { level: 1, name: 'Reset password' })).toBeVisible();
  await expect(page.getByText(/not available yet/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send reset link' })).toHaveCount(0);
  await page.goto(BASE + '/reset-password?token=abc');
  await expect(page.getByText(/not available yet/i)).toBeVisible();
});

test('account pages are noindex and keep the page chrome on small phones without sideways scroll', async ({
  page,
  request,
}) => {
  for (const path of ['/sign-in', '/sign-up', '/forgot-password', '/account']) {
    const html = await (await request.get(`${BASE}${path}`)).text();
    expect(html, path).toMatch(/<meta name="robots" content="[^"]*noindex/);
  }
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ['/sign-in', '/sign-up']) {
    await page.goto(BASE + path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('Enterprise: the 5th sign-in is refused on the server until one session is signed out', async ({
  page,
  browser,
}) => {
  // Nobody can buy Enterprise yet, so the plan is set directly in the test database.
  const dbPath =
    process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${Number(process.env.PORT || 3100)}.sqlite`);
  test.skip(!existsSync(dbPath), 'The account database of this server is not reachable from the test');
  const email = uniqueEmail('limit');
  const others: Awaited<ReturnType<typeof newPage>>[] = [];
  try {
    await signUpAndSignIn(page, 'Limit Test', email);
    await expect(page).toHaveURL(/\/account$/);
    const db = new DatabaseSync(dbPath);
    db.prepare('UPDATE user SET plan = ? WHERE email = ?').run('enterprise', email);
    db.close();

    // Sessions 2 to 4, each from its own browser profile.
    for (let i = 0; i < 3; i++) {
      const device = await newPage(browser);
      others.push(device);
      await signIn(device.page, email);
      await expect(device.page).toHaveURL(/\/account$/);
    }
    await page.reload();
    await expect(page.locator('#plan')).toContainText('Enterprise');
    await expect(page.locator('#plan')).toContainText('Up to 4 devices');
    await expect(page.locator('#sessions').getByRole('listitem')).toHaveCount(4);

    // The 5th is refused by the server, with the owner's wording and a way out.
    const fifth = await newPage(browser);
    others.push(fifth);
    await signIn(fifth.page, email);
    await expect(fifth.page.locator('#main [role="alert"]').first()).toHaveText(
      'You already have 4 active sessions.',
    );
    await expect(fifth.page).toHaveURL(/\/sign-in/);
    const panel = fifth.page.getByRole('region', { name: /You already have 4 active sessions/ });
    await expect(panel.getByRole('listitem')).toHaveCount(4);
    expect(await panel.innerHTML()).not.toMatch(/token/i);
    const cookies = await fifth.context.cookies();
    expect(cookies.find((c) => c.name.includes('session_token'))).toBeUndefined(); // no session was created

    await panel
      .getByRole('button', { name: /^Sign out/ })
      .first()
      .click();
    await expect(fifth.page.getByText('Signed out. Now sign in again.')).toBeVisible();
    await fifth.page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(fifth.page).toHaveURL(/\/account$/);

    // Exactly four are active again (one was removed, one was added).
    await fifth.page.reload();
    await expect(fifth.page.locator('#sessions').getByRole('listitem')).toHaveCount(4);
  } finally {
    for (const device of others) await device.context.close();
    const db = new DatabaseSync(dbPath);
    db.exec('PRAGMA foreign_keys = ON');
    db.prepare('DELETE FROM user WHERE email = ?').run(email); // cascades to sessions and accounts
    db.close();
  }
});

test('a social sign-in refused by the session limit shows the same message and asks to sign in again', async ({
  page,
}) => {
  await page.goto(BASE + '/sign-in?error=SESSION_LIMIT_REACHED');
  await expect(page.locator('#main [role="alert"]').first()).toHaveText(
    'You already have 4 active sessions.',
  );
  // Without the short-lived proof cookie there is nothing to list; it says so instead of showing other people's data.
  await expect(page.getByText('This step expired. Please sign in again.')).toBeVisible();
  await expect(page.getByRole('region', { name: /active sessions/ }).getByRole('listitem')).toHaveCount(0);
});

/** The account database of the server under test (a throwaway file), or null when the test cannot reach it. */
function accountDatabasePath() {
  const path =
    process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${Number(process.env.PORT || 3100)}.sqlite`);
  return existsSync(path) ? path : null;
}

async function deleteAccount(page: Page, password = PASSWORD) {
  await page.goto(BASE + '/account');
  await page.getByRole('button', { name: 'Delete my account…' }).click();
  await page.getByRole('dialog').getByLabel('Confirm with your password').fill(password);
  await page.getByRole('dialog').getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
}

test('two-factor: set up with a QR code, sign in with a code and with a backup code, make new codes, turn it off', async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  const problems = watchConsole(page);
  const hosts = new Set<string>();
  page.on('request', (request) => {
    if (/^https?:/.test(request.url())) hosts.add(new URL(request.url()).hostname);
  });
  const email = uniqueEmail('2fa');
  await signUpAndSignIn(page, 'Two Factor', email);
  await expect(page).toHaveURL(/\/account$/);

  // Set-up needs the password, then shows a QR code (drawn in the browser) and a key for manual entry.
  const panel = page.getByTestId('two-factor');
  await expect(panel).toContainText('Off');
  await expect(page.locator('#security')).not.toContainText('Not available yet');
  await panel.getByRole('button', { name: 'Set up two-factor sign-in' }).click();
  await panel.getByLabel('Confirm with your password').fill('wrong password here');
  await panel.getByRole('button', { name: 'Continue' }).click();
  await expect(panel.getByRole('alert')).toHaveText('That password is not correct.');
  await panel.getByLabel('Confirm with your password').fill(PASSWORD);
  await panel.getByRole('button', { name: 'Continue' }).click();

  const qr = panel.getByRole('img', { name: 'QR code for your authenticator app' });
  await expect(qr).toBeVisible();
  expect(await qr.evaluate((svg) => svg.querySelectorAll('path').length)).toBe(1); // drawn locally as vector paths
  expect(await panel.locator('img').count()).toBe(0); // no image from anywhere
  const secret = ((await panel.getByTestId('totp-key').textContent()) ?? '').replace(/\s+/g, '');
  expect(secret).toMatch(/^[A-Z2-7]{20,}$/);

  // A wrong code does not turn it on; the right one does and shows the ten backup codes once.
  await panel.getByLabel('6-digit code').fill('000000');
  await panel.getByRole('button', { name: 'Turn on' }).click();
  await expect(panel.getByRole('alert')).toContainText('not correct');
  // Kept so the replay below sends this exact code: recomputing it after a 30 s boundary gives the next,
  // unspent code, which signs in and made this test flaky.
  const turnOnCode = totpCode(secret);
  await panel.getByLabel('6-digit code').fill(turnOnCode);
  await panel.getByRole('button', { name: 'Turn on' }).click();

  const list = panel.getByRole('list', { name: 'Backup codes' });
  await expect(list.getByRole('listitem')).toHaveCount(10);
  const backupCodes = (await list.getByRole('listitem').allTextContents()).map((code) => code.trim());
  for (const code of backupCodes) expect(code).toMatch(/^[A-Za-z0-9]{5}-[A-Za-z0-9]{5}$/);
  const done = panel.getByRole('button', { name: 'Done' });
  await expect(done).toBeDisabled();
  const downloading = page.waitForEvent('download');
  await panel.getByRole('button', { name: 'Download as a file' }).click();
  const file = await downloading;
  expect(file.suggestedFilename()).toBe('pdf-nova-backup-codes.txt');
  const saved = await readFile(await file.path(), 'utf8');
  for (const code of backupCodes) expect(saved).toContain(code);
  await panel.getByLabel('I have saved my backup codes').check();
  await done.click();
  await expect(panel).toContainText('You have 10 unused backup codes.');
  await expect(panel.getByText('On', { exact: true })).toBeVisible();

  // The password alone no longer signs in: a second step follows, and no session exists until it is passed.
  const laptop = await newPage(browser);
  const phone = await newPage(browser);
  const stranger = await newPage(browser);
  try {
    await signIn(laptop.page, email, 'not the right password');
    await expect(laptop.page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');
    await laptop.page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await laptop.page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(laptop.page.getByTestId('two-factor-step')).toBeVisible();
    await expect(laptop.page).toHaveURL(/\/sign-in/);
    expect((await laptop.context.cookies()).find((c) => c.name.endsWith('session_token'))).toBeUndefined();
    await laptop.page.goto(BASE + '/account');
    await expect(laptop.page).toHaveURL(/\/sign-in\?next=%2Faccount$/);

    await signIn(laptop.page, email, PASSWORD, '/sign-in?next=%2Faccount');
    await laptop.page.getByLabel('Authentication code').fill('000000');
    await laptop.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(laptop.page.locator('#main [role="alert"]')).toContainText('not correct');
    // A code is good once: the one that turned it on is spent, so the next window's code is used here.
    const laptopCode = totpCode(secret, { stepOffset: 1 });
    await laptop.page.getByLabel('Authentication code').fill(turnOnCode);
    await laptop.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(laptop.page.locator('#main [role="alert"]')).toContainText('not correct');
    await laptop.page.getByLabel('Authentication code').fill(laptopCode);
    await laptop.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(laptop.page).toHaveURL(/\/account$/);
    await expect(laptop.page.getByRole('heading', { level: 1, name: 'Your account' })).toBeVisible();

    // A backup code works once.
    await signIn(phone.page, email);
    await phone.page.getByRole('button', { name: 'Use a backup code instead' }).click();
    await phone.page.getByLabel('Backup code').fill(backupCodes[0]!);
    await phone.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(phone.page).toHaveURL(/\/account$/);
    await signIn(stranger.page, email);
    // The code the laptop just used cannot be used again (a replay), even though it is still within its window.
    await stranger.page.getByLabel('Authentication code').fill(laptopCode);
    await stranger.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(stranger.page.locator('#main [role="alert"]')).toContainText('not correct');
    expect((await stranger.context.cookies()).find((c) => c.name.endsWith('session_token'))).toBeUndefined();
    await stranger.page.getByRole('button', { name: 'Use a backup code instead' }).click();
    await stranger.page.getByLabel('Backup code').fill(backupCodes[0]!);
    await stranger.page.getByRole('button', { name: 'Verify and sign in' }).click();
    await expect(stranger.page.locator('#main [role="alert"]')).toContainText('already used');
    expect((await stranger.context.cookies()).find((c) => c.name.endsWith('session_token'))).toBeUndefined();
    // "Back to sign in" returns to the first step.
    await stranger.page.getByRole('button', { name: 'Back to sign in' }).click();
    await expect(stranger.page.getByLabel('Password', { exact: true })).toBeVisible();
  } finally {
    await laptop.context.close();
    await phone.context.close();
    await stranger.context.close();
  }

  // New backup codes replace the old ones and the count follows.
  await page.reload();
  await expect(panel).toContainText('You have 9 unused backup codes.');
  await panel.getByRole('button', { name: 'Make new backup codes' }).click();
  await panel.getByLabel('Your password').fill(PASSWORD);
  await panel.getByRole('button', { name: 'Make new backup codes' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(10);
  const fresh = (await list.getByRole('listitem').allTextContents()).map((code) => code.trim());
  expect(fresh.some((code) => backupCodes.includes(code))).toBe(false);
  await panel.getByLabel('I have saved my backup codes').check();
  await done.click();
  await expect(panel).toContainText('You have 10 unused backup codes.');

  // Turning it off needs the password and a current code.
  await panel.getByRole('button', { name: 'Turn off…' }).click();
  await panel.getByLabel('Your password').fill(PASSWORD);
  await panel.getByLabel('Authenticator or backup code').fill('000000');
  await panel.getByRole('button', { name: 'Turn off two-factor' }).click();
  await expect(panel.getByRole('alert')).toContainText('not correct');
  // (A backup code here: the authenticator's codes of this half minute are spent by the sign-ins above.)
  await panel.getByLabel('Authenticator or backup code').fill(fresh[0]!);
  await panel.getByRole('button', { name: 'Turn off two-factor' }).click();
  await expect(panel).toContainText('Two-factor sign-in is off.');
  await expect(panel.getByRole('button', { name: 'Set up two-factor sign-in' })).toBeVisible();

  // Signing in is back to one step, and this browser is still signed in after the session swap.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Your account' })).toBeVisible();
  const again = await newPage(browser);
  try {
    await signIn(again.page, email);
    await expect(again.page).toHaveURL(/\/account$/);
  } finally {
    await again.context.close();
  }

  // Nothing was fetched from outside the site (no QR service), and the page raised no CSP error.
  // (Antivirus programs that inject their own scripts into Chrome on a developer PC are not the site.)
  expect(
    [...hosts].filter((host) => host !== new URL(page.url()).hostname && !/kaspersky/i.test(host)),
  ).toEqual([]);
  expect(problems.filter((p) => /Content Security Policy|Refused to|hydrat/i.test(p))).toEqual([]);
  await deleteAccount(page);
});

test('two-factor routes need the site’s own origin, a session and the password', async ({
  page,
  request,
}) => {
  const email = uniqueEmail('2fa-api');
  await signUpAndSignIn(page, 'Api Test', email);
  await expect(page).toHaveURL(/\/account$/);
  const origin = new URL(page.url()).origin;

  // Better Auth’s own disable / secret-reading routes are closed; ours needs the right Origin and a session.
  for (const path of ['/api/auth/two-factor/disable', '/api/auth/two-factor/get-totp-uri']) {
    const response = await page.request.post(`${BASE}${path}`, {
      data: { password: PASSWORD },
      headers: { origin },
    });
    expect(response.status(), path).toBe(404);
  }
  const body = { password: PASSWORD, code: '123456' };
  const forged = await page.request.post(`${BASE}/api/account/two-factor/disable`, {
    data: body,
    headers: { origin: 'https://evil.example' },
  });
  expect(forged.status()).toBe(403);
  const anonymous = await request.post(`${BASE}/api/account/two-factor/disable`, {
    data: body,
    headers: { origin },
  });
  expect(anonymous.status()).toBe(401);
  const anonymousPassword = await request.post(`${BASE}/api/account/password`, {
    data: { newPassword: 'another long passphrase' },
    headers: { origin },
  });
  expect(anonymousPassword.status()).toBe(401);
  // Two-factor is not on, so a code cannot be right.
  const notOn = await page.request.post(`${BASE}/api/account/two-factor/disable`, {
    data: body,
    headers: { origin },
  });
  expect(notOn.status()).toBeGreaterThanOrEqual(400);
  expect(notOn.status()).toBeLessThan(500);
  // This server cannot verify addresses (no mail), so even a fresh sign-in cannot add a password this way.
  const noMail = await page.request.post(`${BASE}/api/account/password`, {
    data: { newPassword: 'another long passphrase' },
    headers: { origin },
  });
  expect(noMail.status()).toBe(403);
  await deleteAccount(page);
});

test('an account that signed up with a provider can add a password and then sign in with its email', async ({
  page,
  browser,
}) => {
  const dbPath = accountDatabasePath();
  test.skip(!dbPath, 'The account database of this server is not reachable from the test');
  const email = uniqueEmail('social');
  await signUpAndSignIn(page, 'Social Person', email);
  await expect(page).toHaveURL(/\/account$/);

  // No provider keys exist here, so the account is turned into a Google-only one directly in the database.
  const db = new DatabaseSync(dbPath!);
  db.exec('PRAGMA foreign_keys = ON');
  const now = new Date().toISOString();
  const { id } = db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string };
  db.prepare("DELETE FROM account WHERE userId = ? AND providerId = 'credential'").run(id);
  db.prepare(
    "INSERT INTO account (id, accountId, providerId, userId, createdAt, updatedAt) VALUES (?, ?, 'google', ?, ?, ?)",
  ).run(`e2e-${id}`, `g-${id}`, id, now, now);
  try {
    await page.reload();
    const security = page.locator('#security');
    await expect(security).toContainText('You sign in with Google, so this account has no password yet');
    await expect(security.getByLabel('Current password')).toHaveCount(0);
    // An unverified address cannot add one (this site has no mail server to verify it).
    await expect(security).toContainText(/verified email address/);
    await expect(security.getByRole('button', { name: 'Add password' })).toHaveCount(0);
    await expect(security.getByTestId('two-factor')).toContainText('Add a password above first');

    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(id);
    await page.reload();
    await security.getByLabel('New password').fill('password123');
    await security.getByRole('button', { name: 'Add password' }).click();
    await expect(security.getByRole('alert')).toContainText('too common');

    // The sign-in must be recent: an older session is refused with a clear reason.
    db.prepare('UPDATE session SET createdAt = ? WHERE userId = ?').run(
      new Date(Date.now() - 11 * 60_000).toISOString(),
      id,
    );
    await security.getByLabel('New password').fill(PASSWORD);
    await security.getByRole('button', { name: 'Add password' }).click();
    await expect(security.getByRole('alert')).toContainText('sign in again');
    db.prepare('UPDATE session SET createdAt = ? WHERE userId = ?').run(new Date().toISOString(), id);

    await security.getByRole('button', { name: 'Add password' }).click();
    await expect(
      security.getByText('Password added. You can now also sign in with your email.'),
    ).toBeVisible();
    // The page now offers "change password" and the two-factor set-up.
    await expect(security.getByLabel('Current password')).toBeVisible();
    await expect(security.getByRole('button', { name: 'Set up two-factor sign-in' })).toBeVisible();

    const other = await newPage(browser);
    try {
      await signIn(other.page, email);
      await expect(other.page).toHaveURL(/\/account$/);
    } finally {
      await other.context.close();
    }
    await deleteAccount(page);
  } finally {
    db.prepare('DELETE FROM user WHERE email = ?').run(email);
    db.close();
  }
});

test('the sign-in page can open straight on the second step (a provider sign-in came back)', async ({
  page,
}) => {
  await page.goto(BASE + '/sign-in?twoFactor=1&next=%2Faccount');
  await expect(page.getByTestId('two-factor-step')).toBeVisible();
  // Without the signed challenge cookie the code cannot be checked: the page says so and goes back to the start.
  await page.getByLabel('Authentication code').fill('123456');
  await page.getByRole('button', { name: 'Verify and sign in' }).click();
  await expect(page.locator('#main [role="alert"]').first()).toContainText('Sign in again');
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible();
  expect((await page.context().cookies()).find((c) => c.name.endsWith('session_token'))).toBeUndefined();
});

test('deleting an account with two-factor on also asks for a code', async ({ page }) => {
  const email = uniqueEmail('2fa-delete');
  await signUpAndSignIn(page, 'Delete Two Factor', email);
  await expect(page).toHaveURL(/\/account$/);

  // Turn two-factor on (the code that does it is spent, so the deletion below uses the next window's).
  const panel = page.getByTestId('two-factor');
  await panel.getByRole('button', { name: 'Set up two-factor sign-in' }).click();
  await panel.getByLabel('Confirm with your password').fill(PASSWORD);
  await panel.getByRole('button', { name: 'Continue' }).click();
  await panel.getByRole('img', { name: 'QR code for your authenticator app' }).waitFor();
  const secret = ((await panel.getByTestId('totp-key').textContent()) ?? '').replace(/\s+/g, '');
  const turnOnCode = totpCode(secret); // replayed below: recomputing it after a 30 s boundary gives an unspent code
  await panel.getByLabel('6-digit code').fill(turnOnCode);
  await panel.getByRole('button', { name: 'Turn on' }).click();
  await panel.getByLabel('I have saved my backup codes').check();
  await panel.getByRole('button', { name: 'Done' }).click();
  await expect(panel).toContainText('You have 10 unused backup codes.');

  await page.getByRole('button', { name: 'Delete my account…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Delete this account?' });
  const code = dialog.getByLabel('Authenticator or backup code');
  await expect(code).toBeVisible();
  // The password alone is not enough: the code field is required, and a wrong code is refused by the server.
  await dialog.getByLabel('Confirm with your password').fill(PASSWORD);
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expect(code).toBeFocused(); // the browser stops the form: a code is required
  await code.fill('000000');
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expect(dialog.getByRole('alert')).toContainText('not correct');
  // The same code that turned two-factor on is spent as well.
  await code.fill(turnOnCode);
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expect(dialog.getByRole('alert')).toContainText('not correct');
  await expect(page).toHaveURL(/\/account$/);

  await code.fill(totpCode(secret, { stepOffset: 1 }));
  await dialog.getByRole('button', { name: 'Delete account' }).click();
  await expectHome(page);
  await page.waitForLoadState('load');

  // The account is gone.
  await signIn(page, email);
  await expect(page.locator('#main [role="alert"]')).toHaveText('Incorrect email or password.');
});

test('"Download my data" is a JSON attachment with the account and none of its secrets', async ({ page }) => {
  const email = uniqueEmail('export');
  const signedOut = await page.request.get(`${BASE}/api/account/export`);
  expect(signedOut.status()).toBe(401);

  await signUpAndSignIn(page, 'Grace Hopper', email);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.locator('#export').getByRole('link', { name: 'Download my data' })).toBeVisible();

  const response = await page.request.get(`${BASE}/api/account/export`);
  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toBe('no-store');
  expect(response.headers()['content-disposition']).toMatch(
    /^attachment; filename="pdf-nova-data-\d{4}-\d{2}-\d{2}\.json"$/,
  );
  const text = await response.text();
  const data = JSON.parse(text);
  expect(data.account).toMatchObject({ email, name: 'Grace Hopper', plan: 'free' });
  expect(data.signInMethods).toEqual([expect.objectContaining({ providerId: 'credential' })]);
  expect(data.sessions.length).toBeGreaterThanOrEqual(1);
  for (const key of ['password', 'token', 'accessToken', 'refreshToken', 'idToken', 'secret', 'backupCodes'])
    expect(text).not.toContain(`"${key}"`);
  expect(text).not.toContain(PASSWORD);

  await deleteAccount(page);
});
