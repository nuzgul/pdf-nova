import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured, translateItems } from '@/services/ai/provider';
import { parseTranslateRequest } from '@/services/ai/validate';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { readLimitedJson } from '@/services/api/body';
import { AI_SLOTS_PER_CLIENT, aiClient, withCapacity } from '@/services/api/capacity';
import { assertAccountRateLimit, assertRateLimit } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { assertAiAllowance, assertAiCap, assertToolOpen } from '@/services/admin/enforce';
import { trackUsage } from '@/services/admin/usage';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/** Upper bound on the JSON body (one batch is limited to TRANSLATE_LIMITS.requestChars characters). */
const MAX_BODY_BYTES = 512 * 1024;

/**
 * POST /api/ai/translate   JSON: TranslateRequestBody (one batch of page text extracted in the browser)
 * → 200 TranslateResponseBody { items: [{ id, text }], sourceLanguage }
 */
export const POST = apiRoute('ai', async (request: Request) => {
  assertRateLimit(request, 'ai');
  if (!isAiConfigured()) throw new ApiError('NOT_CONFIGURED', 'api.aiNotConfigured');
  // Entitlement and caps first, so plans without AI never get their body read.
  const { subject, userId } = await resolveRequester(request);
  EntitlementService.assert(subject, getTool('translate-pdf')!.feature);
  await assertToolOpen('translate-pdf', 'ai');
  if (userId) assertAccountRateLimit(userId, 'ai');
  await assertAiCap(userId);
  await assertAiAllowance(subject, userId);
  const input = parseTranslateRequest(await readLimitedJson(request, MAX_BODY_BYTES, 'api.translateTooLong'));
  const result = await withCapacity(
    'ai',
    () =>
      trackUsage({ kind: 'ai', tool: 'translate-pdf', userId, plan: subject.planId }, () =>
        translateItems(input, request.signal),
      ),
    aiClient(request, userId),
    AI_SLOTS_PER_CLIENT,
  );
  return Response.json(result, { headers: NO_STORE });
});
