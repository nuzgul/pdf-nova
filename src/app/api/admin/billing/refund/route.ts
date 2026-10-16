import { adminRoute, audit, badRequest, readJson } from '@/services/admin/guard';
import { ApiError, NO_STORE } from '@/services/api/errors';
import { billingDeps } from '@/services/billing/server';
import { syncPaymentIntent } from '@/services/billing/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/billing/refund { paymentId, reason }  (billing.refund — Super Admin, Billing manager)
 * Full refund of the remaining amount through the Stripe API. The local row changes only from Stripe's answer
 * (re-read right after, and again by the refund webhooks). Idempotent per payment.
 */
export const POST = adminRoute('billing.refund', async (request, admin) => {
  const body = await readJson(request);
  const paymentId = typeof body.paymentId === 'string' ? body.paymentId : '';
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
  if (!/^pi_[A-Za-z0-9]{8,100}$/.test(paymentId)) badRequest('Unknown payment.');
  if (!reason) badRequest('Give a reason for the refund.');
  const row = admin.db
    .prepare('SELECT status, amount, amount_refunded, user_id FROM billing_payment WHERE id = ?')
    .get(paymentId) as
    { status: string; amount: number; amount_refunded: number; user_id: string | null } | undefined;
  if (!row) throw new ApiError('NOT_FOUND', { text: 'Unknown payment.' });
  if (row.status !== 'succeeded' || row.amount_refunded >= row.amount)
    badRequest('Only a paid, not yet refunded payment can be refunded.');
  const deps = billingDeps(admin.db);
  if (!deps) throw new ApiError('NOT_CONFIGURED', { text: 'Stripe is not configured.' });
  try {
    await deps.stripe.refunds.create(
      { payment_intent: paymentId, reason: 'requested_by_customer', metadata: { by: admin.userId } },
      { idempotencyKey: `pdfnova-refund-${paymentId}-${row.amount_refunded}` },
    );
    const result = await syncPaymentIntent(deps, paymentId);
    audit(
      admin,
      'billing.refund',
      { type: 'payment', id: paymentId },
      `${row.amount - row.amount_refunded} cents — ${reason} — ${result}`,
    );
  } catch (error) {
    const message = error instanceof Error && 'raw' in error ? error.message : 'Stripe refused the refund.';
    throw new ApiError('PROVIDER_ERROR', { text: message.slice(0, 200) });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
});
