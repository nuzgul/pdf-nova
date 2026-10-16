import 'server-only';
import { ApiError } from '@/services/api/errors';
import { getAppDatabase } from '@/services/auth/instance';
import { readSettings } from './settings';
import { aiRequestsToday } from './usage';

/**
 * Server-side enforcement of the admin switches (Settings, AI, PDF Tools pages) in the API routes, so a
 * hidden button is never the only barrier. Without accounts (no database) the defaults apply: all open.
 */
export async function assertToolOpen(slug: string, kind: 'ai' | 'server'): Promise<void> {
  const settings = readSettings(await getAppDatabase());
  const message = settings.disabledTools[slug];
  if (message) throw new ApiError('NOT_CONFIGURED', { text: message });
  if (kind === 'ai' && !settings.aiEnabled)
    throw new ApiError('NOT_CONFIGURED', {
      text: 'AI tools are temporarily unavailable. Please try again later.',
    });
  if (kind === 'server' && !settings.serverProcessingEnabled)
    throw new ApiError('NOT_CONFIGURED', {
      text: 'Server processing is temporarily unavailable. Tools that run in your browser still work.',
    });
}

/** The admin's fair-use cap: AI requests per signed-in account per UTC day. */
export async function assertAiCap(userId: string | null): Promise<void> {
  if (!userId) return;
  const cap = readSettings(await getAppDatabase()).aiDailyCapPerUser;
  if (cap === null) return;
  if ((await aiRequestsToday(userId)) >= cap)
    throw new ApiError('RATE_LIMITED', {
      text: `Daily AI limit reached (${cap} requests). It resets at midnight UTC.`,
    });
}
