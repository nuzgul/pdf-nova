import type { Locale } from '@/i18n/config';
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

const CONSENT: Record<Locale, { subscription: string; payment: string }> = {
  en: {
    subscription:
      'I agree to the [Terms of Use]({terms}) and ask PDF NOVA to start my subscription now. It renews every month until I cancel. If I withdraw within 14 days, I pay only for the days already used.',
    payment:
      'I agree to the [Terms of Use]({terms}) and ask for immediate access to PDF NOVA Pro Lifetime. I understand that I lose my 14-day right of withdrawal as soon as access starts.',
  },
  fr: {
    subscription:
      'J’accepte les [Conditions d’utilisation]({terms}) et je demande que mon abonnement PDF NOVA commence maintenant. Il se renouvelle chaque mois jusqu’à ma résiliation. Si je me rétracte dans les 14 jours, je ne paie que les jours déjà utilisés.',
    payment:
      'J’accepte les [Conditions d’utilisation]({terms}) et je demande l’accès immédiat à PDF NOVA Pro à vie. Je reconnais perdre mon droit de rétractation de 14 jours dès le début de l’accès.',
  },
  es: {
    subscription:
      'Acepto las [Condiciones de uso]({terms}) y solicito que mi suscripción a PDF NOVA empiece ahora. Se renueva cada mes hasta que la cancele. Si desisto en un plazo de 14 días, solo pago los días ya utilizados.',
    payment:
      'Acepto las [Condiciones de uso]({terms}) y solicito acceso inmediato a PDF NOVA Pro de por vida. Entiendo que pierdo mi derecho de desistimiento de 14 días en cuanto empieza el acceso.',
  },
  de: {
    subscription:
      'Ich akzeptiere die [Nutzungsbedingungen]({terms}) und verlange, dass mein PDF NOVA-Abonnement sofort beginnt. Es verlängert sich jeden Monat, bis ich kündige. Wenn ich innerhalb von 14 Tagen widerrufe, zahle ich nur die bereits genutzten Tage.',
    payment:
      'Ich akzeptiere die [Nutzungsbedingungen]({terms}) und verlange sofortigen Zugang zu PDF NOVA Pro Lifetime. Mir ist bekannt, dass ich mein 14-tägiges Widerrufsrecht mit Beginn des Zugangs verliere.',
  },
  it: {
    subscription:
      'Accetto le [Condizioni d’uso]({terms}) e chiedo che il mio abbonamento PDF NOVA inizi subito. Si rinnova ogni mese finché non lo disdico. Se recedo entro 14 giorni, pago solo i giorni già utilizzati.',
    payment:
      'Accetto le [Condizioni d’uso]({terms}) e chiedo l’accesso immediato a PDF NOVA Pro a vita. Riconosco di perdere il diritto di recesso di 14 giorni non appena inizia l’accesso.',
  },
  ar: {
    subscription:
      'أوافق على [شروط الاستخدام]({terms}) وأطلب بدء اشتراكي في PDF NOVA الآن. يتجدد الاشتراك كل شهر حتى ألغيه. إذا انسحبت خلال 14 يومًا، أدفع فقط مقابل الأيام المستخدمة.',
    payment:
      'أوافق على [شروط الاستخدام]({terms}) وأطلب الوصول الفوري إلى PDF NOVA Pro مدى الحياة. وأقر بأنني أفقد حقي في الانسحاب خلال 14 يومًا بمجرد بدء الوصول.',
  },
};

/**
 * Text of the required checkbox on the Stripe Checkout page (EU consumer law: the buyer expressly asks for the
 * digital service to start now and acknowledges the effect on the 14-day withdrawal right). Stripe renders the
 * Markdown link; the message limit is 1200 characters.
 */
export function checkoutConsent(product: Product, locale: Locale, termsUrl: string): string {
  return CONSENT[locale][product.mode].replace('{terms}', termsUrl);
}
