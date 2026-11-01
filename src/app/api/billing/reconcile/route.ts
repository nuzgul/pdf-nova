import { readOptionalJson } from '@/services/api/body';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { getAppDatabase } from '@/services/auth/instance';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { planSources } from '@/services/billing/entitlements';
import { billingDeps } from '@/services/billing/server';
import { syncCheckoutSession } from '@/services/billing/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/billing/reconcile { sessionId } — called by the account page after Stripe sends the buyer back. The
 * redirect itself proves nothing: the server fetches the Checkout Session from Stripe, checks it belongs to the
 * signed-in account, and applies Stripe's state exactly as the webhook would (whichever comes first wins; both
 * are idempotent). Returns the account's plan afterwards.
 */
export const POST = apiRoute('billing', async (request: Request) => {
  assertRateLimit(request, 'billing');
  assertSameOrigin(request);
  const session = await readSession(request.headers);
  if (!session) throw new ApiError('UNAUTHORIZED', 'api.signInToBuy');
  const db = await getAppDatabase();
  const deps = db ? billingDeps(db) : null;
  if (!db || !deps) throw new ApiError('NOT_CONFIGURED', 'api.billingNotConfigured');
  const body = ((await readOptionalJson(request)) ?? {}) as { sessionId?: unknown };
  if (typeof body.sessionId !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(body.sessionId))
    throw new ApiError('BAD_REQUEST', 'api.checkoutNotFound');
  try {
    const { paid } = await syncCheckoutSession(deps, body.sessionId, session.user.id);
    return Response.json({ paid, plan: planSources(db, session.user.id).plan }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof Error && /another account/.test(error.message))
      throw new ApiError('NOT_FOUND', 'api.checkoutNotFound');
    console.error(`[billing] reconcile failed: ${error instanceof Error ? error.name : 'unknown'}`);
    throw new ApiError('PROVIDER_ERROR', 'api.billingUnavailable');
  }
});
