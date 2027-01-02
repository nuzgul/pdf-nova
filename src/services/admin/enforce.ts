import 'server-only';
import { ApiError } from '@/services/api/errors';
import { getAppDatabase } from '@/services/auth/instance';
import { EntitlementService, type EntitlementSubject } from '@/lib/entitlements/service';
import { readSettings, type SiteSettings } from './settings';
import { aiRequestsToday, aiTokensThisMonth, monthBounds } from './usage';

/**
 * Server-side enforcement of the admin switches (Settings, AI, PDF Tools pages) in the API routes, so a
 * hidden button is never the only barrier. Without accounts (no database) the defaults apply: all open.
 */

/** English refusal of a deactivated tool's API (the tool page shows the translated text). */
export const TOOL_MAINTENANCE = 'Under maintenance — we’ll be back soon with cooler features.';

/** Why a request to this tool must be refused, or null. Pure (unit-tested). */
export function blockedReason(settings: SiteSettings, slug: string, kind: 'ai' | 'server'): string | null {
  if (Object.hasOwn(settings.disabledTools, slug)) return settings.disabledTools[slug] || TOOL_MAINTENANCE;
  if (kind === 'ai' && !settings.aiEnabled)
    return 'AI tools are temporarily unavailable. Please try again later.';
  if (kind === 'server' && !settings.serverProcessingEnabled)
    return 'Server processing is temporarily unavailable. Tools that run in your browser still work.';
  return null;
}

/** Whether an account that already made `used` AI requests today may make another one. Pure. */
export function underAiCap(settings: SiteSettings, used: number): boolean {
  return settings.aiDailyCapPerUser === null || used < settings.aiDailyCapPerUser;
}

export async function assertToolOpen(slug: string, kind: 'ai' | 'server'): Promise<void> {
  const reason = blockedReason(readSettings(await getAppDatabase()), slug, kind);
  if (reason) throw new ApiError('NOT_CONFIGURED', { text: reason });
}

export interface AiAllowance {
  used: number;
  limit: number;
  /** When the allowance renews (start of next UTC month), ms. */
  resetsAt: number;
}

/** The account's AI allowance this month, or null when its plan has no AI or nobody is signed in. */
export async function aiAllowance(
  subject: EntitlementSubject,
  userId: string | null,
  now = Date.now(),
): Promise<AiAllowance | null> {
  const limit = EntitlementService.limit(subject, 'aiMonthlyTokens');
  if (!userId || limit <= 0) return null;
  return { used: await aiTokensThisMonth(userId, now), limit, resetsAt: monthBounds(now).next };
}

/** Whether an allowance is used up. Pure (unit-tested). */
export const allowanceUsedUp = (a: AiAllowance | null) => Boolean(a && a.used >= a.limit);

/**
 * Refuses an AI request once this month's tokens reach the plan's allowance. Checked before the request, so the
 * last request of a month may go over by its own size (at most one document's worth).
 * Without a signed-in account (only with ANONYMOUS_PLAN=pro, a development setting) nothing can be counted.
 */
export async function assertAiAllowance(subject: EntitlementSubject, userId: string | null): Promise<void> {
  const allowance = await aiAllowance(subject, userId);
  if (allowance && allowanceUsedUp(allowance))
    throw new ApiError('RATE_LIMITED', 'api.aiAllowanceUsed', {
      date: new Date(allowance.resetsAt).toISOString().slice(0, 10),
    });
}

/** The admin's fair-use cap: AI requests per signed-in account per UTC day. */
export async function assertAiCap(userId: string | null): Promise<void> {
  if (!userId) return;
  const settings = readSettings(await getAppDatabase());
  if (settings.aiDailyCapPerUser === null) return;
  if (!underAiCap(settings, await aiRequestsToday(userId)))
    throw new ApiError('RATE_LIMITED', {
      text: `Daily AI limit reached (${settings.aiDailyCapPerUser} requests). It resets at midnight UTC.`,
    });
}
