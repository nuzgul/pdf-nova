import 'server-only';
import Stripe from 'stripe';
import { getServerEnv } from '@/lib/env';
import { PRODUCT_KEYS, PRODUCTS, type ProductKey } from './catalog';

/**
 * Stripe configuration, read from the server .env only (never sent to the browser). Billing is "configured"
 * when the secret key, the webhook signing secret and at least one Price id are set. The key decides the mode:
 * sk_test_/rk_test_ = Stripe test mode (no real money), sk_live_/rk_live_ = live payments.
 */
export function billingEnv() {
  const env = getServerEnv();
  return {
    secretKey: env.STRIPE_SECRET_KEY?.trim() || undefined,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET?.trim() || undefined,
    prices: {
      STRIPE_PRICE_PRO_MONTHLY: env.STRIPE_PRICE_PRO_MONTHLY?.trim() || undefined,
      STRIPE_PRICE_PRO_ANNUAL: env.STRIPE_PRICE_PRO_ANNUAL?.trim() || undefined,
      STRIPE_PRICE_PASS_7DAY: env.STRIPE_PRICE_PASS_7DAY?.trim() || undefined,
      STRIPE_PRICE_LIFETIME: env.STRIPE_PRICE_LIFETIME?.trim() || undefined,
      STRIPE_PRICE_ENTERPRISE_MONTHLY: env.STRIPE_PRICE_ENTERPRISE_MONTHLY?.trim() || undefined,
    },
    automaticTax: env.STRIPE_AUTOMATIC_TAX === '1',
  };
}

export function billingMode(): 'live' | 'test' | null {
  const key = billingEnv().secretKey;
  if (!key) return null;
  return /^(sk|rk)_live_/.test(key) ? 'live' : 'test';
}

/** `livemode` value of the rows that count for the configured key (1 live, 0 test), or null without a key. */
export function currentLivemode(): 0 | 1 | null {
  const mode = billingMode();
  return mode === null ? null : mode === 'live' ? 1 : 0;
}

/** Products whose Stripe Price id is configured. */
export function availableProducts(): ProductKey[] {
  const { prices } = billingEnv();
  return PRODUCT_KEYS.filter((k) => Boolean(prices[PRODUCTS[k].priceEnv]));
}

export function isBillingConfigured(): boolean {
  const env = billingEnv();
  return Boolean(env.secretKey && env.webhookSecret && availableProducts().length);
}

const globalState = globalThis as typeof globalThis & { __pdfNovaStripe?: { key: string; client: Stripe } };

/** The Stripe client for the configured key, or null when billing is off. */
export function getStripe(): Stripe | null {
  const key = billingEnv().secretKey;
  if (!key) return null;
  if (globalState.__pdfNovaStripe?.key !== key)
    globalState.__pdfNovaStripe = {
      key,
      client: new Stripe(key, { appInfo: { name: 'PDF NOVA' }, maxNetworkRetries: 2, timeout: 20_000 }),
    };
  return globalState.__pdfNovaStripe.client;
}

/** Optional public contact for enterprise enquiries (SALES_CONTACT_EMAIL). */
export function salesContactEmail(): string | undefined {
  const value = getServerEnv().SALES_CONTACT_EMAIL;
  return value && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) ? value : undefined;
}
