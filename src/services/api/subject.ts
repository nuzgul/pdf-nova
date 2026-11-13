import 'server-only';
import { hasSessionCookie } from '@/lib/auth/cookies';
import { PLAN_ORDER } from '@/lib/entitlements/plans';
import { ANONYMOUS, type EntitlementSubject } from '@/lib/entitlements/service';
import { getServerEnv } from '@/lib/env';

/**
 * Who is making this request, for entitlement checks.
 *
 * A request with a valid account session gets the signed-in user's plan (read from the account
 * database on the server, never from anything the browser sends). Everyone else is anonymous and gets
 * the plan named by ANONYMOUS_PLAN (default "free"; ignored once STRIPE_SECRET_KEY is set). A signed-in user is never given less than an
 * anonymous visitor, so a staging server with ANONYMOUS_PLAN=pro does not downgrade accounts.
 */
export async function resolveSubject(request: Request): Promise<EntitlementSubject> {
  return (await resolveRequester(request)).subject;
}

/** resolveSubject plus the signed-in account id (null for visitors), for usage telemetry and fair-use caps. */
export async function resolveRequester(
  request: Request,
): Promise<{ subject: EntitlementSubject; userId: string | null }> {
  const anonymous = getAnonymousSubject();
  // Almost every request is anonymous: skip the account module (and its database) entirely for them.
  if (!hasSessionCookie(request.headers.get('cookie'))) return { subject: anonymous, userId: null };
  try {
    const { readSession } = await import('@/services/auth/session');
    const session = await readSession(request.headers);
    if (!session) return { subject: anonymous, userId: null };
    const rank = (id: EntitlementSubject['planId']) => PLAN_ORDER.indexOf(id);
    return {
      subject: {
        planId: rank(session.user.planId) >= rank(anonymous.planId) ? session.user.planId : anonymous.planId,
      },
      userId: session.user.id,
    };
  } catch {
    // An unreadable account database must not take the free tools down: fall back to the visitor plan.
    return { subject: anonymous, userId: null };
  }
}

/** The same visitor plan drives static tool availability and API authorization for visitors without an account. */
export function getAnonymousSubject(): EntitlementSubject {
  const { ANONYMOUS_PLAN: plan, STRIPE_SECRET_KEY: sellsPlans } = getServerEnv();
  // A deployment that sells plans never hands a paid one to visitors: a stray ANONYMOUS_PLAN=pro would open the
  // AI and billed conversion providers to everyone.
  if (!sellsPlans && (plan === 'pro' || plan === 'enterprise')) return { planId: plan };
  return ANONYMOUS;
}
