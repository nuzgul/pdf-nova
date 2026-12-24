import { getTool } from '@/features/tools/registry';
import { EntitlementService } from '@/lib/entitlements/service';
import { ApiError, apiRoute, NO_STORE } from '@/services/api/errors';
import { withCapacity } from '@/services/api/capacity';
import { assertRateLimit, clientAddress } from '@/services/api/rate-limit';
import { attachmentHeader } from '@/services/api/response';
import { resolveRequester } from '@/services/api/subject';
import { assertToolOpen } from '@/services/admin/enforce';
import { trackUsage } from '@/services/admin/usage';
import { readUpload, uploadLimitBytes } from '@/services/api/upload';
import { canConvert, CONVERSION_TOOLS, conversionProviderFor } from '@/services/conversion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

/**
 * POST /api/convert?tool=<slug>   multipart: file=<document>
 * → 200 converted file (attachment) | JSON error (see services/api/errors.ts)
 * The upload is held in memory for this request only. The LibreOffice provider writes it to a
 * private temporary directory under a fixed name and deletes it before the response is sent.
 */
export const POST = apiRoute('convert', async (request: Request) => {
  assertRateLimit(request, 'convert');
  const slug = new URL(request.url).searchParams.get('tool') ?? '';
  const spec = CONVERSION_TOOLS[slug];
  const tool = getTool(slug);
  if (!spec || !tool) throw new ApiError('BAD_REQUEST', 'api.unknownConversion');
  if (!canConvert(slug, true))
    throw new ApiError('NOT_CONFIGURED', 'api.toolUnavailable', { tool: tool.name });

  const { subject, userId } = await resolveRequester(request);
  EntitlementService.assert(subject, spec.feature ?? tool.feature);
  // A provider billed per conversion is for paid plans only: Free runs on the self-hosted converters, or is
  // told the tool needs Pro (402) when only a billed provider could do the job.
  const metered = EntitlementService.can(subject, 'providers.metered');
  if (!canConvert(slug, metered)) EntitlementService.assert(subject, 'providers.metered');
  await assertToolOpen(slug, 'server');
  const maxBytes = uploadLimitBytes(EntitlementService.limit(subject, 'cloudFileMb'));
  // The upload is read inside the cap too: it is what fills the memory (readUpload enforces a minimum speed).
  // One conversion at a time per client address (when the proxy reported one).
  const client = clientAddress(request);
  const { upload, result } = await withCapacity(
    'convert',
    async () => {
      const { upload } = await readUpload(request, { kinds: spec.inputs, maxBytes });
      const provider = conversionProviderFor(upload.kind, spec.target, metered);
      if (!provider) throw new ApiError('NOT_CONFIGURED', 'api.toolUnavailable', { tool: tool.name });
      const result = await trackUsage(
        { kind: 'convert', tool: slug, provider: provider.id, userId, plan: subject.planId },
        () => provider.convert({ ...upload, target: spec.target }, request.signal),
      );
      return { upload, result };
    },
    client === 'unknown' ? undefined : client,
  );

  const base = upload.name.replace(/\.[^.]+$/, '');
  const name = `${base}${spec.target === 'pdfa' ? '_pdfa' : ''}.${result.extension}`;
  return new Response(result.bytes as BodyInit, {
    headers: {
      'Content-Type': result.contentType,
      'Content-Disposition': attachmentHeader(name),
      'X-Content-Type-Options': 'nosniff',
      ...NO_STORE,
    },
  });
});
