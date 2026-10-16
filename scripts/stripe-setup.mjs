#!/usr/bin/env node
/**
 * One-time (re-runnable) Stripe setup for PDF NOVA, run on the server INSIDE the app container so the secret key
 * never leaves it:
 *   docker compose -f compose.shared.yml exec app node scripts/stripe-setup.mjs https://pdf-nova.com
 *
 * Uses STRIPE_SECRET_KEY from the container environment (test or live key). Creates or reuses:
 *   - the three Prices (lookup keys pdfnova-pro-monthly-v1, pdfnova-lifetime-v1, pdfnova-enterprise-monthly-v1),
 *   - the webhook endpoint <site>/api/billing/webhook with the events the app handles,
 *   - the default Customer Portal configuration (cancel at period end, payment method, invoices, plan switch).
 * Prints the three STRIPE_PRICE_* lines (public ids). A NEW webhook signing secret is written to
 * /app/data/stripe-webhook-secret (mode 600) and never printed: move it into the server .env with
 *   sudo docker exec pdf-nova-app-1 sh -c 'printf "STRIPE_WEBHOOK_SECRET=%s\n" "$(cat /app/data/stripe-webhook-secret)"' | sudo tee -a .env >/dev/null
 *   sudo docker exec pdf-nova-app-1 rm /app/data/stripe-webhook-secret
 */
import { writeFileSync } from 'node:fs';
import Stripe from 'stripe';

const site = (process.argv[2] ?? '').replace(/\/+$/, '');
const key = process.env.STRIPE_SECRET_KEY;
if (!/^https:\/\/[^/]+/.test(site) || !key) {
  console.error('Usage: STRIPE_SECRET_KEY=… node scripts/stripe-setup.mjs https://your-site');
  process.exit(1);
}
const stripe = new Stripe(key);
const live = /^(sk|rk)_live_/.test(key);
console.log(`Stripe ${live ? 'LIVE' : 'TEST'} mode`);

const PRODUCTS = [
  { env: 'STRIPE_PRICE_PRO_MONTHLY', lookup: 'pdfnova-pro-monthly-v1', name: 'PDF NOVA Pro', amount: 299, recurring: { interval: 'month' } },
  { env: 'STRIPE_PRICE_LIFETIME', lookup: 'pdfnova-lifetime-v1', name: 'PDF NOVA Pro Lifetime', amount: 19900, recurring: null },
  { env: 'STRIPE_PRICE_ENTERPRISE_MONTHLY', lookup: 'pdfnova-enterprise-monthly-v1', name: 'PDF NOVA Enterprise', amount: 1999, recurring: { interval: 'month' } },
];
const EVENTS = [
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
  'invoice.paid',
  'invoice.payment_failed',
  'charge.refunded',
  'refund.created',
  'refund.updated',
  'charge.dispute.created',
  'charge.dispute.updated',
  'charge.dispute.closed',
];

const ids = {};
for (const p of PRODUCTS) {
  const found = (await stripe.prices.list({ lookup_keys: [p.lookup], expand: ['data.product'] })).data[0];
  const ok =
    found &&
    found.active &&
    found.unit_amount === p.amount &&
    found.currency === 'usd' &&
    (p.recurring ? found.recurring?.interval === p.recurring.interval : !found.recurring);
  if (ok) {
    ids[p.env] = found.id;
    continue;
  }
  if (found) throw new Error(`Price ${p.lookup} exists with other terms: fix or archive it in Stripe first.`);
  const product = await stripe.products.create({ name: p.name, metadata: { pdfnova: p.lookup } });
  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: p.amount,
    currency: 'usd',
    lookup_key: p.lookup,
    tax_behavior: 'exclusive',
    ...(p.recurring ? { recurring: p.recurring } : {}),
  });
  ids[p.env] = price.id;
}

const url = `${site}/api/billing/webhook`;
const endpoints = (await stripe.webhookEndpoints.list({ limit: 100 })).data.filter((e) => e.url === url);
if (endpoints.length && process.env.STRIPE_WEBHOOK_SECRET) {
  await stripe.webhookEndpoints.update(endpoints[0].id, { enabled_events: EVENTS, disabled: false });
  console.log(`Webhook endpoint kept: ${endpoints[0].id} (events updated)`);
} else {
  for (const old of endpoints) await stripe.webhookEndpoints.del(old.id);
  const created = await stripe.webhookEndpoints.create({ url, enabled_events: EVENTS, description: 'PDF NOVA billing' });
  writeFileSync('/app/data/stripe-webhook-secret', created.secret, { mode: 0o600 });
  console.log(`Webhook endpoint created: ${created.id} — secret saved to /app/data/stripe-webhook-secret (not printed)`);
}

const portal = {
  business_profile: {
    headline: 'Manage your PDF NOVA plan',
    privacy_policy_url: `${site}/privacy`,
    terms_of_service_url: `${site}/terms`,
  },
  default_return_url: `${site}/account#billing`,
  features: {
    customer_update: { enabled: true, allowed_updates: ['email', 'address', 'tax_id'] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: { enabled: true, mode: 'at_period_end', proration_behavior: 'none' },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ['price'],
      proration_behavior: 'create_prorations',
      products: await Promise.all(
        ['STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_ENTERPRISE_MONTHLY'].map(async (env) => {
          const price = await stripe.prices.retrieve(ids[env]);
          return { product: typeof price.product === 'string' ? price.product : price.product.id, prices: [price.id] };
        }),
      ),
    },
  },
};
const existing = (await stripe.billingPortal.configurations.list({ is_default: true, limit: 1 })).data[0];
if (existing) await stripe.billingPortal.configurations.update(existing.id, portal);
else await stripe.billingPortal.configurations.create(portal);
console.log('Customer portal configured.');

console.log('\nAdd to the server .env (public ids):');
for (const p of PRODUCTS) console.log(`${p.env}=${ids[p.env]}`);
