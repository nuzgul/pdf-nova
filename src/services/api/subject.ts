import 'server-only';
import { ANONYMOUS, type EntitlementSubject } from '@/lib/entitlements/service';
import { getServerEnv } from '@/lib/env';

/**
 * Who is making this request, for entitlement checks.
 *
 * Accounts are not implemented yet, so every request is anonymous and gets the
 * plan named by ANONYMOUS_PLAN (default "free"). When auth lands, read the
 * session from the request here and return the user's plan — routes already
 * pass the request, so they don't need to change.
 */
export function resolveSubject(request: Request): EntitlementSubject {
  void request; // reserved for session lookup
  return getAnonymousSubject();
}

/** The same visitor plan drives static tool availability and API authorization until auth exists. */
export function getAnonymousSubject(): EntitlementSubject {
  const plan = getServerEnv().ANONYMOUS_PLAN;
  if (plan === 'pro' || plan === 'enterprise') return { planId: plan };
  return ANONYMOUS;
}
