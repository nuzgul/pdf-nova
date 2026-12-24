import type { CSSProperties } from 'react';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { fmt } from '@/i18n/format';
import { fmtNodes } from '@/i18n/nodes';
import { getAdminText } from '@/features/admin/i18n';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import {
  BarChart,
  Badge,
  Card,
  NoAccess,
  PageHeader,
  RangeTabs,
  RollingValue,
  Stat,
  Trend,
} from '@/features/admin/ui';
import { listAudit } from '@/services/admin/audit';
import { parseRange, RANGES, usageMetrics, userMetrics } from '@/services/admin/metrics';
import { readSettings } from '@/services/admin/settings';
import { isBillingConfigured } from '@/services/billing';
import { businessMetrics } from '@/services/admin/billing';
import { can } from '@/services/admin/rbac';
import { countWaiting } from '@/services/support/tickets';

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('overview.read');
  if (!admin) return <NoAccess />;
  const [{ t, f }, system] = await Promise.all([
    getAdminText('admin-overview'),
    getAdminText('admin-system'),
  ]);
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
  const activity = can(admin.role, 'audit.read') ? listAudit(admin.db, { page: 1, pageSize: 6 }).rows : null;
  const actionLabels: Record<string, string> = system.t.audit.actions;
  const hero = t.dashboard.hero;
  const cta =
    waiting > 0
      ? { href: '/admin/support', label: hero.openSupport }
      : can(admin.role, 'jobs.read')
        ? { href: '/admin/analytics', label: hero.openAnalytics }
        : null;
  const planTotal = PLAN_ORDER.reduce((sum, p) => sum + users.byPlan[p], 0);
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
      <div className="mb-8 grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="adm-hero-title"
          className="adm-hero grid gap-6 p-6 sm:p-8 lg:col-span-2 xl:grid-cols-[minmax(0,1fr)_14rem]"
        >
          <div className="relative min-w-0">
            <p className="text-label-md text-white/70">{fmt(hero.period, { range: rangeName })}</p>
            <h2
              id="adm-hero-title"
              className="mt-2 max-w-xl font-display text-[1.875rem] leading-[2.375rem] font-semibold tracking-[-0.03em] sm:text-[2.25rem] sm:leading-[2.75rem]"
            >
              {fmtNodes(hero.title, { accent: <span className="adm-accent-word">{hero.accent}</span> })}
            </h2>
          </div>
          <dl className="relative grid grid-cols-3 gap-4 self-start xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid-cols-1 xl:gap-0 xl:divide-y xl:divide-white/10 xl:rounded-[20px] xl:border xl:border-white/10 xl:bg-white/[0.06] xl:px-5 xl:py-1">
            {[
              { label: hero.newUsers, value: f.num(users.newInRange) },
              { label: hero.revenue, value: money(business.revenue.gross) },
              { label: hero.serverJobs, value: f.num(jobs.requests) },
            ].map((m) => (
              <div key={m.label} className="flex min-w-0 flex-col-reverse xl:py-3.5">
                {/* dt first for valid markup; flex-col-reverse shows the number on top. */}
                <dt className="mt-0.5 truncate text-label-md text-white/65">{m.label}</dt>
                <dd className="font-display text-[1.375rem] leading-7 font-semibold tracking-[-0.02em] sm:text-[1.625rem] sm:leading-8">
                  <RollingValue text={m.value} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="relative min-w-0 xl:col-start-1">
            <div role="status" className="max-w-xl">
              {alerts.length > 0 ? (
                <>
                  <p className="text-title-sm text-[var(--adm-stage-accent)]">
                    {f.plural(hero.attention, alerts.length)}
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {alerts.map((text) => (
                      <li key={text} className="flex items-start gap-2 text-body-sm text-white/85">
                        <Icon
                          name="warning"
                          size={16}
                          className="mt-0.5 shrink-0 text-[var(--adm-stage-accent)]"
                        />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-label-md text-white/85">
                  <Icon name="check_circle" size={16} className="text-[var(--adm-stage-accent)]" />
                  {hero.calm}
                </p>
              )}
            </div>
            {cta && (
              <Link href={cta.href} className="adm-btn-stage mt-6">
                {cta.label}
                <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
              </Link>
            )}
          </div>
        </section>
        {activity ? (
          <Card
            title={hero.activityTitle}
            actions={
              <Link href="/admin/audit" className="text-label-md text-primary hover:underline">
                {hero.activityAll}
              </Link>
            }
          >
            {activity.length === 0 ? (
              <p className="py-6 text-center text-body-sm text-on-surface-variant">{hero.activityEmpty}</p>
            ) : (
              <ul className="divide-y divide-hairline">
                {activity.map((row) => (
                  <li key={row.id} className="flex items-start gap-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-label-md font-semibold text-on-primary-fixed uppercase"
                    >
                      {(row.actorEmail ?? '?').charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-label-md text-on-surface" dir="ltr">
                        {row.actorEmail ?? '—'}
                      </span>
                      <span className="block truncate text-label-sm text-on-surface-variant">
                        {(system.locale !== 'en' && actionLabels[row.action]) || row.action} ·{' '}
                        {f.date(row.at)}
                      </span>
                    </span>
                    {row.result !== 'ok' && (
                      <Badge tone={row.result === 'denied' ? 'warn' : 'bad'}>
                        {system.t.audit.result[row.result]}
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ) : (
          <div className="hidden lg:block" />
        )}
      </div>

      <h2 className="mb-3 font-display text-title-md text-on-surface">{t.dashboard.users.heading}</h2>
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
          <div className="flex items-center gap-5">
            <PlanRing
              parts={PLAN_ORDER.map((p) => users.byPlan[p])}
              total={f.num(planTotal)}
              caption={hero.accounts}
              label={fmt(hero.planChart, {
                list: PLAN_ORDER.map((p) => `${PLANS[p].name} ${f.num(users.byPlan[p])}`).join(', '),
              })}
            />
            <ul className="min-w-0 flex-1 space-y-2 text-body-sm">
              {PLAN_ORDER.map((p, i) => (
                <li key={p} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: RING_COLORS[i] }}
                    />
                    <span className="truncate">{PLANS[p].name}</span>
                  </span>
                  <span className="tabular-nums">{f.num(users.byPlan[p])}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-3 space-y-2 text-body-sm">
            <li className="flex justify-between text-on-surface-variant">
              <span>{t.dashboard.users.lifetime}</span>
              <span>{t.dashboard.users.notOffered}</span>
            </li>
          </ul>
          <p className="mt-3 text-label-sm text-on-surface-variant">{t.dashboard.users.plansNote}</p>
        </Card>
      </div>

      <h2 className="mb-3 font-display text-title-md text-on-surface">{t.dashboard.business.heading}</h2>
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

      <h2 className="mb-3 font-display text-title-md text-on-surface">{t.dashboard.ops.heading}</h2>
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

const RING_COLORS = ['var(--adm-c1)', 'var(--adm-c2)', 'var(--adm-c3)'];

/** Accounts per plan as a ring (circumference 100, so each part's length is its share); sweeps in once. */
function PlanRing({
  parts,
  total,
  caption,
  label,
}: {
  parts: number[];
  total: string;
  caption: string;
  label: string;
}) {
  const sum = parts.reduce((a, b) => a + b, 0);
  let start = 0;
  return (
    <figure className="relative size-32 shrink-0">
      <svg viewBox="0 0 42 42" className="size-full -rotate-90" role="img" aria-label={label}>
        <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="5" className="stroke-surface-container" />
        {sum > 0 &&
          parts.map((n, i) => {
            const share = (n / sum) * 100;
            const offset = -start;
            start += share;
            if (share === 0) return null;
            // A small gap between parts, unless one plan holds every account.
            const len = share >= 100 ? 100 : Math.max(share - 1.2, 0.6);
            return (
              <circle
                key={i}
                cx="21"
                cy="21"
                r="15.915"
                fill="none"
                strokeWidth="5"
                strokeLinecap="butt"
                stroke={RING_COLORS[i]}
                strokeDasharray={`${len} ${100 - len}`}
                strokeDashoffset={offset}
                className="adm-ring"
                style={{ '--delay': `${i * 140}ms` } as CSSProperties}
              />
            );
          })}
      </svg>
      <figcaption className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-headline-sm text-on-surface">
          <RollingValue text={total} />
        </span>
        <span className="text-label-sm text-on-surface-variant">{caption}</span>
      </figcaption>
    </figure>
  );
}
