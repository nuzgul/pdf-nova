import { expect, test } from '@playwright/test';
import { BASE, post, signUpAndSignIn, unique, userId, sql } from '../support/admin';

/**
 * Billing UI against a production build WITHOUT Stripe keys: prices from the plan config, the honest
 * "payments are not enabled" state, and no way to change a plan from the browser (a forged Stripe return
 * URL changes nothing).
 */
test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(health.accounts.canSendEmail, 'Assumes no mail server (sign in right after sign-up)');
});

test('pricing shows the monthly prices and the not-configured state', async ({ page }) => {
  await page.goto(BASE + '/pricing');
  const cards = page.locator('article');
  await expect(cards.filter({ hasText: 'PDF NOVA Pro' }).first()).toContainText('$2.99');
  await expect(cards.filter({ hasText: 'PDF NOVA Pro' }).first()).toContainText(
    'Billed monthly, cancel anytime',
  );
  await expect(cards.filter({ hasText: 'Teams & Legal' })).toContainText('$19.99');
  await expect(page.getByRole('button', { name: 'Pro is launching soon' })).toBeDisabled();
  await expect(page.getByText("Payments aren't enabled yet — free tools work now.")).toBeVisible();
  // No live-only copy or buy buttons.
  await expect(page.getByText('Buy Lifetime')).toHaveCount(0);
  await expect(page.getByText('Secure payment by Stripe.', { exact: false })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Upgrade to/ })).toHaveCount(0);
});

test('checkout API answers 503 NOT_CONFIGURED without Stripe', async ({ page }) => {
  await page.goto(BASE + '/pricing');
  const response = await post(page, '/api/billing/checkout', { product: 'pro-monthly', locale: 'en' });
  expect(response.status()).toBe(503);
  expect((await response.json()).error.code).toBe('NOT_CONFIGURED');
});

test('account billing section: Free, upgrade link, and a forged Stripe return changes nothing', async ({
  page,
}) => {
  const email = unique('billing');
  await signUpAndSignIn(page, email, 'Billing Test');
  const billing = page.locator('#billing');
  await expect(billing.getByRole('heading', { name: 'Billing & subscription' })).toBeVisible();
  await expect(billing).toContainText('Free Forever');
  await expect(billing).toContainText('Payments are not enabled yet.');
  await expect(billing.getByRole('link', { name: 'Compare plans' })).toHaveAttribute(
    'href',
    `${BASE}/pricing`,
  );
  await expect(billing.getByRole('button', { name: 'Manage billing' })).toHaveCount(0);

  // A made-up "payment succeeded" return URL: the page does not claim success and the plan stays Free.
  await page.goto(BASE + '/account?checkout=success&session_id=cs_test_abc#billing');
  await expect(page.getByTestId('checkout-result')).toContainText(
    'Payments are not available on this site yet.',
  );
  await expect(page).not.toHaveURL(/session_id/);
  await expect(billing).toContainText('Free Forever');
  await expect(billing).not.toContainText('is active');
  expect(
    sql(
      (db) => (db.prepare('SELECT plan FROM user WHERE id = ?').get(userId(email)) as { plan: string }).plan,
    ),
  ).toBe('free');
  const reconcile = await post(page, '/api/billing/reconcile', { sessionId: 'cs_test_abc' });
  expect(reconcile.ok()).toBe(false);
});
