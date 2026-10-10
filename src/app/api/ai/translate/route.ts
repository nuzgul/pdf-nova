import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured, translateItems } from '@/services/ai/anthropic';
import { parseTranslateRequest } from '@/services/ai/validate';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { resolveSubject } from '@/services/api/subject';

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
  if (!isAiConfigured()) throw new ApiError('NOT_CONFIGURED', 'The AI assistant is not set up on this site.');
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    throw new ApiError('PAYLOAD_TOO_LARGE', 'This part of the document is too long to translate in one go.');
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError('BAD_REQUEST', 'Expected a JSON body.');
  }
  EntitlementService.assert(await resolveSubject(request), getTool('translate-pdf')!.feature);
  const input = parseTranslateRequest(body);
  return Response.json(await translateItems(input, request.signal), { headers: NO_STORE });
});
