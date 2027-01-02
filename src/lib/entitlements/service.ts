import type { FeatureKey } from './features';
import { PLANS, PLAN_ORDER, type PlanId, type PlanLimits } from './plans';

/**
 * The entity whose entitlements are being checked. Resolved from the session
 * on the server (services/auth) — anonymous visitors are on the free plan.
 */
export interface EntitlementSubject {
  planId: PlanId;
}

export const ANONYMOUS: EntitlementSubject = Object.freeze({ planId: 'free' });

export class EntitlementError extends Error {
  readonly code = 'UPGRADE_REQUIRED';
  constructor(
    readonly feature: FeatureKey,
    readonly requiredPlan: PlanId,
  ) {
    super(`Feature "${feature}" requires the ${PLANS[requiredPlan].name} plan`);
  }
}

/**
 * Single authority for Free vs Pro decisions. UI and API routes must go
 * through this instead of checking plan ids directly.
 */
export const EntitlementService = {
  can(subject: EntitlementSubject, feature: FeatureKey): boolean {
    return PLANS[subject.planId].features.includes(feature);
  },

  /** Throws EntitlementError if the subject lacks the feature. Use in API routes. */
  assert(subject: EntitlementSubject, feature: FeatureKey): void {
    if (!this.can(subject, feature)) throw new EntitlementError(feature, this.requiredPlan(feature));
  },

  limit<K extends keyof PlanLimits>(subject: EntitlementSubject, key: K): PlanLimits[K] {
    return PLANS[subject.planId].limits[key];
  },

  /**
   * True when the subject already has as many active sessions as its plan allows, so a new sign-in
   * must be refused (Enterprise: 4). Free and Pro have no limit.
   */
  sessionLimitReached(subject: EntitlementSubject, activeSessions: number): boolean {
    const max = this.limit(subject, 'maxSessions');
    return max !== null && activeSessions >= max;
  },

  /** Cheapest plan that includes the feature. */
  requiredPlan(feature: FeatureKey): PlanId {
    return PLAN_ORDER.find((id) => PLANS[id].features.includes(feature)) ?? 'enterprise';
  },

  /** True when anonymous/free visitors can use the feature (drives FREE/PRO badges). */
  isFree(feature: FeatureKey): boolean {
    return PLANS.free.features.includes(feature);
  },
};
