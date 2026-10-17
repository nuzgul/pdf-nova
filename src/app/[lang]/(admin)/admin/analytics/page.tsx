import Link from '@/i18n/Link';
import { getTool } from '@/features/tools/registry';
import { adminPage } from '@/features/admin/server';
import {
  BarChart,
  Card,
  countryLabel,
  fmtNum,
  NoAccess,
  PageHeader,
  Stat,
  Table,
  Td,
  Trend,
} from '@/features/admin/ui';
import { can } from '@/services/admin/rbac';
import { isLocale, LOCALE_NAMES } from '@/i18n/config';
import {
  addDays,
  audienceReport,
  countryReport,
  collectingSince,
  limitReport,
  type LimitKind,
  REPORT_TZ,
  resolvePeriod,
  SEGMENTS,
  todayInReport,
  type RangeKey,
  type Segment,
  toolReport,
  topTool,
  visitorReport,
  weeklyTrend,
} from '@/services/analytics/analytics';
import { cn } from '@/lib/utils/cn';

const SEGMENT_LABEL: Record<Segment, string> = {
  guest: 'Guests (no account)',
  free: 'Free',
  pro: 'Pro',
  enterprise: 'Enterprise',
};
const LIMIT_LABEL: Record<LimitKind, string> = {
  upgrade: 'Pro-only tool',
  'file-size': 'File over plan size',
  'ai-daily': 'Daily AI limit',
};
const toolName = (slug: string) => getTool(slug)?.name ?? slug;
/** "/merge-pdf" → "Merge PDF (/merge-pdf)"; other routes as they are. */
const pageLabel = (path: string) => {
  const tool = getTool(path.slice(1));
  return tool ? `${tool.name} (${path})` : path === '/' ? 'Home (/)' : path;
};
const share = (n: number, total: number) => (total ? `${Math.round((n / total) * 100)}%` : '—');

function Change({ now, before }: { now: number; before: number }) {
  if (!now && !before) return <span className="text-on-surface-variant">—</span>;
  if (!before) return <span className="text-tertiary">new</span>;
  const pct = Math.round(((now - before) / before) * 100);
  return (
    <span
      className={pct >= 0 ? 'text-tertiary' : 'text-error'}
    >{`${pct >= 0 ? '+' : '−'}${Math.abs(pct)}%`}</span>
  );
}

function RangeFilter({
  current,
  from,
  to,
  today,
}: {
  current: RangeKey;
  from: string;
  to: string;
  today: string;
}) {
  const presets: [RangeKey, string][] = [
    ['today', 'Today'],
    ['7d', 'Last 7 days'],
    ['30d', 'Last 30 days'],
  ];
  return (
    <div className="flex flex-wrap items-end gap-3">
      <nav aria-label="Date range" className="flex gap-1 rounded-lg bg-surface-container p-1">
        {presets.map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/analytics?range=${key}`}
            aria-current={key === current ? 'page' : undefined}
            className={cn(
              'rounded-md px-3 py-1 text-label-md whitespace-nowrap',
              key === current
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
      {/* Plain GET form: the page re-renders on the server with the new range. */}
      <form method="get" className="flex flex-wrap items-end gap-2" aria-label="Custom date range">
        <input type="hidden" name="range" value="custom" />
        <label className="flex flex-col text-label-sm text-on-surface-variant">
          From
          <input
            type="date"
            name="from"
            required
            defaultValue={from}
            max={today}
            className="rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-body-sm text-on-surface"
          />
        </label>
        <label className="flex flex-col text-label-sm text-on-surface-variant">
          To
          <input
            type="date"
            name="to"
            required
            defaultValue={to}
            max={today}
            className="rounded-md border border-outline-variant bg-surface-container-lowest px-2 py-1 text-body-sm text-on-surface"
          />
        </label>
        <button
          type="submit"
          className={cn(
            'rounded-md px-3 py-1.5 text-label-md',
            current === 'custom' ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface',
          )}
        >
          Apply
        </button>
      </form>
    </div>
  );
}

export default async function AdminAnalytics({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const admin = await adminPage('jobs.read');
  if (!admin) return <NoAccess />;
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
  const landings = audience.sources.reduce((n, r) => n + r.n, 0);
  const devices = audience.devices.reduce((n, r) => n + r.n, 0);

  return (
    <>
      <PageHeader
        title="Analytics"
        intro={
          <>
            Visitors, accounts and PDF tool runs from PDF NOVA&rsquo;s own cookieless analytics. Days are
            calendar days in {REPORT_TZ}.{' '}
            {since
              ? `Collected since ${since}; there is no earlier history.`
              : 'Nothing collected yet: numbers start with the first visit after this release.'}{' '}
            Server processing times and errors are under PDF Tools and Processing Jobs.
          </>
        }
      />
      <div className="mb-4">
        <RangeFilter current={period.key} from={period.from} to={period.to} today={today} />
        <p className="mt-2 text-label-sm text-on-surface-variant">
          Showing {rangeText}; changes compare with the {single ? 'day' : 'same number of days'} before.
        </p>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">Visitors and accounts</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        <Stat
          label="Page views"
          value={fmtNum(v.now.views)}
          hint={<Trend now={v.now.views} before={v.prev.views} />}
        />
        <Stat
          label="Sessions"
          value={fmtNum(v.now.sessions)}
          hint={<Trend now={v.now.sessions} before={v.prev.sessions} />}
        />
        <Stat
          label="Unique visitors"
          value={fmtNum(v.now.visitors)}
          hint={<Trend now={v.now.visitors} before={v.prev.visitors} />}
        />
        <Stat
          label="Anonymous visitors"
          value={fmtNum(v.now.guests)}
          hint={`${share(v.now.guests, v.now.visitors)} of visitors`}
        />
        <Stat
          label="Active users"
          value={fmtNum(v.now.members)}
          hint={<Trend now={v.now.members} before={v.prev.members} />}
        />
        <Stat
          label="New registrations"
          value={fmtNum(v.newAccounts)}
          hint={<Trend now={v.newAccounts} before={v.newAccountsPrev} />}
        />
        <Stat label="Registered users" value={fmtNum(v.accounts)} hint="all accounts, today" />
      </div>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Unique visitors per day">
          <BarChart data={v.dailyVisitors} label="Unique visitors" />
        </Card>
        <Card title="Unique visitors per week (last 8 weeks)">
          <BarChart data={weekly.visitors} label="Unique visitors per week" />
        </Card>
      </div>

      <div className="mb-6 grid gap-3 lg:grid-cols-2">
        <Card title="Guests and registered users">
          <Table head={['Segment', 'Visitors / users', 'Successful tool runs', 'Share of runs']}>
            <tr>
              <Td>{SEGMENT_LABEL.guest}</Td>
              <Td>{fmtNum(v.now.guests)}</Td>
              <Td>{fmtNum(t.bySegment.guest)}</Td>
              <Td>{share(t.bySegment.guest, t.ok)}</Td>
            </tr>
            <tr>
              <Td>Registered (signed in)</Td>
              <Td>{fmtNum(v.now.members)}</Td>
              <Td>{fmtNum(memberRuns)}</Td>
              <Td>{share(memberRuns, t.ok)}</Td>
            </tr>
          </Table>
        </Card>
        <Card title="Free and Pro">
          <Table head={['Plan', 'Accounts (today)', 'Active in range', 'Successful tool runs']}>
            {(['free', 'pro', 'enterprise'] as const).map((plan) => (
              <tr key={plan}>
                <Td>{SEGMENT_LABEL[plan]}</Td>
                <Td>{fmtNum(v.accountsByPlan[plan])}</Td>
                <Td>{fmtNum(v.activeByPlan[plan])}</Td>
                <Td>{fmtNum(t.bySegment[plan])}</Td>
              </tr>
            ))}
          </Table>
          <p className="mt-2 text-label-sm text-on-surface-variant">
            &ldquo;Active&rdquo; and runs use the plan at the time of each visit or run.
          </p>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">PDF tools</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat
          label="Most used today"
          value={topToday ? toolName(topToday.tool) : '—'}
          hint={topToday ? `${fmtNum(topToday.ok)} successful runs` : 'No runs today yet'}
        />
        <Stat
          label="Most used, last 7 days"
          value={top7 ? toolName(top7.tool) : '—'}
          hint={top7 ? `${fmtNum(top7.ok)} successful runs` : 'No runs in the last 7 days'}
        />
        <Stat label="Successful runs" value={fmtNum(t.ok)} hint={<Trend now={t.ok} before={t.prevOk} />} />
        <Stat
          label="Failed runs"
          value={fmtNum(t.failed)}
          hint={`${share(t.failed, t.ok + t.failed)} of all runs`}
        />
        <Stat label="Retries" value={fmtNum(t.retries)} hint="run again within 10 min of a failure" />
      </div>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Tool runs per day (failures in red)">
          <BarChart data={t.daily.ok} secondary={t.daily.failed} label="Successful tool runs" />
        </Card>
        <Card title="Successful tool runs per week (last 8 weeks)">
          <BarChart data={weekly.runs} label="Successful tool runs per week" />
        </Card>
      </div>

      <Card title={`Most used PDF tools — ${rangeText}`} className="mb-4">
        <Table
          head={[
            '#',
            'Tool',
            'Successful',
            'Failed',
            'Retries',
            'Unique visitors',
            'Accounts',
            ...SEGMENTS.map((s) => (s === 'guest' ? 'Guest runs' : `${SEGMENT_LABEL[s]} runs`)),
            'Change',
          ]}
          empty="No tool runs in this range."
        >
          {t.tools.map((row, i) => (
            <tr key={row.tool}>
              <Td className="text-on-surface-variant">{i + 1}</Td>
              <Td className="whitespace-nowrap">{toolName(row.tool)}</Td>
              <Td>{fmtNum(row.ok)}</Td>
              <Td className={row.failed ? 'text-error' : undefined}>{fmtNum(row.failed)}</Td>
              <Td>{fmtNum(row.retries)}</Td>
              <Td>{fmtNum(row.visitors)}</Td>
              <Td>{fmtNum(row.members)}</Td>
              {SEGMENTS.map((s) => (
                <Td key={s}>{fmtNum(row.bySegment[s])}</Td>
              ))}
              <Td>
                <Change now={row.ok} before={row.prevOk} />
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <h2 className="mb-2 text-title-sm text-on-surface">Where visitors come from</h2>
      <Card title={`Visitors by country — ${rangeText}`} className="mb-4">
        <Table
          head={[
            'Country',
            'Unique visitors',
            'Page views',
            'Successful runs',
            'Failed runs',
            'Most used tool',
          ]}
          empty="No visits in this range."
        >
          {countries.map((c) => (
            <tr key={c.country ?? 'unknown'}>
              <Td className="whitespace-nowrap">
                {seeLogs ? (
                  <Link
                    href={`/admin/visitors?range=custom&from=${period.from}&to=${period.to}&country=${c.country ?? 'unknown'}`}
                    className="text-primary hover:underline"
                  >
                    {countryLabel(c.country)}
                  </Link>
                ) : (
                  countryLabel(c.country)
                )}
              </Td>
              <Td>{fmtNum(c.visitors)}</Td>
              <Td>{fmtNum(c.views)}</Td>
              <Td>{fmtNum(c.ok)}</Td>
              <Td className={c.failed ? 'text-error' : undefined}>{fmtNum(c.failed)}</Td>
              <Td className="whitespace-nowrap">{c.top ? toolName(c.top) : '—'}</Td>
            </tr>
          ))}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          Country of the visitor&rsquo;s IP address at the time of the visit (VPNs, proxies and mobile
          networks can show another country). &ldquo;Unknown&rdquo;: reserved addresses, addresses not in the
          database, and visits recorded before country detection was switched on (October 2026).{' '}
          <a href="https://db-ip.com" className="text-primary hover:underline" rel="noopener" target="_blank">
            IP Geolocation by DB-IP
          </a>
          .
        </p>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Top pages">
          <Table head={['Page', 'Views', 'Share']} empty="No page views in this range.">
            {audience.pages.map((r) => (
              <tr key={r.key}>
                <Td className="break-all">{pageLabel(r.key)}</Td>
                <Td>{fmtNum(r.n)}</Td>
                <Td>{share(r.n, v.now.views)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Traffic sources (first page of a visit)">
          <Table head={['Source', 'Visits', 'Share']} empty="No visits in this range.">
            {audience.sources.map((r) => (
              <tr key={r.key}>
                <Td className="break-all">{r.key === 'direct' ? 'Direct / unknown' : r.key}</Td>
                <Td>{fmtNum(r.n)}</Td>
                <Td>{share(r.n, landings)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Languages (page views)">
          <Table head={['Language', 'Views', 'Share']} empty="No page views in this range.">
            {audience.locales.map((r) => (
              <tr key={r.key}>
                <Td>{isLocale(r.key) ? LOCALE_NAMES[r.key] : r.key}</Td>
                <Td>{fmtNum(r.n)}</Td>
                <Td>{share(r.n, v.now.views)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Devices (visitors)">
          <Table head={['Device', 'Visitors', 'Share']} empty="No visitors in this range.">
            {audience.devices.map((r) => (
              <tr key={r.key}>
                <Td className="capitalize">{r.key}</Td>
                <Td>{fmtNum(r.n)}</Td>
                <Td>{share(r.n, devices)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      <h2 className="mb-2 text-title-sm text-on-surface">Pro limits</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Visitors who hit a limit" value={fmtNum(limits.visitors)} hint="Free users and guests" />
        <Stat
          label="…then opened Pricing"
          value={fmtNum(limits.toPricing)}
          hint={`${share(limits.toPricing, limits.visitors)} of them, same day`}
        />
        <Stat label="Visitors on Pricing" value={fmtNum(limits.pricingVisitors)} hint="for any reason" />
      </div>
      <Card title="What made people want Pro" className="mb-4">
        <Table
          head={['Limit', 'Tool', 'Visitors', 'Guests', 'Times refused', 'Opened Pricing']}
          empty="No plan limits were hit in this range."
        >
          {limits.rows.map((r) => (
            <tr key={`${r.kind} ${r.tool}`}>
              <Td>{LIMIT_LABEL[r.kind]}</Td>
              <Td className="whitespace-nowrap">{toolName(r.tool)}</Td>
              <Td>{fmtNum(r.visitors)}</Td>
              <Td>{fmtNum(r.guests)}</Td>
              <Td>{fmtNum(r.hits)}</Td>
              <Td>
                {fmtNum(r.pricing)} ({share(r.pricing, r.visitors)})
              </Td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="How these numbers are counted">
        <ul className="list-disc space-y-1 ps-5 text-body-sm text-on-surface-variant">
          <li>
            <strong>Page view</strong>: one page opened in a browser with JavaScript (crawlers, link previews
            and admin pages are not counted).
          </li>
          <li>
            <strong>Session</strong>: a series of page views by one visitor with less than 30 minutes between
            them (a session crossing midnight counts on both days).
          </li>
          <li>
            <strong>Unique visitor</strong>: a guest is one browser (IP address + browser version) on one day;
            a signed-in user is one account. No cookie is used and the guests&rsquo; daily key is deleted at
            midnight, so a guest who returns on another day counts again (over several days the guest figure
            is visitor-days), and a guest who signs in counts once as a guest and once as a user that day.
          </li>
          <li>
            <strong>Anonymous visitor</strong>: a visitor who was not signed in.{' '}
            <strong>Authenticated users</strong> (&ldquo;Active users&rdquo;) are counted by account.
          </li>
          <li>
            <strong>Active user</strong>: a registered account that opened the site while signed in during the
            range. <strong>Registered users</strong>: all accounts that exist today.
          </li>
          <li>
            <strong>Tool run</strong>: one finished processing job in a tool (e.g. a merge, a compression, an
            OCR pass, an AI answer), reported once with a random id so it is never counted twice. Opening a
            tool page or clicking a button is not a run; cancelled jobs are not counted. Failed runs are
            counted separately; a run within 10 minutes after a failure of the same tool by the same visitor
            is a retry.
          </li>
          <li>
            <strong>Pages</strong> are known routes only (ids, tokens and query strings are dropped).{' '}
            <strong>Source</strong>: the referring site of the first page of a visit (&ldquo;Direct /
            unknown&rdquo; when the browser sends none). <strong>Device</strong>: from the browser&rsquo;s
            User-Agent, once per visitor per day.
          </li>
          <li>
            <strong>Pro limits</strong>: a Free user or guest refused by the server — a Pro-only tool, a file
            over the plan&rsquo;s size, or the daily AI cap — counted once per visitor, day, limit and tool
            (&ldquo;Times refused&rdquo; counts every attempt). These are not counted as failed runs.
            &ldquo;Opened Pricing&rdquo; means the same visitor viewed /pricing the same day (before or
            after).
          </li>
          <li>
            Visitors with Global Privacy Control or Do Not Track, and visitors whose browser blocks the
            request, are not counted. Nothing about files is collected: no names, contents, text, sizes or
            options.
          </li>
          <li>
            IP addresses are kept only in the Visitor Logs (Super Admin and Admin), for 30 days; the
            statistics on this page keep the country, never the address.
          </li>
        </ul>
      </Card>
    </>
  );
}
