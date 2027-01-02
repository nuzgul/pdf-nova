import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { AD_PLACEMENTS, type AdPlacement, type AdsConfig, type AdStatus } from '@/config/ads';
import { EntitlementService, type EntitlementSubject } from '@/lib/entitlements/service';
import type { AdsSettings } from '@/services/admin/settings';

/**
 * Website advertising (Google AdSense, docs/ADVERTISING.md). The server decides per request who sees ads:
 * publisher id configured + admin switch on + at least one placement with an ad unit + a visitor whose plan
 * lacks the paid "no ads" benefit. Everyone else gets { client: null } and the page renders nothing.
 */
export function adsConfigFor(
  publisherId: string | null,
  settings: AdsSettings,
  subject: EntitlementSubject,
): AdsConfig {
  if (!publisherId || !settings.enabled || EntitlementService.can(subject, 'ads.none'))
    return { client: null };
  const placements: Partial<Record<AdPlacement, string>> = {};
  for (const p of AD_PLACEMENTS) {
    const { enabled, slot } = settings.placements[p];
    if (enabled && slot) placements[p] = slot;
  }
  return Object.keys(placements).length ? { client: publisherId, placements } : { client: null };
}

/**
 * Our own counters of what the ad slots reported (no ids, no IP, no user): one row per UTC day, placement and
 * status. Idempotent, applied at start-up after the other ensure* calls (services/auth/instance.ts).
 */
export function ensureAdsSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ad_daily (
      day TEXT NOT NULL,
      placement TEXT NOT NULL,
      status TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, placement, status)
    ) WITHOUT ROWID;
  `);
}

export function recordAdEvent(db: DatabaseSync, placement: AdPlacement, status: AdStatus, now = Date.now()) {
  db.prepare(
    `INSERT INTO ad_daily (day, placement, status, count) VALUES (?, ?, ?, 1)
     ON CONFLICT(day, placement, status) DO UPDATE SET count = count + 1`,
  ).run(new Date(now).toISOString().slice(0, 10), placement, status);
}

/** Counts since `fromDay` (YYYY-MM-DD, UTC). */
export function adCounts(
  db: DatabaseSync,
  fromDay: string,
): { day: string; placement: string; status: string; count: number }[] {
  return db
    .prepare('SELECT day, placement, status, count FROM ad_daily WHERE day >= ? ORDER BY day')
    .all(fromDay) as { day: string; placement: string; status: string; count: number }[];
}
