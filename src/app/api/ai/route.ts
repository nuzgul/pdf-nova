import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured, runDocumentTask } from '@/services/ai/provider';
import type { AiResponseBody } from '@/services/ai/types';
import { parseAiRequest } from '@/services/ai/validate';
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

/** Upper bound on the JSON body (page text is limited to AI_LIMITS.totalChars characters). */
const MAX_BODY_BYTES = 8 * 1024 * 1024;

/**
 * POST /api/ai   JSON: AiRequestBody (page text extracted in the browser — no PDF upload)
 * → 200 AiResponseBody { segments: [{ text, citations: [{ document, page, endPage, quote }] }] }
 */
export const POST = apiRoute('ai', async (request: Request) => {
  assertRateLimit(request, 'ai');
  if (!isAiConfigured()) throw new ApiError('NOT_CONFIGURED', 'api.aiNotConfigured');
  // Who is asking is checked before the (up to 8 MB) body is read: plans without AI are refused for free.
  const { subject, userId } = await resolveRequester(request);
  if (EntitlementService.limit(subject, 'aiMonthlyTokens') === 0) {
    EntitlementService.assert(subject, getTool('ask-pdf')!.feature);
  }
  if (userId) assertAccountRateLimit(userId, 'ai');
  await assertAiCap(userId);
  await assertAiAllowance(subject, userId);
  const body = await readLimitedJson(request, MAX_BODY_BYTES, 'api.aiTooLong');
  const { tool: slug, ...input } = parseAiRequest(body);
  const tool = getTool(slug)!;
  EntitlementService.assert(subject, tool.feature);
  await assertToolOpen(slug, 'ai');

  const result: AiResponseBody = await withCapacity(
    'ai',
    () =>
      trackUsage({ kind: 'ai', tool: slug, userId, plan: subject.planId }, () =>
        runDocumentTask(input, request.signal),
      ),
    aiClient(request, userId),
    AI_SLOTS_PER_CLIENT,
  );
  return Response.json(result, { headers: NO_STORE });
});
