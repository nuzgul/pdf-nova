import Link from '@/i18n/Link';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import {
  BarChart,
  Card,
  fmtDate,
  fmtMs,
  fmtNum,
  NoAccess,
  PageHeader,
  RangeTabs,
  Stat,
  Trend,
} from '@/features/admin/ui';
import { parseRange, RANGES, usageMetrics, userMetrics } from '@/services/admin/metrics';
import { readSettings } from '@/services/admin/settings';
import { isBillingConfigured } from '@/services/billing';
import { formatAmount } from '@/services/billing/catalog';
import { businessMetrics } from '@/services/admin/billing';
import { can } from '@/services/admin/rbac';
import { countWaiting } from '@/services/support/tickets';

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('overview.read');
  if (!admin) return <NoAccess />;
  const range = parseRange((await searchParams).range);
  const days = RANGES[range];
  const users = userMetrics(admin.db, days);
  const business = businessMetrics(admin.db, days);
  const ai = usageMetrics(admin.db, days, ['ai']);
  const jobs = usageMetrics(admin.db, days, ['convert', 'process']);
  const settings = readSettings(admin.db);
  const waiting = can(admin.role, 'support.read') ? countWaiting(admin.db) : 0;
  const alerts = [
    waiting > 0 &&
      `${fmtNum(waiting)} support ticket${waiting === 1 ? '' : 's'} waiting for a reply (Support).`,
    !settings.aiEnabled && 'AI tools are switched off (Settings).',
    !settings.serverProcessingEnabled && 'Server processing is switched off (Settings).',
    !settings.registrationsOpen && 'New sign-ups are paused (Settings).',
    Object.keys(settings.disabledTools).length > 0 &&
      `${Object.keys(settings.disabledTools).length} tool(s) in maintenance (PDF Tools).`,
    jobs.requests > 0 &&
      jobs.errors / jobs.requests > 0.05 &&
      `Server job error rate ${Math.round((jobs.errors / jobs.requests) * 100)}%.`,
    ai.requests > 0 &&
      ai.errors / ai.requests > 0.05 &&
      `AI error rate ${Math.round((ai.errors / ai.requests) * 100)}%.`,
  ].filter(Boolean) as string[];

  return (
    <>
      <PageHeader
        title="Dashboard"
        intro={`Live numbers from the accounts database and server telemetry. Usage telemetry started ${
          ai.since || jobs.since
            ? fmtDate(Math.min(...[ai.since, jobs.since].filter((v): v is number => v !== null)))
            : 'with this release (no data yet)'
        }; earlier history was never collected.`}
        actions={<RangeTabs path="/admin" current={range} />}
      />
      {alerts.length > 0 && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-body-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
        >
          <ul className="list-inside list-disc">
            {alerts.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">Users</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label="Registered"
          value={fmtNum(users.total)}
          hint={`${fmtNum(users.verified)} verified · ${fmtNum(users.twoFactor)} with 2FA`}
        />
        <Stat
          label={`New (${range})`}
          value={fmtNum(users.newInRange)}
          hint={<Trend now={users.newInRange} before={users.newPrevRange} />}
        />
        <Stat
          label={`Signed in (${range})`}
          value={fmtNum(users.activeInRange)}
          hint="Accounts with a session used in the range"
        />
        <Stat label="Suspended" value={fmtNum(users.suspended)} />
      </div>
      <div className="mb-6 grid gap-3 lg:grid-cols-3">
        <Card title="New registrations per day" className="lg:col-span-2">
          <BarChart data={users.registrations} label="Registrations" />
        </Card>
        <Card title="Accounts by plan">
          <ul className="space-y-2 text-body-sm">
            {PLAN_ORDER.map((p) => (
              <li key={p} className="flex justify-between">
                <span>{PLANS[p].name}</span>
                <span className="tabular-nums">{fmtNum(users.byPlan[p])}</span>
              </li>
            ))}
            <li className="flex justify-between text-on-surface-variant">
              <span>Lifetime</span>
              <span>not offered yet</span>
            </li>
          </ul>
          <p className="mt-3 text-label-sm text-on-surface-variant">
            Plans are the stored account plan. No payment provider is connected, so paid plans here were
            granted manually.
          </p>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface-variant">Business</h2>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat
          label={`Revenue (${range})`}
          value={formatAmount(business.revenue.gross, 'usd')}
          hint={`net ${formatAmount(business.revenue.net, 'usd')} · ${fmtNum(business.revenue.failed)} failed`}
        />
        <Stat
          label="MRR"
          value={formatAmount(business.mrr, 'usd')}
          hint={`ARR ${formatAmount(business.mrr * 12, 'usd')}`}
        />
        <Stat
          label="Active subscriptions"
          value={fmtNum(business.active)}
          hint={`${fmtNum(business.canceling)} cancelling · ${fmtNum(business.canceled)} ended`}
        />
        <Stat label="Lifetime customers" value={fmtNum(business.lifetime)} />
        <Stat
          label="Paying accounts"
          value={users.total ? `${((business.paying / users.total) * 100).toFixed(1)}%` : '—'}
          hint={`${fmtNum(business.paying)} of ${fmtNum(users.total)} accounts`}
        />
      </div>
      {!isBillingConfigured() && (
        <p className="-mt-4 mb-6 text-label-sm text-on-surface-variant">
          Stripe is not configured yet, so these stay at zero. See{' '}
          <Link href="/admin/subscriptions" className="text-primary underline">
            Subscriptions & billing
          </Link>
          .
        </p>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">Operations & AI</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={`Server jobs (${range})`}
          value={fmtNum(jobs.requests)}
          hint={`${fmtNum(jobs.errors)} failed · avg ${fmtMs(jobs.avgMs)}`}
        />
        <Stat
          label={`AI requests (${range})`}
          value={fmtNum(ai.requests)}
          hint={`${fmtNum(ai.errors)} failed · avg ${fmtMs(ai.avgMs)}`}
        />
        <Stat
          label="AI tokens"
          value={fmtNum(ai.inputTokens + ai.outputTokens)}
          hint={`${fmtNum(ai.inputTokens)} in · ${fmtNum(ai.outputTokens)} out`}
        />
        <Stat label="AI cost" value="see AI & APIs" hint="Estimates use the prices you enter" />
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="Server jobs per day (errors in red)">
          <BarChart data={jobs.daily} secondary={jobs.dailyErrors} label="Server jobs" />
        </Card>
        <Card title="AI requests per day (errors in red)">
          <BarChart data={ai.daily} secondary={ai.dailyErrors} label="AI requests" />
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">
        Browser tools (merge, split, edit…) run on the visitor&apos;s device and send no telemetry, so they
        are not counted here.
      </p>
    </>
  );
}
