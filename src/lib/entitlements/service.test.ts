import { describe, expect, it } from 'vitest';
import { FEATURES } from './features';
import { PLANS, PLAN_ORDER } from './plans';
import { ANONYMOUS, EntitlementError, EntitlementService } from './service';

const free = ANONYMOUS;
const pro = { planId: 'pro' as const };
const enterprise = { planId: 'enterprise' as const };

describe('EntitlementService', () => {
  it('keeps AI for paying plans and refuses it to Free with the cheapest plan that has it', () => {
    expect(EntitlementService.can(free, 'ai.chat')).toBe(false);
    expect(EntitlementService.can(pro, 'ai.chat')).toBe(true);
    expect(EntitlementService.can(enterprise, 'ai.translate')).toBe(true);
    expect(() => EntitlementService.assert(free, 'ai.summarize')).toThrow(EntitlementError);
    try {
      EntitlementService.assert(free, 'ai.summarize');
    } catch (error) {
      expect((error as EntitlementError).requiredPlan).toBe('pro');
    }
    expect(() => EntitlementService.assert(pro, 'ai.summarize')).not.toThrow();
  });

  it('never takes a feature away on a higher plan', () => {
    for (const feature of FEATURES)
      for (let i = 1; i < PLAN_ORDER.length; i++)
        if (PLANS[PLAN_ORDER[i - 1]].features.includes(feature))
          expect(PLANS[PLAN_ORDER[i]].features, `${PLAN_ORDER[i]} lacks ${feature}`).toContain(feature);
  });

  it('gives each plan its own limits and the Enterprise session cap', () => {
    expect(EntitlementService.limit(free, 'aiMonthlyTokens')).toBe(0);
    expect(EntitlementService.limit(pro, 'aiMonthlyTokens')).toBe(2_000_000);
    expect(EntitlementService.limit(enterprise, 'aiMonthlyTokens')).toBe(10_000_000);
    expect(EntitlementService.limit(free, 'cloudFileMb')).toBeLessThan(
      EntitlementService.limit(pro, 'cloudFileMb'),
    );
    expect(EntitlementService.sessionLimitReached(pro, 50)).toBe(false);
    expect(EntitlementService.sessionLimitReached(enterprise, 3)).toBe(false);
    expect(EntitlementService.sessionLimitReached(enterprise, 4)).toBe(true);
  });

  it('marks a feature free only when the Free plan includes it', () => {
    expect(EntitlementService.isFree('ai.chat')).toBe(false);
    for (const feature of PLANS.free.features) expect(EntitlementService.isFree(feature)).toBe(true);
  });
});
