import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TOOLS } from '@/features/tools/registry';
import { PLANS } from '@/lib/entitlements/plans';
import { ANONYMOUS, EntitlementService } from '@/lib/entitlements/service';
import type { UploadKind } from '@/services/api/upload';
import type { ConversionTarget } from './types';

const KINDS: UploadKind[] = ['pdf', 'word', 'excel', 'powerpoint', 'html'];
const TARGETS: ConversionTarget[] = ['pdf', 'pdfa', 'docx', 'xlsx', 'pptx'];

beforeEach(() => {
  vi.resetModules();
  for (const name of [
    'GOTENBERG_URL',
    'LIBREOFFICE_PATH',
    'CLOUDCONVERT_API_KEY',
    'ANONYMOUS_PLAN',
    'STRIPE_SECRET_KEY',
  ])
    vi.stubEnv(name, undefined);
});
afterEach(() => vi.unstubAllEnvs());

// Owner rule (2026-11-13): a Free user must not be able to create a provider bill.
describe('Free never reaches a provider billed per use', () => {
  it('has no AI feature, no AI tokens and no billed conversion provider on the Free plan', () => {
    expect(EntitlementService.can(ANONYMOUS, 'providers.metered')).toBe(false);
    expect(EntitlementService.limit(ANONYMOUS, 'aiMonthlyTokens')).toBe(0);
    expect(PLANS.free.features.filter((feature) => feature.startsWith('ai.'))).toEqual([]);
    const aiTools = TOOLS.filter((tool) => tool.backend === 'ai');
    expect(aiTools.length).toBeGreaterThan(0);
    for (const tool of aiTools)
      expect(EntitlementService.can(ANONYMOUS, tool.feature), tool.slug).toBe(false);
  });

  it('never picks CloudConvert for a Free request, even when it is the only converter', async () => {
    vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
    const { CONVERSION_TOOLS, canConvert, conversionProviderFor } = await import('./index');
    for (const kind of KINDS)
      for (const target of TARGETS) expect(conversionProviderFor(kind, target, false)).toBeNull();
    for (const slug of Object.keys(CONVERSION_TOOLS)) expect(canConvert(slug, false), slug).toBe(false);
    expect(conversionProviderFor('word', 'pdf', true)?.id).toBe('cloudconvert');
  });

  it('keeps Free conversions on the self-hosted converter when both are configured', async () => {
    vi.stubEnv('GOTENBERG_URL', 'http://gotenberg:3000');
    vi.stubEnv('CLOUDCONVERT_API_KEY', 'test-only');
    const { canConvert, conversionProviderFor } = await import('./index');
    expect(conversionProviderFor('word', 'pdf', false)?.id).toBe('gotenberg');
    expect(canConvert('word-to-pdf', false)).toBe(true);
    // PDF → Word on the server exists only at CloudConvert: paid plans get it, Free does not.
    expect(conversionProviderFor('pdf', 'docx', false)).toBeNull();
    expect(conversionProviderFor('pdf', 'docx', true)?.id).toBe('cloudconvert');
  });

  it('ignores ANONYMOUS_PLAN=pro on a deployment that sells plans', async () => {
    vi.stubEnv('ANONYMOUS_PLAN', 'pro');
    const staging = await import('@/services/api/subject');
    expect(staging.getAnonymousSubject().planId).toBe('pro');
    vi.resetModules();
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_dummy');
    const selling = await import('@/services/api/subject');
    expect(selling.getAnonymousSubject().planId).toBe('free');
  });
});
