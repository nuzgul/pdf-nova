import 'server-only';
import { recordSecurityEvent } from '@/services/security/events';
import { ApiError } from './errors';

/**
 * Caps how many expensive requests run at the same time in this process (uploads held in memory, conversions,
 * AI calls), so a burst from many addresses cannot exhaust the small shared server. Over the cap the request is
 * refused at once with 503 + Retry-After instead of queueing; the per-address rate limits still apply first.
 * A `client` (its address) may hold one slot of a pool at a time, so a few clients cannot take the whole pool.
 *
 * ponytail: per-process counters (one app container). Use a shared queue if several instances ever run.
 */
export type CapacityPool = 'convert' | 'ai';

/** Defaults sized for the 2 vCPU / 3.7 GB VPS: uploads up to 100 MB are held ~3x in memory while converting. */
const MAX_IN_FLIGHT: Record<CapacityPool, number> = { convert: 3, ai: 4 };
const RETRY_AFTER_SECONDS = 30;

const inFlight: Record<CapacityPool, number> = { convert: 0, ai: 0 };
const clientsInFlight: Record<CapacityPool, Set<string>> = { convert: new Set(), ai: new Set() };

export async function withCapacity<T>(
  pool: CapacityPool,
  work: () => Promise<T>,
  client?: string,
): Promise<T> {
  const clients = clientsInFlight[pool];
  if (inFlight[pool] >= MAX_IN_FLIGHT[pool] || (client !== undefined && clients.has(client))) {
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
  if (client !== undefined) clients.add(client);
  try {
    return await work();
  } finally {
    inFlight[pool]--;
    if (client !== undefined) clients.delete(client);
  }
}
