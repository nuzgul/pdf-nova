import { readSettings } from '@/services/admin/settings';
import { getAppDatabase } from '@/services/auth/instance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/tool-status?slug=merge-pdf → { disabled: admin note ('' = none) | null, notice: string | null }
 * Public: lets the statically generated tool pages show a maintenance state the admin set. The API routes
 * enforce the same switches on the server (services/admin/enforce.ts).
 */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? '';
  const settings = readSettings(await getAppDatabase().catch(() => null));
  return Response.json(
    {
      disabled: Object.hasOwn(settings.disabledTools, slug) ? settings.disabledTools[slug] : null,
      notice: settings.notice,
    },
    { headers: { 'Cache-Control': 'public, max-age=30' } },
  );
}
