import { absoluteUrl } from '@/config/site';
import { isLocale, localizePath } from '@/i18n/config';
import { readOptionalJson } from '@/services/api/body';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { getStripe, isBillingConfigured } from '@/services/billing';
import { usableCustomerForUser } from '@/services/billing/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/billing/portal { locale? } → { url } of the Stripe Customer Portal for the signed-in account's own
 * Stripe customer: payment method, invoices, cancel or resume, plan changes (as configured in Stripe).
 */
export const POST = apiRoute('billing', async (request: Request) => {
  assertRateLimit(request, 'billing');
  assertSameOrigin(request);
  const stripe = getStripe();
  if (!stripe || !isBillingConfigured()) throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');
  const session = await readSession(request.headers);
  if (!session) throw new ApiError('UNAUTHORIZED', 'api.signInToBuy');
  const db = await getAppDatabase();
  let customer: string | null = null;
  try {
    customer = db ? await usableCustomerForUser(db, stripe, session.user.id) : null;
  } catch (error) {
    console.error(
      `[billing] portal customer check failed: ${error instanceof Error ? error.name : 'unknown'}`,
    );
    throw new ApiError('PROVIDER_ERROR', 'api.billingUnavailable');
  }
  if (!customer) throw new ApiError('NOT_FOUND', 'api.noBillingAccount');
  const body = ((await readOptionalJson(request)) ?? {}) as { locale?: unknown };
  const locale = isLocale(body.locale) ? body.locale : 'en';
  try {
    const portal = await stripe.billingPortal.sessions.create({
      customer,
      return_url: absoluteUrl(`${localizePath(locale, '/account')}#billing`),
    });
    return Response.json({ url: portal.url }, { headers: NO_STORE });
  } catch (error) {
    console.error(`[billing] portal failed: ${error instanceof Error ? error.name : 'unknown'}`);
    throw new ApiError('PROVIDER_ERROR', 'api.billingUnavailable');
  }
});
