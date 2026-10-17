import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { fmtNodes } from '@/i18n/nodes';
import { getAdminText } from '@/features/admin/i18n';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import { BarChart, Card, NoAccess, PageHeader, RangeTabs, Stat, Trend } from '@/features/admin/ui';
import { parseRange, RANGES, usageMetrics, userMetrics } from '@/services/admin/metrics';
import { readSettings } from '@/services/admin/settings';
import { isBillingConfigured } from '@/services/billing';
import { businessMetrics } from '@/services/admin/billing';
import { can } from '@/services/admin/rbac';
import { countWaiting } from '@/services/support/tickets';

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('overview.read');
  if (!admin) return <NoAccess />;
  const { t, f } = await getAdminText('admin-overview');
  const money = (cents: number) =>
    f.num(cents / 100, { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
  const range = parseRange((await searchParams).range);
  const days = RANGES[range];
  const rangeName = t.dashboard.range[range];
  const users = userMetrics(admin.db, days);
  const business = businessMetrics(admin.db, days);
  const ai = usageMetrics(admin.db, days, ['ai']);
  const jobs = usageMetrics(admin.db, days, ['convert', 'process']);
  const settings = readSettings(admin.db);
  const waiting = can(admin.role, 'support.read') ? countWaiting(admin.db) : 0;
  const alerts = [
    waiting > 0 && f.plural(t.dashboard.alerts.waiting, waiting),
    !settings.aiEnabled && t.dashboard.alerts.aiOff,
    !settings.serverProcessingEnabled && t.dashboard.alerts.processingOff,
    !settings.registrationsOpen && t.dashboard.alerts.signupsPaused,
    Object.keys(settings.disabledTools).length > 0 &&
      fmt(t.dashboard.alerts.toolsMaintenance, { count: f.num(Object.keys(settings.disabledTools).length) }),
    jobs.requests > 0 &&
      jobs.errors / jobs.requests > 0.05 &&
      fmt(t.dashboard.alerts.jobsErrorRate, { pct: f.pct(jobs.errors / jobs.requests) }),
    ai.requests > 0 &&
      ai.errors / ai.requests > 0.05 &&
      fmt(t.dashboard.alerts.aiErrorRate, { pct: f.pct(ai.errors / ai.requests) }),
  ].filter(Boolean) as string[];

  return (
    <>
      <PageHeader
        title={t.dashboard.title}
        intro={fmt(t.dashboard.intro, {
          since:
            ai.since || jobs.since
              ? f.date(Math.min(...[ai.since, jobs.since].filter((v): v is number => v !== null)))
              : t.dashboard.sinceNone,
        })}
        actions={<RangeTabs path="/admin" current={range} />}
      />
      {alerts.length > 0 && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-body-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
        >
          <ul className="list-inside list-disc">
            {alerts.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">{t.dashboard.users.heading}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={t.dashboard.users.registered}
          value={f.num(users.total)}
          hint={fmt(t.dashboard.users.registeredHint, {
            verified: f.num(users.verified),
            twoFactor: f.num(users.twoFactor),
          })}
        />
        <Stat
          label={fmt(t.dashboard.users.newInRange, { range: rangeName })}
          value={f.num(users.newInRange)}
          hint={<Trend now={users.newInRange} before={users.newPrevRange} />}
        />
        <Stat
          label={fmt(t.dashboard.users.signedIn, { range: rangeName })}
          value={f.num(users.activeInRange)}
          hint={t.dashboard.users.signedInHint}
        />
        <Stat label={t.dashboard.users.suspended} value={f.num(users.suspended)} />
      </div>
      <div className="mb-6 grid gap-3 lg:grid-cols-3">
        <Card title={t.dashboard.users.registrationsTitle} className="lg:col-span-2">
          <BarChart data={users.registrations} label={t.dashboard.users.registrationsChart} />
        </Card>
        <Card title={t.dashboard.users.byPlanTitle}>
          <ul className="space-y-2 text-body-sm">
            {PLAN_ORDER.map((p) => (
              <li key={p} className="flex justify-between">
                <span>{PLANS[p].name}</span>
                <span className="tabular-nums">{f.num(users.byPlan[p])}</span>
              </li>
            ))}
            <li className="flex justify-between text-on-surface-variant">
              <span>{t.dashboard.users.lifetime}</span>
              <span>{t.dashboard.users.notOffered}</span>
            </li>
          </ul>
          <p className="mt-3 text-label-sm text-on-surface-variant">{t.dashboard.users.plansNote}</p>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface-variant">{t.dashboard.business.heading}</h2>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat
          label={fmt(t.dashboard.business.revenue, { range: rangeName })}
          value={money(business.revenue.gross)}
          hint={fmt(t.dashboard.business.revenueHint, {
            net: money(business.revenue.net),
            failed: f.num(business.revenue.failed),
          })}
        />
        <Stat
          label={t.dashboard.business.mrr}
          value={money(business.mrr)}
          hint={fmt(t.dashboard.business.mrrHint, { arr: money(business.mrr * 12) })}
        />
        <Stat
          label={t.dashboard.business.activeSubs}
          value={f.num(business.active)}
          hint={fmt(t.dashboard.business.activeSubsHint, {
            canceling: f.num(business.canceling),
            canceled: f.num(business.canceled),
          })}
        />
        <Stat label={t.dashboard.business.lifetimeCustomers} value={f.num(business.lifetime)} />
        <Stat
          label={t.dashboard.business.paying}
          value={
            users.total
              ? f.num(business.paying / users.total, {
                  style: 'percent',
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })
              : f.num(null)
          }
          hint={fmt(t.dashboard.business.payingHint, {
            paying: f.num(business.paying),
            total: f.num(users.total),
          })}
        />
      </div>
      {!isBillingConfigured() && (
        <p className="-mt-4 mb-6 text-label-sm text-on-surface-variant">
          {fmtNodes(t.dashboard.business.stripeOff, {
            link: (
              <Link href="/admin/subscriptions" className="text-primary underline">
                {t.dashboard.business.stripeLink}
              </Link>
            ),
          })}
        </p>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">{t.dashboard.ops.heading}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={fmt(t.dashboard.ops.serverJobs, { range: rangeName })}
          value={f.num(jobs.requests)}
          hint={fmt(t.dashboard.ops.jobsHint, { failed: f.num(jobs.errors), avg: f.ms(jobs.avgMs) })}
        />
        <Stat
          label={fmt(t.dashboard.ops.aiRequests, { range: rangeName })}
          value={f.num(ai.requests)}
          hint={fmt(t.dashboard.ops.jobsHint, { failed: f.num(ai.errors), avg: f.ms(ai.avgMs) })}
        />
        <Stat
          label={t.dashboard.ops.aiTokens}
          value={f.num(ai.inputTokens + ai.outputTokens)}
          hint={fmt(t.dashboard.ops.aiTokensHint, {
            input: f.num(ai.inputTokens),
            output: f.num(ai.outputTokens),
          })}
        />
        <Stat
          label={t.dashboard.ops.aiCost}
          value={t.dashboard.ops.aiCostValue}
          hint={t.dashboard.ops.aiCostHint}
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title={t.dashboard.ops.jobsChartTitle}>
          <BarChart data={jobs.daily} secondary={jobs.dailyErrors} label={t.dashboard.ops.jobsChart} />
        </Card>
        <Card title={t.dashboard.ops.aiChartTitle}>
          <BarChart data={ai.daily} secondary={ai.dailyErrors} label={t.dashboard.ops.aiChart} />
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">{t.dashboard.ops.footnote}</p>
    </>
  );
}
