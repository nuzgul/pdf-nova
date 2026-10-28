import { adsensePublisherId } from '@/config/ads';
import { getServerEnv } from '@/lib/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * /ads.txt (IAB Authorized Digital Sellers) for Google AdSense: "google.com, pub-…, DIRECT, f08c47fec0942fa0"
 * (f08c47fec0942fa0 is Google's certification authority id). 404 while no publisher id is configured.
 */
export function GET() {
  const id = adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID);
  if (!id) return new Response('Not found\n', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  return new Response(`google.com, ${id.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
