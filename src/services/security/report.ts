import { SECURITY_EVENT_TYPES, type SecurityEventRow, type SecurityEventType } from './events';

/** Pure model of the admin Security page: counters, a 30-day series and threshold alerts (no I/O). */

/** Alert when today's count is ABOVE the threshold (capacity_full: any). Tune here. */
export const ALERT_THRESHOLDS: Partial<Record<SecurityEventType, number>> = {
  signin_failed: 100,
  signin_locked: 10,
  admin_denied: 20,
  captcha_failed: 200,
  processing_error: 50,
  capacity_full: 0,
};

/** Event types summed into the chart. */
const CHART_TYPES: readonly SecurityEventType[] = [
  'signin_failed',
  'rate_limited',
  'captcha_failed',
  'spam_blocked',
  'admin_denied',
];

interface Totals {
  today: number;
  d7: number;
  d30: number;
  lastAt: number | null;
}

type SecurityAlert =
  | { kind: 'threshold'; type: SecurityEventType; count: number; threshold: number }
  | { kind: 'turnstile-missing' }
  | { kind: 'admin-without-2fa'; count: number };

export interface SecurityReport {
  totals: Record<SecurityEventType, Totals>;
  /** 30 UTC days, oldest first, zero-filled. */
  series: { day: string; value: number }[];
  alerts: SecurityAlert[];
}

const DAY = 86_400_000;
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function buildSecurityReport(
  rows: SecurityEventRow[],
  config: { turnstileConfigured: boolean; adminsWithout2fa: number },
  now = Date.now(),
): SecurityReport {
  const today = utcDay(now);
  const since7 = utcDay(now - 6 * DAY);
  const since30 = utcDay(now - 29 * DAY);
  const totals = Object.fromEntries(
    SECURITY_EVENT_TYPES.map((t) => [t, { today: 0, d7: 0, d30: 0, lastAt: null } as Totals]),
  ) as Record<SecurityEventType, Totals>;
  const perDay = new Map<string, number>();
  for (const r of rows) {
    if (r.day < since30 || r.day > today || !totals[r.type]) continue;
    const t = totals[r.type];
    t.d30 += r.count;
    if (r.day >= since7) t.d7 += r.count;
    if (r.day === today) t.today += r.count;
    if (t.lastAt === null || r.lastAt > t.lastAt) t.lastAt = r.lastAt;
    if (CHART_TYPES.includes(r.type)) perDay.set(r.day, (perDay.get(r.day) ?? 0) + r.count);
  }
  const series = Array.from({ length: 30 }, (_, i) => {
    const day = utcDay(now - (29 - i) * DAY);
    return { day, value: perDay.get(day) ?? 0 };
  });
  const alerts: SecurityAlert[] = [];
  for (const [type, threshold] of Object.entries(ALERT_THRESHOLDS) as [SecurityEventType, number][]) {
    if (totals[type].today > threshold)
      alerts.push({ kind: 'threshold', type, count: totals[type].today, threshold });
  }
  if (!config.turnstileConfigured) alerts.push({ kind: 'turnstile-missing' });
  if (config.adminsWithout2fa > 0) alerts.push({ kind: 'admin-without-2fa', count: config.adminsWithout2fa });
  return { totals, series, alerts };
}
