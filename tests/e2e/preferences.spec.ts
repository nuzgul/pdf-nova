import { expect, test, type Page } from '@playwright/test';
import { BASE, PASSWORD, signUpAndSignIn, sql, unique } from '../support/admin';

// First-visit language (Accept-Language → 307 in src/proxy.ts) and theme (system → inline script), and how a
// manual choice beats both. See docs/I18N.md "Browser language" and docs/DESIGN_SYSTEM.md "Theme".
const patch = (page: Page, data: unknown) =>
  page.request.patch(`${BASE}/api/account/me`, { data, headers: { origin: new URL(page.url()).origin } });

test.describe('browser language', () => {
  test.use({ locale: 'fr-FR' });

  test('a French browser opens the French page; choosing English sticks', async ({ page, context }) => {
    await page.goto(`${BASE}/merge-pdf`);
    await expect(page).toHaveURL(new RegExp(`${BASE}/fr/merge-pdf$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

    await page
      .getByRole('button', { name: /^Langue\s*:\s*Français/ })
      .first()
      .click();
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/merge-pdf$`));
    expect((await context.cookies()).find((c) => c.name === 'pdfnova-lang')?.value).toBe('en');

    // A full load of an English URL now stays English despite the French browser.
    await page.goto(`${BASE}/tools`);
    await expect(page).toHaveURL(new RegExp(`${BASE}/tools$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('a shared French link is never redirected, and crawlers see English URLs as they are', async ({
    page,
    request,
  }) => {
    await page.goto(`${BASE}/de/merge-pdf`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    const bot = await request.get(`${BASE}/merge-pdf`, {
      maxRedirects: 0,
      headers: { 'accept-language': 'fr', 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' },
    });
    expect(bot.status()).toBe(200);
  });

  test('the English legal pages stay English for a French browser (linked by the Android app)', async ({
    page,
  }) => {
    for (const path of ['/privacy', '/terms']) {
      await page.goto(`${BASE}${path}`);
      await expect(page).toHaveURL(new RegExp(`${BASE}${path}$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    }
  });
});

test.describe('system theme', () => {
  test.use({ colorScheme: 'dark' });

  test('dark system → dark site; a manual choice wins and survives reloads', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // No choice yet: the site follows a live system change.
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: 'Switch light or dark theme' }).first().click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');
    // The system changing again no longer overrides the manual choice.
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'light');
    // Another language is another root layout (<html> re-created): the theme must survive it.
    await page.getByRole('button', { name: 'Language: English' }).first().click();
    await page.getByRole('link', { name: 'Français' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/fr$`));
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});

test.describe('signed-in preferences follow the account to a new device', () => {
  test.beforeAll(async ({ request }) => {
    const health = await (await request.get(`${BASE}/api/health`)).json();
    test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
    test.skip(health.accounts.canSendEmail, 'Assumes no mail server (sign in right after sign-up)');
  });

  test('language + theme chosen on one device apply on the next sign-in elsewhere', async ({
    page,
    browser,
  }) => {
    const email = unique('prefs');
    await page.emulateMedia({ colorScheme: 'light' });
    await signUpAndSignIn(page, email);

    // Forged values are refused by the server.
    const forged = await patch(page, { locale: 'xx' });
    expect(forged.status()).toBe(400);
    const badTheme = await patch(page, { theme: 'blue' });
    expect(badTheme.status()).toBe(400);

    await page.getByRole('button', { name: 'Switch light or dark theme' }).first().click();
    await page.getByRole('button', { name: 'Language: English' }).first().click();
    await page.getByRole('link', { name: 'Deutsch' }).first().click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/de/account$`));
    await expect
      .poll(() =>
        sql((db) => db.prepare('SELECT locale, theme FROM user WHERE email = ?').get(email) as object),
      )
      .toEqual({ locale: 'de', theme: 'dark' });

    // Second device: English browser, light system, no local choice yet.
    const other = await browser.newContext({ locale: 'en-US', colorScheme: 'light' });
    const phone = await other.newPage();
    await phone.goto(`${BASE}/sign-in`);
    await phone.getByLabel('Email').fill(email);
    await phone.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await phone.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(phone).toHaveURL(new RegExp(`${BASE}/de/account$`));
    await expect(phone.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect((await other.cookies()).find((c) => c.name === 'pdfnova-lang')?.value).toBe('de');
    await other.close();

    // Signed out, there is nothing to save: 204 (no 401 in the console on every switch) and no account changes.
    const guest = await browser.newContext();
    const guestPage = await guest.newPage();
    await guestPage.goto(`${BASE}/`);
    expect((await patch(guestPage, { locale: 'fr' })).status()).toBe(204);
    await guest.close();
  });
});

test('signing up from a French page gives the account French (emails, other devices)', async ({
  request,
  baseURL,
}) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  const origin = new URL(baseURL!).origin;
  const email = unique('prefs-fr');
  const response = await request.post(`${BASE}/api/auth/sign-up/email`, {
    data: { name: 'Fr Test', email, password: PASSWORD },
    headers: { origin, referer: `${origin}${BASE}/fr/sign-up`, 'accept-language': 'de' },
  });
  expect(response.ok()).toBe(true);
  expect(sql((db) => db.prepare('SELECT locale FROM user WHERE email = ?').get(email))).toEqual({
    locale: 'fr',
  });
});
