import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured, translateItems } from '@/services/ai/provider';
import { parseTranslateRequest } from '@/services/ai/validate';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { resolveRequester } from '@/services/api/subject';
import { assertAiCap, assertToolOpen } from '@/services/admin/enforce';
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
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'api.translateTooLong');
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError('BAD_REQUEST', 'api.expectedJson');
  }
  const { subject, userId } = await resolveRequester(request);
  EntitlementService.assert(subject, getTool('translate-pdf')!.feature);
  await assertToolOpen('translate-pdf', 'ai');
  await assertAiCap(userId);
  const input = parseTranslateRequest(body);
  const result = await trackUsage({ kind: 'ai', tool: 'translate-pdf', userId, plan: subject.planId }, () =>
    translateItems(input, request.signal),
  );
  return Response.json(result, { headers: NO_STORE });
});
