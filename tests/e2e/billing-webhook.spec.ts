import Stripe from 'stripe';
import { expect, test } from '@playwright/test';
import { BASE, signUpAndSignIn, sql, unique } from '../support/admin';

/**
 * Billing endpoints against a production build started with DUMMY Stripe test settings (no network calls to Stripe
 * are needed for these checks). Run with:
 *   STRIPE_SECRET_KEY=sk_test_dummy STRIPE_WEBHOOK_SECRET=whsec_e2e_dummy STRIPE_PRICE_PRO_MONTHLY=price_e2e \
 *   npx playwright test tests/e2e/billing-webhook.spec.ts
 */
const secret = process.env.STRIPE_WEBHOOK_SECRET;
test.skip(
  !secret || !process.env.STRIPE_SECRET_KEY?.startsWith('sk_test_'),
  'Needs dummy Stripe test settings',
);

const stripe = new Stripe('sk_test_dummy');
const send = (request: import('@playwright/test').APIRequestContext, payload: string, header?: string) =>
  request.post(BASE + '/api/billing/webhook', {
    data: payload,
    headers: { 'content-type': 'application/json', ...(header ? { 'stripe-signature': header } : {}) },
  });

test('the webhook accepts only correctly signed events, once each', async ({ request }) => {
  const id = `evt_e2e_${Date.now()}`;
  const payload = JSON.stringify({
    id,
    object: 'event',
    type: 'customer.created',
    created: 1,
    data: { object: { id: 'cus_x' } },
  });
  expect((await send(request, payload)).status()).toBe(400);
  const forged = stripe.webhooks.generateTestHeaderString({ payload, secret: 'whsec_attacker' });
  expect((await send(request, payload, forged)).status()).toBe(400);
  const good = stripe.webhooks.generateTestHeaderString({ payload, secret: secret! });
  expect((await send(request, payload.replace('cus_x', 'cus_y'), good)).status()).toBe(400); // altered body

  const first = await send(request, payload, good);
  expect(first.status()).toBe(200);
  expect(await first.json()).toEqual({ received: true });
  const again = await send(
    request,
    payload,
    stripe.webhooks.generateTestHeaderString({ payload, secret: secret! }),
  );
  expect(await again.json()).toEqual({ received: true, duplicate: true });
  expect(sql((db) => db.prepare('SELECT result FROM billing_event WHERE id = ?').get(id))).toEqual({
    result: 'ignored: customer.created',
  });
});

test('test-mode checkout is refused to visitors and customers; plans cannot be set from the browser', async ({
  page,
}) => {
  const email = unique('buyer');
  await page.goto(BASE + '/pricing');
  const anonymous = await page.request.post(BASE + '/api/billing/checkout', {
    data: { product: 'pro-monthly' },
    headers: { origin: new URL(page.url()).origin },
  });
  expect(anonymous.status()).toBe(401);
  // Test keys: the public pricing page keeps the "not open" state (no buy button for visitors).
  await expect(page.getByRole('button', { name: /^Get PDF NOVA Pro$/ })).toHaveCount(0);

  await signUpAndSignIn(page, email);
  sql((db) => db.prepare('UPDATE user SET emailVerified = 1 WHERE email = ?').run(email));
  const headers = { origin: new URL(page.url()).origin };
  const refused = await page.request.post(BASE + '/api/billing/checkout', {
    data: { product: 'pro-monthly' },
    headers,
  });
  expect(refused.status()).toBe(503);
  // Unknown product names and forged prices are not accepted either.
  expect(
    (
      await page.request.post(BASE + '/api/billing/checkout', {
        data: { product: 'pro-monthly', price: 1 },
        headers,
      })
    ).status(),
  ).toBe(503);
  // A success redirect with a session id of nobody's checkout grants nothing.
  const reconcile = await page.request.post(BASE + '/api/billing/reconcile', {
    data: { sessionId: 'cs_test_aaaaaaaaaaaaaaaa' },
    headers,
  });
  expect(reconcile.ok()).toBe(false);
  // Better Auth refuses changes to the server-only plan field.
  await page.request.post(BASE + '/api/auth/update-user', { data: { plan: 'pro' }, headers });
  expect(
    sql((db) => (db.prepare('SELECT plan FROM user WHERE email = ?').get(email) as { plan: string }).plan),
  ).toBe('free');
  sql((db) => db.prepare('DELETE FROM user WHERE email = ?').run(email));
});
