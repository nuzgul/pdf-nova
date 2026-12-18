import type { ReactNode } from 'react';
import Link from '@/i18n/Link';
import { adminPage } from '@/features/admin/server';
import { getAdminText } from '@/features/admin/i18n';
import { BarChart, Card, NoAccess, PageHeader, Stat, Table, Td, Trend } from '@/features/admin/ui';
import { can } from '@/services/admin/rbac';
import { isLocale } from '@/i18n/config';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import {
  addDays,
  audienceReport,
  countryReport,
  funnelReport,
  collectingSince,
  limitReport,
  type LimitKind,
  REPORT_TZ,
  resolvePeriod,
  SEGMENTS,
  todayInReport,
  type RangeKey,
  toolReport,
  topTool,
  visitorReport,
  weeklyTrend,
} from '@/services/analytics/analytics';
import { cn } from '@/lib/utils/cn';

/** `**bold**` markup of the "how counted" notes. */
const rich = (text: string): ReactNode[] =>
  text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
const LIMIT_KEY: Record<LimitKind, 'upgrade' | 'fileSize' | 'aiDaily'> = {
  upgrade: 'upgrade',
  'file-size': 'fileSize',
  'ai-daily': 'aiDaily',
};

export default async function AdminAnalytics({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const admin = await adminPage('jobs.read');
  if (!admin) return <NoAccess />;
  const { t: m, f, locale } = await getAdminText('admin-analytics');
  const tools = await getLocalizedTools(locale);
  const toolName = (slug: string) => tools.get(slug)?.name ?? slug;
  /** "/merge-pdf" → "Merge PDF (/merge-pdf)"; other routes as they are. */
  const pageLabel = (path: string) => {
    const tool = tools.get(path.slice(1));
    return tool ? fmt(m.pageTool, { tool: tool.name, path }) : path === '/' ? m.pageHome : path;
  };
  const share = (n: number, total: number) => (total ? f.pct(n / total) : '—');
  const segmentLabel = m.segment;

  const Change = ({ now, before }: { now: number; before: number }) => {
    if (!now && !before) return <span className="text-on-surface-variant">—</span>;
    if (!before) return <span className="text-tertiary">{m.changeNew}</span>;
    const pct = Math.round(((now - before) / before) * 100);
    return (
      <span className={pct >= 0 ? 'text-tertiary' : 'text-error'} dir="ltr">
        <bdi>{`${pct >= 0 ? '+' : '−'}${f.num(Math.abs(pct))}%`}</bdi>
      </span>
    );
  };

  const period = resolvePeriod(await searchParams);
  const today = todayInReport();
  const db = admin.db;
  const v = visitorReport(db, period);
  const t = toolReport(db, period);
  const weekly = weeklyTrend(db, today);
  const topToday = topTool(db, { from: today, to: today });
  const top7 = topTool(db, { from: addDays(today, -6), to: today });
  const since = collectingSince(db);
  const countries = countryReport(db, period);
  const seeLogs = can(admin.role, 'visitors.read');
  const single = period.from === period.to;
  const rangeText = single ? period.from : `${period.from} → ${period.to}`;
  const memberRuns = t.bySegment.free + t.bySegment.pro + t.bySegment.enterprise;
  const audience = audienceReport(db, period);
  const limits = limitReport(db, period);
  const funnel = funnelReport(db, period);
  const landings = audience.sources.reduce((n, r) => n + r.n, 0);
  const devices = audience.devices.reduce((n, r) => n + r.n, 0);
  const languageNames = new Intl.DisplayNames([locale], { type: 'language' });
  const deviceName = (key: string) => m.device[key as keyof typeof m.device] ?? key;
  /** Dates in a sentence stay left-to-right inside right-to-left text. */
  const range = <bdi dir="ltr">{rangeText}</bdi>;
  const presets: [RangeKey, string][] = [
    ['today', m.range.today],
    ['7d', m.range.last7],
    ['30d', m.range.last30],
  ];
  const dateInput =
    'rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-body-sm text-on-surface';
  const [showingBefore, showingAfter] = fmt(single ? m.page.showingDay : m.page.showingRange, {
    range: '\u0000',
  }).split('\u0000');

  return (
    <>
      <PageHeader
        title={m.page.title}
        intro={[
          fmt(m.page.intro, { tz: REPORT_TZ }),
          since ? fmt(m.page.since, { since }) : m.page.noData,
          m.page.processing,
        ].join(' ')}
      />
      <div className="mb-4">
        <div className="flex flex-wrap items-end gap-3">
          <nav
            aria-label={m.range.label}
            className="flex flex-wrap gap-1 rounded-lg bg-surface-container p-1"
          >
            {presets.map(([key, label]) => (
              <Link
                key={key}
                href={`/admin/analytics?range=${key}`}
                aria-current={key === period.key ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-1 text-label-md whitespace-nowrap',
                  key === period.key
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          {/* Plain GET form (no action: it submits to this localized page); the page re-renders on the server. */}
          <form method="get" className="flex flex-wrap items-end gap-2" aria-label={m.range.customLabel}>
            <input type="hidden" name="range" value="custom" />
            <label className="flex flex-col text-label-sm text-on-surface-variant">
              {m.range.from}
              <input
                type="date"
                name="from"
                required
                defaultValue={period.from}
                max={today}
                className={dateInput}
              />
            </label>
            <label className="flex flex-col text-label-sm text-on-surface-variant">
              {m.range.to}
              <input
                type="date"
                name="to"
                required
                defaultValue={period.to}
                max={today}
                className={dateInput}
              />
            </label>
            <button
              type="submit"
              className={cn(
                'rounded-md px-3 py-1.5 text-label-md',
                period.key === 'custom'
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface',
              )}
            >
              {m.range.apply}
            </button>
          </form>
        </div>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          {showingBefore}
          {range}
          {showingAfter}
        </p>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">{m.visitors.title}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        <Stat
          label={m.visitors.pageViews}
          value={f.num(v.now.views)}
          hint={<Trend now={v.now.views} before={v.prev.views} />}
        />
        <Stat
          label={m.visitors.sessions}
          value={f.num(v.now.sessions)}
          hint={<Trend now={v.now.sessions} before={v.prev.sessions} />}
        />
        <Stat
          label={m.visitors.unique}
          value={f.num(v.now.visitors)}
          hint={<Trend now={v.now.visitors} before={v.prev.visitors} />}
        />
        <Stat
          label={m.visitors.anonymous}
          value={f.num(v.now.guests)}
          hint={fmt(m.visitors.anonymousHint, { share: share(v.now.guests, v.now.visitors) })}
        />
        <Stat
          label={m.visitors.active}
          value={f.num(v.now.members)}
          hint={<Trend now={v.now.members} before={v.prev.members} />}
        />
        <Stat
          label={m.visitors.newRegistrations}
          value={f.num(v.newAccounts)}
          hint={<Trend now={v.newAccounts} before={v.newAccountsPrev} />}
        />
        <Stat label={m.visitors.registered} value={f.num(v.accounts)} hint={m.visitors.registeredHint} />
      </div>

      {/* Charts keep left-to-right geometry (time runs left to right) in every language. */}
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={m.visitors.perDay}>
          <div dir="ltr">
            <BarChart data={v.dailyVisitors} label={m.visitors.chartDay} />
          </div>
        </Card>
        <Card title={m.visitors.perWeek}>
          <div dir="ltr">
            <BarChart data={weekly.visitors} label={m.visitors.chartWeek} />
          </div>
        </Card>
      </div>

      <div className="mb-6 grid gap-3 lg:grid-cols-2">
        <Card title={m.visitors.guestsTitle}>
          <Table head={m.visitors.guestsHead}>
            <tr>
              <Td>{segmentLabel.guest}</Td>
              <Td>{f.num(v.now.guests)}</Td>
              <Td>{f.num(t.bySegment.guest)}</Td>
              <Td>{share(t.bySegment.guest, t.ok)}</Td>
            </tr>
            <tr>
              <Td>{segmentLabel.registered}</Td>
              <Td>{f.num(v.now.members)}</Td>
              <Td>{f.num(memberRuns)}</Td>
              <Td>{share(memberRuns, t.ok)}</Td>
            </tr>
          </Table>
        </Card>
        <Card title={m.visitors.plansTitle}>
          <Table head={m.visitors.plansHead}>
            {(['free', 'pro', 'enterprise'] as const).map((plan) => (
              <tr key={plan}>
                <Td>{segmentLabel[plan]}</Td>
                <Td>{f.num(v.accountsByPlan[plan])}</Td>
                <Td>{f.num(v.activeByPlan[plan])}</Td>
                <Td>{f.num(t.bySegment[plan])}</Td>
              </tr>
            ))}
          </Table>
          <p className="mt-2 text-label-sm text-on-surface-variant">{m.visitors.plansNote}</p>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">{m.tools.title}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat
          label={m.tools.topToday}
          value={topToday ? toolName(topToday.tool) : '—'}
          hint={topToday ? fmt(m.tools.successfulRuns, { n: f.num(topToday.ok) }) : m.tools.noRunsToday}
        />
        <Stat
          label={m.tools.top7}
          value={top7 ? toolName(top7.tool) : '—'}
          hint={top7 ? fmt(m.tools.successfulRuns, { n: f.num(top7.ok) }) : m.tools.noRuns7}
        />
        <Stat label={m.tools.ok} value={f.num(t.ok)} hint={<Trend now={t.ok} before={t.prevOk} />} />
        <Stat
          label={m.tools.failed}
          value={f.num(t.failed)}
          hint={fmt(m.tools.failedHint, { share: share(t.failed, t.ok + t.failed) })}
        />
        <Stat label={m.tools.retries} value={f.num(t.retries)} hint={m.tools.retriesHint} />
      </div>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={m.tools.perDay}>
          <div dir="ltr">
            <BarChart data={t.daily.ok} secondary={t.daily.failed} label={m.tools.chartDay} />
          </div>
        </Card>
        <Card title={m.tools.perWeek}>
          <div dir="ltr">
            <BarChart data={weekly.runs} label={m.tools.chartWeek} />
          </div>
        </Card>
      </div>

      <Card title={fmt(m.tools.tableTitle, { range: rangeText })} className="mb-4">
        <Table
          head={[
            '#',
            m.tools.tableHead.tool,
            m.tools.tableHead.successful,
            m.tools.tableHead.failed,
            m.tools.tableHead.retries,
            m.tools.tableHead.visitors,
            m.tools.tableHead.accounts,
            ...SEGMENTS.map((s) => m.runsBy[s]),
            m.tools.tableHead.change,
          ]}
          empty={m.tools.tableEmpty}
        >
          {t.tools.map((row, i) => (
            <tr key={row.tool}>
              <Td className="text-on-surface-variant">{f.num(i + 1)}</Td>
              <Td className="whitespace-nowrap">{toolName(row.tool)}</Td>
              <Td>{f.num(row.ok)}</Td>
              <Td className={row.failed ? 'text-error' : undefined}>{f.num(row.failed)}</Td>
              <Td>{f.num(row.retries)}</Td>
              <Td>{f.num(row.visitors)}</Td>
              <Td>{f.num(row.members)}</Td>
              {SEGMENTS.map((s) => (
                <Td key={s}>{f.num(row.bySegment[s])}</Td>
              ))}
              <Td>
                <Change now={row.ok} before={row.prevOk} />
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <h2 className="mb-2 text-title-sm text-on-surface">{m.geo.title}</h2>
      <Card title={fmt(m.geo.countryTitle, { range: rangeText })} className="mb-4">
        <Table head={m.geo.countryHead} empty={m.geo.noVisits}>
          {countries.map((c) => (
            <tr key={c.country ?? 'unknown'}>
              <Td className="whitespace-nowrap">
                {seeLogs ? (
                  <Link
                    href={`/admin/visitors?range=custom&from=${period.from}&to=${period.to}&country=${c.country ?? 'unknown'}`}
                    className="text-primary hover:underline"
                  >
                    {f.country(c.country)}
                  </Link>
                ) : (
                  f.country(c.country)
                )}
              </Td>
              <Td>{f.num(c.visitors)}</Td>
              <Td>{f.num(c.views)}</Td>
              <Td>{f.num(c.ok)}</Td>
              <Td className={c.failed ? 'text-error' : undefined}>{f.num(c.failed)}</Td>
              <Td className="whitespace-nowrap">{c.top ? toolName(c.top) : '—'}</Td>
            </tr>
          ))}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          {m.geo.note}{' '}
          <a href="https://db-ip.com" className="text-primary hover:underline" rel="noopener" target="_blank">
            {m.geo.attribution}
          </a>
          .
        </p>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={m.geo.pagesTitle}>
          <Table head={m.geo.pagesHead} empty={m.geo.noViews}>
            {audience.pages.map((r) => (
              <tr key={r.key}>
                <Td className="break-all">
                  <bdi dir="ltr">{pageLabel(r.key)}</bdi>
                </Td>
                <Td>{f.num(r.n)}</Td>
                <Td>{share(r.n, v.now.views)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={m.geo.sourcesTitle}>
          <Table head={m.geo.sourcesHead} empty={m.geo.noVisits}>
            {audience.sources.map((r) => (
              <tr key={r.key}>
                <Td className="break-all">
                  {r.key === 'direct' ? m.directSource : <bdi dir="ltr">{r.key}</bdi>}
                </Td>
                <Td>{f.num(r.n)}</Td>
                <Td>{share(r.n, landings)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={m.geo.languagesTitle}>
          <Table head={m.geo.languagesHead} empty={m.geo.noViews}>
            {audience.locales.map((r) => (
              <tr key={r.key}>
                <Td>{isLocale(r.key) ? (languageNames.of(r.key) ?? r.key) : r.key}</Td>
                <Td>{f.num(r.n)}</Td>
                <Td>{share(r.n, v.now.views)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={m.geo.devicesTitle}>
          <Table head={m.geo.devicesHead} empty={m.geo.noVisitors}>
            {audience.devices.map((r) => (
              <tr key={r.key}>
                <Td>{deviceName(r.key)}</Td>
                <Td>{f.num(r.n)}</Td>
                <Td>{share(r.n, devices)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">{m.limits.title}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label={m.limits.hit} value={f.num(limits.visitors)} hint={m.limits.hitHint} />
        <Stat
          label={m.limits.toPricing}
          value={f.num(limits.toPricing)}
          hint={fmt(m.limits.toPricingHint, { share: share(limits.toPricing, limits.visitors) })}
        />
        <Stat label={m.limits.pricing} value={f.num(limits.pricingVisitors)} hint={m.limits.pricingHint} />
      </div>
      <Card title={m.limits.tableTitle} className="mb-4">
        <Table head={m.limits.tableHead} empty={m.limits.tableEmpty}>
          {limits.rows.map((r) => (
            <tr key={`${r.kind} ${r.tool}`}>
              <Td>{m.limit[LIMIT_KEY[r.kind]]}</Td>
              <Td className="whitespace-nowrap">{toolName(r.tool)}</Td>
              <Td>{f.num(r.visitors)}</Td>
              <Td>{f.num(r.guests)}</Td>
              <Td>{f.num(r.hits)}</Td>
              <Td>
                {f.num(r.pricing)} ({share(r.pricing, r.visitors)})
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <h2 className="mb-2 text-title-sm text-on-surface">{m.funnel.title}</h2>
      <Card title={m.funnel.tableTitle} className="mb-4">
        <Table head={m.funnel.tableHead} empty={m.funnel.tableEmpty}>
          {funnel.map((r) => (
            <tr key={`${r.step} ${r.tool} ${r.product} ${r.source}`}>
              <Td>{m.funnel.step[r.step as keyof typeof m.funnel.step] ?? r.step}</Td>
              <Td className="whitespace-nowrap">{r.tool === '-' ? '—' : toolName(r.tool)}</Td>
              <Td>{r.product === '-' ? '—' : r.product}</Td>
              <Td className="break-all">
                {r.source === 'direct' ? m.directSource : <bdi dir="ltr">{r.source}</bdi>}
              </Td>
              <Td>{f.num(r.n)}</Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title={m.howCounted.title}>
        <ul className="list-disc space-y-1 ps-5 text-body-sm text-on-surface-variant">
          {m.howCounted.notes.map((note) => (
            <li key={note}>{rich(note)}</li>
          ))}
        </ul>
      </Card>
    </>
  );
}
