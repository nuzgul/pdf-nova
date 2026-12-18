'use client';
import { useEffect, useState } from 'react';
import { withBasePath } from '@/config/base-path';
import type { FeatureKey } from '@/lib/entitlements/features';
import { PLANS, type PlanId } from '@/lib/entitlements/plans';
import { EntitlementService } from '@/lib/entitlements/service';

/**
 * Whether the visitor's plan has every feature in `features`, asked when the paid action is used so a slow or failed
 * /api/account/me never lets one through (fails closed: unknown means not included). The API routes check again on
 * the server where the action costs money (the AI review); the PDF itself is made in the browser.
 */
export async function planAllows(features: FeatureKey[]): Promise<{ allowed: boolean; signedIn: boolean }> {
  try {
    const response = await fetch(withBasePath('/api/account/me'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const body = (response.ok ? await response.json() : null) as { plan?: string; user?: unknown } | null;
    const planId: PlanId = body?.plan && body.plan in PLANS ? (body.plan as PlanId) : 'free';
    return {
      allowed: features.every((f) => EntitlementService.can({ planId }, f)),
      signedIn: Boolean(body?.user),
    };
  } catch {
    return { allowed: false, signedIn: false };
  }
}

/** Name of the cheapest plan that includes the feature (for "needs the Pro plan"). */
export const planNameFor = (feature: FeatureKey): string =>
  PLANS[EntitlementService.requiredPlan(feature)].name;

/** The visitor's plan, fetched once for the page (null while unknown or when /api/account/me fails). */
export function useAccount(): { planId: PlanId | null; signedIn: boolean } {
  const [me, setMe] = useState<{ planId: PlanId | null; signedIn: boolean }>({
    planId: null,
    signedIn: false,
  });
  useEffect(() => {
    let active = true;
    fetch(withBasePath('/api/account/me'), { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { plan?: string; user?: unknown } | null) => {
        if (active && body?.plan && body.plan in PLANS)
          setMe({ planId: body.plan as PlanId, signedIn: Boolean(body.user) });
      })
      .catch(() => {}); // unknown: the click still asks again and fails closed
    return () => {
      active = false;
    };
  }, []);
  return me;
}

/** Whether the known plan lacks the feature (false while unknown: the paid click checks again). */
export const lacks = (planId: PlanId | null, feature: FeatureKey): boolean =>
  planId !== null && !EntitlementService.can({ planId }, feature);
