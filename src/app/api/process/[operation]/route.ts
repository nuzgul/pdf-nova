import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { attachmentHeader } from '@/services/api/response';
import { resolveSubject } from '@/services/api/subject';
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
      throw new ApiError('BAD_REQUEST', 'Unknown operation.');
    }
    const op = operation as ProcessingOperation;
    const tool = getTool(PROCESSING_TOOLS[op])!;
    if (!isProcessingConfigured())
      throw new ApiError('NOT_CONFIGURED', `${tool.name} is not available on this site yet.`);

    const subject = await resolveSubject(request);
    EntitlementService.assert(subject, tool.feature);
    const maxBytes = uploadLimitBytes(EntitlementService.limit(subject, 'cloudFileMb'));
    const { upload, form } = await readUpload(request, { kinds: ['pdf'], maxBytes });
    const options = parseProcessingOptions(op, form.get('options'));

    const out = await runProcessing(op, upload.bytes, options, request.signal);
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
