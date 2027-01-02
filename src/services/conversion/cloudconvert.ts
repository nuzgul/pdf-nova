import 'server-only';
import { ApiError, providerFetch } from '@/services/api/errors';
import { readOutput } from './output';
import { TARGET_TYPES, type ConversionProvider } from './types';

const SYNC_API = 'https://sync.api.cloudconvert.com/v2';
const API = 'https://api.cloudconvert.com/v2';

interface CloudConvertJob {
  data?: {
    id: string;
    status: string;
    tasks?: { name: string; status: string; result?: { files?: { url?: string }[] } }[];
  };
}

/**
 * CloudConvert (https://cloudconvert.com) — hosted API; the only provider here
 * that converts PDF → Word/Excel/PowerPoint. Uses the synchronous jobs endpoint
 * (import/base64 → convert → export/url), downloads the result, then deletes the
 * job so CloudConvert does not keep the files for its default retention period.
 */
export function cloudConvertProvider(apiKey: string): ConversionProvider {
  const headers = { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' };

  return {
    id: 'cloudconvert',
    supports(kind, target) {
      if (target === 'pdfa') return false;
      if (target === 'pdf') return kind !== 'pdf';
      return kind === 'pdf';
    },
    async convert({ bytes, name, target }, signal) {
      const res = await providerFetch(
        'cloudconvert',
        `${SYNC_API}/jobs`,
        {
          method: 'POST',
          headers,
          signal,
          body: JSON.stringify({
            tasks: {
              'import-file': {
                operation: 'import/base64',
                file: Buffer.from(bytes).toString('base64'),
                filename: name,
              },
              'convert-file': { operation: 'convert', input: 'import-file', output_format: target },
              'export-file': { operation: 'export/url', input: 'convert-file' },
            },
          }),
        },
        'api.conversionTimeout',
      );
      const job = (await res.json().catch(() => ({}))) as CloudConvertJob;
      const jobId = job.data?.id;
      try {
        if (res.status === 429) throw new ApiError('RATE_LIMITED', 'api.conversionBusy');
        const url = job.data?.tasks?.find((t) => t.name === 'export-file')?.result?.files?.[0]?.url;
        if (!res.ok || job.data?.status !== 'finished' || !url) {
          console.error(
            `[conversion] cloudconvert job failed (HTTP ${res.status}, status ${job.data?.status ?? 'n/a'})`,
          );
          throw new ApiError('PROVIDER_ERROR', 'api.conversionFailed');
        }
        const file = await providerFetch('cloudconvert download', url, { signal }, 'api.conversionTimeout');
        if (!file.ok) throw new ApiError('PROVIDER_ERROR', 'api.conversionDownload');
        return { bytes: await readOutput(file, target, 'cloudconvert'), ...TARGET_TYPES[target] };
      } finally {
        if (jobId) {
          // Best-effort retention cleanup; failures are logged without file details.
          void fetch(`${API}/jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE', headers }).catch(() =>
            console.error('[conversion] cloudconvert job cleanup failed'),
          );
        }
      }
    },
  };
}
