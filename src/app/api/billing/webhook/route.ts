import { getAppDatabase } from '@/services/auth/instance';
import { billingEnv } from '@/services/billing';
import { billingDeps } from '@/services/billing/server';
import { claimEvent, handleEvent, recordEvent } from '@/services/billing/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 512 * 1024;
const answer = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * POST /api/billing/webhook — Stripe events. The signature (Stripe-Signature header, STRIPE_WEBHOOK_SECRET) is
 * verified on the exact raw body before anything else; unsigned or altered requests get 400 and change nothing.
 * Each event id is processed once (billing_event); a failure answers 500 so Stripe retries later.
 */
export async function POST(request: Request) {
  const db = await getAppDatabase();
  const deps = db ? billingDeps(db) : null;
  const secret = billingEnv().webhookSecret;
  if (!db || !deps || !secret) return answer(503, { error: 'billing not configured' });
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY)
    return answer(413, { error: 'too large' });
  const signature = request.headers.get('stripe-signature');
  const raw = await request.text();
  if (!signature || raw.length > MAX_BODY) return answer(400, { error: 'invalid signature' });
  let event;
  try {
    event = deps.stripe.webhooks.constructEvent(raw, signature, secret);
  } catch {
    return answer(400, { error: 'invalid signature' });
  }
  // One delivery per event id does the work (and sends its e-mails); simultaneous duplicates just acknowledge.
  if (!claimEvent(db, event)) return answer(200, { received: true, duplicate: true });
  try {
    const result = await handleEvent(deps, event);
    recordEvent(db, event, result);
    return answer(200, { received: true });
  } catch (error) {
    const reason = error instanceof Error ? error.name : 'unknown';
    recordEvent(db, event, `error: ${reason}`);
    console.error(`[billing] webhook ${event.type} failed: ${reason}`);
    return answer(500, { error: 'processing failed' });
  }
}
