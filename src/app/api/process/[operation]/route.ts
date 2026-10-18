import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { withCapacity } from '@/services/api/capacity';
import { assertRateLimit } from '@/services/api/rate-limit';
import { attachmentHeader } from '@/services/api/response';
import { resolveRequester } from '@/services/api/subject';
import { assertToolOpen } from '@/services/admin/enforce';
import { trackUsage } from '@/services/admin/usage';
import { readUpload, uploadLimitBytes } from '@/services/api/upload';
import {
  isProcessingConfigured,
  PROCESSING_OPERATIONS,
  runProcessing,
  type ProcessingOperation,
} from '@/services/processing';
import { parseProcessingOptions, PROCESSING_TOOLS } from '@/services/processing/options';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const SUFFIX: Record<ProcessingOperation, string> = {
  ocr: 'ocr',
  repair: 'repaired',
};

/**
 * POST /api/process/{ocr|repair}   multipart: file=<pdf>, options=<JSON>
 * → 200 application/pdf | JSON error. Proxies to the processing worker; nothing is stored here.
 */
export const POST = apiRoute(
  'process',
  async (request: Request, { params }: { params: Promise<{ operation: string }> }) => {
    assertRateLimit(request, 'convert');
    const { operation } = await params;
    if (!(PROCESSING_OPERATIONS as readonly string[]).includes(operation)) {
      throw new ApiError('BAD_REQUEST', 'api.unknownOperation');
    }
    const op = operation as ProcessingOperation;
    const tool = getTool(PROCESSING_TOOLS[op])!;
    if (!isProcessingConfigured())
      throw new ApiError('NOT_CONFIGURED', 'api.toolUnavailable', { tool: tool.name });

    const { subject, userId } = await resolveRequester(request);
    EntitlementService.assert(subject, tool.feature);
    await assertToolOpen(tool.slug, 'server');
    const maxBytes = uploadLimitBytes(EntitlementService.limit(subject, 'cloudFileMb'));
    const { upload, out } = await withCapacity('process', async () => {
      const { upload, form } = await readUpload(request, { kinds: ['pdf'], maxBytes });
      const options = parseProcessingOptions(op, form.get('options'));
      const out = await trackUsage(
        { kind: 'process', tool: tool.slug, provider: 'processing-service', userId, plan: subject.planId },
        () => runProcessing(op, upload.bytes, options, request.signal),
      );
      return { upload, out };
    });
    const name = `${upload.name.replace(/\.[^.]+$/, '')}_${SUFFIX[op]}.pdf`;
    return new Response(out as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': attachmentHeader(name),
        'X-Content-Type-Options': 'nosniff',
        ...NO_STORE,
      },
    });
  },
);
