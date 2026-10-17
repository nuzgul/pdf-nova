import { draftMode } from 'next/headers';
import { withBasePath } from '@/config/base-path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/admin/content/preview/exit — turns draft mode off (harmless, so open to anyone) and goes back. */
export async function POST(request: Request) {
  (await draftMode()).disable();
  let back = withBasePath('/');
  try {
    const referer = new URL(request.headers.get('referer') ?? '');
    // Same host only (the referer path already carries the base path).
    if (referer.host === request.headers.get('host')) back = referer.pathname + referer.search;
  } catch {
    // no or invalid referer: home
  }
  return new Response(null, { status: 303, headers: { Location: back, 'Cache-Control': 'no-store' } });
}
