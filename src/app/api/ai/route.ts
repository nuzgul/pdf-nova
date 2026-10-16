import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured, runDocumentTask } from '@/services/ai/provider';
import type { AiResponseBody } from '@/services/ai/types';
import { parseAiRequest } from '@/services/ai/validate';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { assertAiCap, assertToolOpen } from '@/services/admin/enforce';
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
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'api.aiTooLong');
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError('BAD_REQUEST', 'api.expectedJson');
  }
  const { tool: slug, ...input } = parseAiRequest(body);
  const tool = getTool(slug)!;
  const { subject, userId } = await resolveRequester(request);
  EntitlementService.assert(subject, tool.feature);
  await assertToolOpen(slug, 'ai');
  await assertAiCap(userId);

  const result: AiResponseBody = await trackUsage(
    { kind: 'ai', tool: slug, userId, plan: subject.planId },
    () => runDocumentTask(input, request.signal),
  );
  return Response.json(result, { headers: NO_STORE });
});
