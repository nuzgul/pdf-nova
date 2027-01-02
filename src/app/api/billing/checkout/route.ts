import { absoluteUrl, siteConfig } from '@/config/site';
import { getTool } from '@/features/tools/registry';
import { isAdminAccount, recordFunnel, taggedSource } from '@/services/analytics/analytics';
import { isLocale, localizePath } from '@/i18n/config';
import { readLimitedJson } from '@/services/api/body';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { checkoutConsent, isProductKey, PRODUCTS, priceMatches } from '@/services/billing/catalog';
import { planSources } from '@/services/billing/entitlements';
import { billingEnv, billingMode, getStripe, isBillingConfigured } from '@/services/billing';
import { customerForUser, linkCustomer, usableCustomerForUser } from '@/services/billing/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/billing/checkout  { product: ProductKey (catalog.ts), locale? }
 * → { url } of a Stripe-hosted Checkout page. The browser names a product only: the Price id comes from the
 * server .env and its amount is checked against the catalogue. Nothing is granted here — the plan changes only
 * when Stripe confirms the payment (webhook / server-side reconcile).
 */
export const POST = apiRoute('billing', async (request: Request) => {
  assertRateLimit(request, 'billing');
  assertSameOrigin(request);
  const stripe = getStripe();
  if (!stripe || !isBillingConfigured()) throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');
  const body = ((await readLimitedJson(request, 16 * 1024, 'api.requestTooLarge')) ?? {}) as {
    product?: unknown;
    locale?: unknown;
    src?: unknown;
    tool?: unknown;
  };
  if (!isProductKey(body.product)) throw new ApiError('BAD_REQUEST', 'api.billingNotConfigured');
  const product = PRODUCTS[body.product];
  const priceId = billingEnv().prices[product.priceEnv];
  if (!priceId) throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');

  const session = await readSession(request.headers);
  if (!session) throw new ApiError('UNAUTHORIZED', 'api.signInToBuy');
  if (!session.user.emailVerified) throw new ApiError('FORBIDDEN', 'api.verifyEmailToBuy');
  const db = await getAppDatabase();
  if (!db) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  // Stripe TEST keys on a real site: only active admins may run a sandbox checkout (see services/billing/open.ts).
  if (
    billingMode() !== 'live' &&
    !db.prepare("SELECT 1 FROM admin_member WHERE user_id = ? AND status = 'active'").get(session.user.id)
  )
    throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');

  // No second subscription while one is running (change plans in the Stripe portal), no second Lifetime, no pass
  // on top of either (a pass can stack on a running pass).
  const owned = planSources(db, session.user.id);
  if (owned.subscription || (owned.lifetime && product.plan === 'pro'))
    throw new ApiError('BAD_REQUEST', 'api.alreadySubscribed');

  // Optional funnel attribution: a source host and a tool slug, nothing else is kept.
  const source = taggedSource(body.src, new URL(siteConfig.url).hostname);
  const tool = typeof body.tool === 'string' && getTool(body.tool) ? body.tool : null;
  const locale = isLocale(body.locale) ? body.locale : 'en';
  try {
    const price = await stripe.prices.retrieve(priceId);
    if (!priceMatches(product, price)) {
      console.error(`[billing] Stripe price for ${product.key} does not match the catalogue`);
      throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');
    }
    // A dropped (deleted) customer link changes the key, so Stripe does not replay the cached deleted customer.
    const previous = customerForUser(db, session.user.id);
    let customer = await usableCustomerForUser(db, stripe, session.user.id);
    if (!customer) {
      customer = (
        await stripe.customers.create(
          {
            email: session.user.email,
            name: session.user.name || undefined,
            metadata: { userId: session.user.id },
          },
          { idempotencyKey: `pdfnova-customer-${session.user.id}-${previous ?? 'new'}` },
        )
      ).id;
      linkCustomer(db, session.user.id, customer);
    }
    const metadata = {
      userId: session.user.id,
      product: product.key,
      ...(source ? { source } : {}),
      ...(tool ? { tool } : {}),
    };
    const tax = billingEnv().automaticTax;
    const checkout = await stripe.checkout.sessions.create({
      mode: product.mode,
      customer,
      client_reference_id: session.user.id,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata,
      ...(product.mode === 'subscription'
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata }, invoice_creation: { enabled: true } }),
      allow_promotion_codes: true,
      // Required checkbox; Stripe refuses the session unless the Terms URL is set in Settings → Public details.
      consent_collection: { terms_of_service: 'required' },
      custom_text: {
        terms_of_service_acceptance: {
          message: checkoutConsent(
            product,
            locale,
            absoluteUrl(`${localizePath(locale, '/terms')}#web-purchases`),
          ),
        },
      },
      ...(tax
        ? { automatic_tax: { enabled: true }, customer_update: { address: 'auto', name: 'auto' } }
        : {}),
      locale: 'auto',
      success_url: absoluteUrl(
        `${localizePath(locale, '/account')}?checkout=success&session_id={CHECKOUT_SESSION_ID}#billing`,
      ),
      cancel_url: absoluteUrl(`${localizePath(locale, '/pricing')}?checkout=cancelled`),
    });
    if (!checkout.url) throw new ApiError('PROVIDER_ERROR', 'api.billingUnavailable');
    try {
      if (!isAdminAccount(db, session.user.id))
        recordFunnel(db, 'checkout', { product: product.key, tool, source });
    } catch {
      // Analytics never fails a checkout.
    }
    return Response.json({ url: checkout.url }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // Stripe's error code (e.g. resource_missing) says what failed; the message could hold ids, so it is not logged.
    const code = (error as { code?: unknown }).code;
    console.error(
      `[billing] checkout failed: ${error instanceof Error ? error.name : 'unknown'}${typeof code === 'string' ? ` (${code})` : ''}`,
    );
    throw new ApiError('PROVIDER_ERROR', 'api.billingUnavailable');
  }
});
