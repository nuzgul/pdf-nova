import { EntitlementService } from '@/lib/entitlements/service';
import { isAiConfigured } from '@/services/ai/provider';
import { parseResumeRequest, runResumeTask } from '@/services/ai/resume';
import { RESUME_AI_LIMITS } from '@/services/ai/resume-types';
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

/** Resume text and job ad at their limits, with JSON escaping and the envelope, fit well inside this. */
const MAX_BODY_BYTES = (RESUME_AI_LIMITS.textChars + RESUME_AI_LIMITS.jobAdChars) * 6 + 4096;

/**
 * POST /api/ai/resume   JSON: ResumeAiRequest { mode: 'review' | 'import', text, jobAd?, locale? }
 * → 200 ResumeAiResponse { mode: 'review', review } | { mode: 'import', resume }
 * Pro only (`resume.ai-review`): checked here on the server, before the body is read.
 */
export const POST = apiRoute('ai-resume', async (request: Request) => {
  assertRateLimit(request, 'ai');
  if (!isAiConfigured()) throw new ApiError('NOT_CONFIGURED', 'api.aiNotConfigured');
  const { subject, userId } = await resolveRequester(request);
  EntitlementService.assert(subject, 'resume.ai-review');
  await assertToolOpen('resume-builder', 'ai');
  if (userId) assertAccountRateLimit(userId, 'ai');
  await assertAiCap(userId);
  await assertAiAllowance(subject, userId);
  const input = parseResumeRequest(await readLimitedJson(request, MAX_BODY_BYTES, 'api.aiTooLong'));
  const result = await withCapacity(
    'ai',
    () =>
      trackUsage({ kind: 'ai', tool: 'resume-builder', userId, plan: subject.planId }, () =>
        runResumeTask(input, request.signal),
      ),
    aiClient(request, userId),
    AI_SLOTS_PER_CLIENT,
  );
  return Response.json(result, { headers: NO_STORE });
});
