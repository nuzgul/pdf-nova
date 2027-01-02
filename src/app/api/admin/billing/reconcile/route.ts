import { adminRoute, audit, readJson } from '@/services/admin/guard';
import { adminError } from '@/services/admin/errors';
import { getUser } from '@/services/admin/users';
import { ApiError, NO_STORE } from '@/services/api/errors';
import { reconcileBilling, resyncUser } from '@/services/billing/reconcile';
import { billingDeps } from '@/services/billing/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

/**
 * POST /api/admin/billing/reconcile {}            (billing.read) — run the daily check against Stripe now
 * POST /api/admin/billing/reconcile { userId }    (billing.read) — re-read one account's subscriptions from Stripe
 * Both only converge local rows and plans on Stripe's own state, so they cannot grant anything Stripe does not
 * report. Audited.
 */
export const POST = adminRoute('billing.read', async (request, admin) => {
  const body = await readJson(request);
  const deps = billingDeps(admin.db);
  if (!deps) throw adminError('NOT_CONFIGURED', 'stripeOff');
  try {
    if (typeof body.userId === 'string') {
      const user = getUser(admin.db, body.userId);
      if (!user) throw adminError('NOT_FOUND', 'noSuchUser');
      const result = await resyncUser(deps, user.id);
      audit(admin, 'billing.resync', { type: 'user', id: user.id }, `${user.email}: ${result.join('; ')}`);
    } else {
      const r = await reconcileBilling(deps);
      audit(
        admin,
        'billing.reconcile',
        { type: 'billing', id: r.mode },
        `${r.checked} checked, ${r.changed} changed, ${r.errors} errors`,
      );
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && 'raw' in error)
      throw new ApiError('PROVIDER_ERROR', { text: error.message.slice(0, 200) });
    throw error;
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
});
