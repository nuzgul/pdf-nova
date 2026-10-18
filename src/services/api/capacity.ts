import 'server-only';
import { recordSecurityEvent } from '@/services/security/events';
import { ApiError } from './errors';

/**
 * Caps how many expensive requests run at the same time in this process (uploads held in memory, conversions,
 * AI calls), so a burst from many addresses cannot exhaust the small shared server. Over the cap the request is
 * refused at once with 503 + Retry-After instead of queueing; the per-address rate limits still apply first.
 *
 * ponytail: per-process counters (one app container). Use a shared queue if several instances ever run.
 */
export type CapacityPool = 'convert' | 'process' | 'ai';

/** Defaults sized for the 2 vCPU / 3.7 GB VPS: uploads up to 100 MB are held ~3x in memory while converting. */
const MAX_IN_FLIGHT: Record<CapacityPool, number> = { convert: 3, process: 2, ai: 4 };
const RETRY_AFTER_SECONDS = 30;

const inFlight: Record<CapacityPool, number> = { convert: 0, process: 0, ai: 0 };

export async function withCapacity<T>(pool: CapacityPool, work: () => Promise<T>): Promise<T> {
  if (inFlight[pool] >= MAX_IN_FLIGHT[pool]) {
    recordSecurityEvent('capacity_full');
    throw new ApiError(
      'SERVER_BUSY',
      'api.serverBusy',
      undefined,
      { retryAfter: RETRY_AFTER_SECONDS },
      { 'Retry-After': String(RETRY_AFTER_SECONDS) },
    );
  }
  inFlight[pool]++;
  try {
    return await work();
  } finally {
    inFlight[pool]--;
  }
}
