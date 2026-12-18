#!/usr/bin/env node
/**
 * One-time (re-runnable) Stripe setup for PDF NOVA, run on the server INSIDE the app container so the secret key
 * never leaves it:
 *   sudo docker exec -i pdf-nova-app-1 node --input-type=module - https://pdf-nova.com < scripts/stripe-setup.mjs
 * (or, once the image contains it: docker compose -f compose.shared.yml exec app node scripts/stripe-setup.mjs <site>)
 *
 * Uses STRIPE_SECRET_KEY from the container environment (test or live key). Creates or reuses:
 *   - the five Prices (lookup keys pdfnova-pro-monthly-v2, pdfnova-pro-annual-v1, pdfnova-pass-7day-v1,
 *     pdfnova-lifetime-v2, pdfnova-enterprise-monthly-v1; v1 Pro $2.99 / Lifetime $199 are left as they are),
 *   - the webhook endpoint <site>/api/billing/webhook with the events the app handles,
 *   - the default Customer Portal configuration (cancel at period end, payment method, invoices, plan switch).
 * Prints the STRIPE_PRICE_* lines (public ids). A NEW webhook signing secret is written to
 * /app/data/stripe-webhook-secret (mode 600) and never printed: move it into the server .env with
 *   sudo docker exec pdf-nova-app-1 sh -c 'printf "STRIPE_WEBHOOK_SECRET=%s\n" "$(cat /app/data/stripe-webhook-secret)"' | sudo tee -a .env >/dev/null
 *   sudo docker exec pdf-nova-app-1 rm /app/data/stripe-webhook-secret
 */
import { writeFileSync } from 'node:fs';

const site = (process.argv[2] ?? '').replace(/\/+$/, '');
const key = process.env.STRIPE_SECRET_KEY;
if (!/^https:\/\/[^/]+/.test(site) || !key) {
  console.error('Usage: STRIPE_SECRET_KEY=… node scripts/stripe-setup.mjs https://your-site');
  process.exit(1);
}
// Dependency-free Stripe REST client (the app image bundles the SDK into Next.js chunks, so `stripe` is not
// importable here). Form-encodes nested params the way the Stripe API expects.
function encode(params, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(params ?? {})) {
    const name = prefix ? `${prefix}[${k}]` : k;
    if (v === undefined || v === null) continue;
    if (Array.isArray(v))
      v.forEach((item, i) =>
        typeof item === 'object' ? encode(item, `${name}[${i}]`, out) : out.append(`${name}[]`, String(item)),
      );
    else if (typeof v === 'object') encode(v, name, out);
    else out.append(name, String(v));
  }
  return out;
}
async function api(method, path, params) {
  const query = method === 'GET' && params ? `?${encode(params)}` : '';
  const res = await fetch(`https://api.stripe.com/v1/${path}${query}`, {
    method,
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: method === 'GET' ? undefined : encode(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stripe ${method} ${path}: ${data.error?.message ?? res.status}`);
  return data;
}
const stripe = {
  prices: {
    list: (p) => api('GET', 'prices', p),
    create: (p) => api('POST', 'prices', p),
    retrieve: (id) => api('GET', `prices/${id}`),
  },
  products: { create: (p) => api('POST', 'products', p) },
  webhookEndpoints: {
    list: (p) => api('GET', 'webhook_endpoints', p),
    update: (id, p) => api('POST', `webhook_endpoints/${id}`, p),
    del: (id) => api('DELETE', `webhook_endpoints/${id}`),
    create: (p) => api('POST', 'webhook_endpoints', p),
  },
  billingPortal: {
    configurations: {
      list: (p) => api('GET', 'billing_portal/configurations', p),
      update: (id, p) => api('POST', `billing_portal/configurations/${id}`, p),
      create: (p) => api('POST', 'billing_portal/configurations', p),
    },
  },
};
const live = /^(sk|rk)_live_/.test(key);
console.log(`Stripe ${live ? 'LIVE' : 'TEST'} mode`);

const PRODUCTS = [
  {
    env: 'STRIPE_PRICE_PRO_MONTHLY',
    lookup: 'pdfnova-pro-monthly-v2',
    name: 'PDF NOVA Pro',
    amount: 599,
    recurring: { interval: 'month' },
  },
  {
    env: 'STRIPE_PRICE_PRO_ANNUAL',
    lookup: 'pdfnova-pro-annual-v1',
    name: 'PDF NOVA Pro (yearly)',
    amount: 3900,
    recurring: { interval: 'year' },
  },
  {
    env: 'STRIPE_PRICE_PASS_7DAY',
    lookup: 'pdfnova-pass-7day-v1',
    name: 'PDF NOVA Pro 7-day pass',
    amount: 399,
    recurring: null,
  },
  {
    env: 'STRIPE_PRICE_LIFETIME',
    lookup: 'pdfnova-lifetime-v2',
    name: 'PDF NOVA Pro Lifetime',
    amount: 5900,
    recurring: null,
  },
  {
    env: 'STRIPE_PRICE_ENTERPRISE_MONTHLY',
    lookup: 'pdfnova-enterprise-monthly-v1',
    name: 'PDF NOVA Enterprise',
    amount: 1999,
    recurring: { interval: 'month' },
  },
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
  'invoice.payment_action_required',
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
  const created = await stripe.webhookEndpoints.create({
    url,
    enabled_events: EVENTS,
    description: 'PDF NOVA billing',
  });
  writeFileSync('/app/data/stripe-webhook-secret', created.secret, { mode: 0o600 });
  console.log(
    `Webhook endpoint created: ${created.id} — secret saved to /app/data/stripe-webhook-secret (not printed)`,
  );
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
        ['STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_PRO_ANNUAL', 'STRIPE_PRICE_ENTERPRISE_MONTHLY'].map(
          async (env) => {
            const price = await stripe.prices.retrieve(ids[env]);
            return {
              product: typeof price.product === 'string' ? price.product : price.product.id,
              prices: [price.id],
            };
          },
        ),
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
