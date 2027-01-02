import { describe, expect, it } from 'vitest';
import { buildSecurityReport } from './report';

const now = Date.parse('2026-10-18T12:00:00Z');
const ok = { turnstileConfigured: true, adminsWithout2fa: 0 };
const row = (day: string, type: 'signin_failed' | 'capacity_full' | 'processing_error', count: number) => ({
  day,
  type,
  count,
  lastAt: Date.parse(`${day}T10:00:00Z`),
});

describe('buildSecurityReport', () => {
  it('is empty and alert-free for no data with a healthy configuration', () => {
    const r = buildSecurityReport([], ok, now);
    expect(r.alerts).toEqual([]);
    expect(r.series).toHaveLength(30);
    expect(r.series.at(-1)?.day).toBe('2026-10-18');
    expect(r.totals.signin_failed).toEqual({ today: 0, d7: 0, d30: 0, lastAt: null });
  });
  it('sums today / 7 / 30 days and ignores older rows', () => {
    const r = buildSecurityReport(
      [
        row('2026-10-18', 'signin_failed', 5),
        row('2026-10-12', 'signin_failed', 3),
        row('2026-10-11', 'signin_failed', 2),
        row('2026-09-19', 'signin_failed', 1),
        row('2026-09-18', 'signin_failed', 99),
      ],
      ok,
      now,
    );
    expect(r.totals.signin_failed).toMatchObject({ today: 5, d7: 8, d30: 11 });
    expect(r.series.at(-1)?.value).toBe(5);
    expect(r.series[0]?.value).toBe(1);
  });
  it('alerts only above the threshold; capacity_full on any hit', () => {
    const r = buildSecurityReport(
      [row('2026-10-18', 'signin_failed', 100), row('2026-10-18', 'capacity_full', 1)],
      ok,
      now,
    );
    expect(r.alerts).toEqual([{ kind: 'threshold', type: 'capacity_full', count: 1, threshold: 0 }]);
    expect(buildSecurityReport([row('2026-10-18', 'processing_error', 51)], ok, now).alerts).toHaveLength(1);
  });
  it('adds configuration warnings', () => {
    const r = buildSecurityReport([], { turnstileConfigured: false, adminsWithout2fa: 2 }, now);
    expect(r.alerts).toEqual([{ kind: 'turnstile-missing' }, { kind: 'admin-without-2fa', count: 2 }]);
  });
});
