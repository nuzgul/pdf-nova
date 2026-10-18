import 'server-only';
import { ApiError } from '@/services/api/errors';
import { getAppDatabase } from '@/services/auth/instance';
import { readSettings, type SiteSettings } from './settings';
import { aiRequestsToday } from './usage';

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
