import 'server-only';
import { recordSecurityEvent } from '@/services/security/events';
import { ApiError } from './errors';
import { clientAddress } from './rate-limit';

/**
 * Caps how many expensive requests run at the same time in this process (uploads held in memory, conversions,
 * AI calls), so a burst from many addresses cannot exhaust the small shared server. Over the cap the request is
 * refused at once with 503 + Retry-After instead of queueing; the per-address rate limits still apply first.
 * A `client` (its address or account) may hold `perClient` slots of a pool at a time (default one), so a few
 * clients cannot take the whole pool.
 *
 * ponytail: per-process counters (one app container). Use a shared queue if several instances ever run.
 */
export type CapacityPool = 'convert' | 'ai';

/** Defaults sized for the 2 vCPU / 3.7 GB VPS: uploads up to 100 MB are held ~3x in memory while converting. */
const MAX_IN_FLIGHT: Record<CapacityPool, number> = { convert: 3, ai: 4 };
const RETRY_AFTER_SECONDS = 30;

const inFlight: Record<CapacityPool, number> = { convert: 0, ai: 0 };
const clientsInFlight: Record<CapacityPool, Map<string, number>> = { convert: new Map(), ai: new Map() };

export async function withCapacity<T>(
  pool: CapacityPool,
  work: () => Promise<T>,
  client?: string,
  perClient = 1,
): Promise<T> {
  const clients = clientsInFlight[pool];
  const held = client === undefined ? 0 : (clients.get(client) ?? 0);
  if (inFlight[pool] >= MAX_IN_FLIGHT[pool] || held >= perClient) {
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
  if (client !== undefined) clients.set(client, held + 1);
  try {
    return await work();
  } finally {
    inFlight[pool]--;
    if (client !== undefined) {
      const left = (clients.get(client) ?? 1) - 1;
      if (left > 0) clients.set(client, left);
      else clients.delete(client);
    }
  }
}

/** AI slots one account (or, without one, one address) may hold: the translator sends two batches at once. */
export const AI_SLOTS_PER_CLIENT = 2;

/** The capacity key of an AI request: its account, else its address (undefined when the proxy gave none). */
export function aiClient(request: Request, userId: string | null): string | undefined {
  if (userId) return `user:${userId}`;
  const address = clientAddress(request);
  return address === 'unknown' ? undefined : address;
}
