import { draftMode } from 'next/headers';
import { withBasePath } from '@/config/base-path';
import { adminRoute, badRequest } from '@/services/admin/guard';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** A public page path on this site (`/fr/merge-pdf`, `/blog/x`); never another host, the API or the admin. */
function previewPath(value: string | null): string {
  if (!value || value.length > 300 || !/^\/(?!\/)[^\s\\]*$/.test(value)) return badRequest('Invalid path.');
  const url = new URL(value, 'http://site.invalid');
  if (url.origin !== 'http://site.invalid' || /^\/(?:api|admin|[a-z]{2}\/admin)(?:\/|$)/.test(url.pathname))
    return badRequest('Invalid path.');
  return url.pathname + url.search;
}

/**
 * GET /api/admin/content/preview?path=/merge-pdf — turns on Next draft mode for this browser (admins with
 * content.read only, via adminRoute) and opens the page. Pages still re-check the admin on every request
 * (services/content/read.ts isPreview), so the cookie alone never shows drafts.
 */
export const GET = adminRoute('content.read', async (request) => {
  const path = previewPath(new URL(request.url).searchParams.get('path'));
  (await draftMode()).enable();
  return new Response(null, {
    status: 303,
    headers: { Location: withBasePath(path), 'Cache-Control': 'no-store' },
  });
});
