import type { PlanId } from '@/lib/entitlements/plans';

/**
 * What PDF NOVA sells (owner's prices, 2026-10-16). Each product grants an entitlement plan from plans.ts:
 * Lifetime is a one-time purchase of the Pro entitlement, not a separate plan. Amounts are in cents and are
 * checked against the Stripe Price before every checkout, so a misconfigured Price id can never charge a
 * different amount. Pure module (no server-only imports) so it is unit-tested directly.
 */
export type ProductKey = 'pro-monthly' | 'lifetime' | 'enterprise-monthly';

export interface Product {
  key: ProductKey;
  plan: Exclude<PlanId, 'free'>;
  mode: 'subscription' | 'payment';
  amount: number;
  currency: 'usd';
  interval: 'month' | null;
  /** Server .env variable holding the Stripe Price id. */
  priceEnv: 'STRIPE_PRICE_PRO_MONTHLY' | 'STRIPE_PRICE_LIFETIME' | 'STRIPE_PRICE_ENTERPRISE_MONTHLY';
}

export const PRODUCTS: Record<ProductKey, Product> = {
  'pro-monthly': {
    key: 'pro-monthly',
    plan: 'pro',
    mode: 'subscription',
    amount: 299,
    currency: 'usd',
    interval: 'month',
    priceEnv: 'STRIPE_PRICE_PRO_MONTHLY',
  },
  lifetime: {
    key: 'lifetime',
    plan: 'pro',
    mode: 'payment',
    amount: 19900,
    currency: 'usd',
    interval: null,
    priceEnv: 'STRIPE_PRICE_LIFETIME',
  },
  'enterprise-monthly': {
    key: 'enterprise-monthly',
    plan: 'enterprise',
    mode: 'subscription',
    amount: 1999,
    currency: 'usd',
    interval: 'month',
    priceEnv: 'STRIPE_PRICE_ENTERPRISE_MONTHLY',
  },
};

export const PRODUCT_KEYS = Object.keys(PRODUCTS) as ProductKey[];

export function isProductKey(value: unknown): value is ProductKey {
  return typeof value === 'string' && (PRODUCT_KEYS as string[]).includes(value);
}

/** The product a configured Stripe Price id belongs to, or null. */
export function productForPrice(
  priceId: string | null | undefined,
  env: Partial<Record<Product['priceEnv'], string>>,
): Product | null {
  if (!priceId) return null;
  return PRODUCT_KEYS.map((k) => PRODUCTS[k]).find((p) => env[p.priceEnv] === priceId) ?? null;
}

/** Whether a Stripe Price matches the catalogue (amount, currency, one-time vs monthly). */
export function priceMatches(
  product: Product,
  price: {
    unit_amount: number | null;
    currency: string;
    recurring: { interval: string } | null;
    active: boolean;
  },
): boolean {
  return (
    price.active &&
    price.unit_amount === product.amount &&
    price.currency === product.currency &&
    (product.interval === null ? price.recurring === null : price.recurring?.interval === product.interval)
  );
}

export const formatAmount = (cents: number, currency: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
