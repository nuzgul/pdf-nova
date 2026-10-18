import Link from '@/i18n/Link';
import { withBasePath } from '@/config/base-path';
import { getTool, TOOLS } from '@/features/tools/registry';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, countryLabel, NoAccess, PageHeader, Pager, pageParam, Td } from '@/features/admin/ui';
import { PLAN_ORDER, type PlanId } from '@/lib/entitlements/plans';
import {
  LOG_RETENTION_DAYS,
  LOG_SORTS,
  logCountries,
  type LogFilter,
  type LogSort,
  REPORT_TZ,
  resolvePeriod,
  visitorLog,
} from '@/services/analytics/analytics';
import { cn } from '@/lib/utils/cn';

const PAGE_SIZE = 50;
const PATH = '/admin/visitors';
const STATUS = { view: 'Page view', ok: 'Success', error: 'Failure' } as const;
const PLAN_LABEL: Record<PlanId, string> = { free: 'Free', pro: 'Pro', enterprise: 'Enterprise' };

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: REPORT_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const fmtTime = (ms: number) => {
  const p = Object.fromEntries(timeFormat.formatToParts(ms).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
};

type Search = Record<
  'range' | 'from' | 'to' | 'ip' | 'country' | 'type' | 'plan' | 'tool' | 'status' | 'sort' | 'dir' | 'page',
  string | undefined
>;

const pick = <T extends string>(value: string | undefined, allowed: readonly T[]) =>
  allowed.includes(value as T) ? (value as T) : undefined;

export default async function VisitorLogs({ searchParams }: { searchParams: Promise<Partial<Search>> }) {
  // IP addresses are personal data: Super Admin and Admin only, checked here on the server. There is no API.
  const admin = await adminPage('visitors.read');
  if (!admin) return <NoAccess />;
  const sp = await searchParams;
  const period = resolvePeriod(sp);
  const country = sp.country === 'unknown' || /^[A-Z]{2}$/.test(sp.country ?? '') ? sp.country : undefined;
  const filter: LogFilter = {
    from: period.from,
    to: period.to,
    ip: /^[0-9a-fA-F.:]{1,45}$/.test(sp.ip ?? '') ? sp.ip : undefined,
    country,
    type: pick(sp.type, ['guest', 'registered'] as const),
    plan: pick(sp.plan, PLAN_ORDER),
    tool: sp.tool && getTool(sp.tool) ? sp.tool : undefined,
    status: pick(sp.status, ['view', 'ok', 'error'] as const),
    sort: pick(sp.sort, LOG_SORTS) ?? 'at',
    desc: sp.dir !== 'asc',
    page: pageParam(sp.page),
    pageSize: PAGE_SIZE,
  };
  const { rows, total } = visitorLog(admin.db, filter);
  const countries = logCountries(admin.db);
  // Current filters as query params (for the pager and the sortable headers).
  const params: Record<string, string | undefined> = {
    range: period.key,
    from: period.key === 'custom' ? period.from : undefined,
    to: period.key === 'custom' ? period.to : undefined,
    ip: filter.ip,
    country: filter.country,
    type: filter.type,
    plan: filter.plan,
    tool: filter.tool,
    status: filter.status,
    sort: filter.sort,
    dir: filter.desc ? 'desc' : 'asc',
  };
  const sortHref = (key: LogSort) => {
    const q = new URLSearchParams(
      Object.entries({
        ...params,
        sort: key,
        dir: filter.sort === key && filter.desc ? 'asc' : 'desc',
      }).filter(([, v]) => v) as [string, string][],
    );
    return `${PATH}?${q}`;
  };
  const head: [string, LogSort | null][] = [
    [`Date & time (${REPORT_TZ})`, 'at'],
    ['IP address', 'ip'],
    ['Country', 'country'],
    ['User type', null],
    ['Account', null],
    ['Plan', 'plan'],
    ['Page / tool', 'page'],
    ['Status', 'status'],
  ];
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';

  return (
    <>
      <PageHeader
        title="Visitor logs"
        intro={`One row per page view and per finished tool run, with the visitor's public IP address and its country. Kept ${LOG_RETENTION_DAYS} days, then deleted. Visitors with Global Privacy Control or Do Not Track and blocked requests are not logged. A country comes from the IP address and can be wrong (VPNs, proxies, mobile networks, shared addresses).`}
      />
      <Card>
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath(PATH)}>
          <input type="hidden" name="range" value="custom" />
          <label className="text-label-md">
            From
            <input type="date" name="from" defaultValue={period.from} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            To
            <input type="date" name="to" defaultValue={period.to} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            IP address
            <input
              name="ip"
              defaultValue={filter.ip ?? ''}
              placeholder="e.g. 203.0.113."
              inputMode="text"
              className={`${input} mt-1 block w-40`}
            />
          </label>
          <label className="text-label-md">
            Country
            <select name="country" defaultValue={filter.country ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {countryLabel(c)}
                </option>
              ))}
              <option value="unknown">Unknown</option>
            </select>
          </label>
          <label className="text-label-md">
            User type
            <select name="type" defaultValue={filter.type ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="guest">Guest</option>
              <option value="registered">Registered</option>
            </select>
          </label>
          <label className="text-label-md">
            Plan
            <select name="plan" defaultValue={filter.plan ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              {PLAN_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PLAN_LABEL[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            Tool
            <select name="tool" defaultValue={filter.tool ?? ''} className={`${input} mt-1 block max-w-48`}>
              <option value="">All</option>
              {[...TOOLS]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-label-md">
            Status
            <select name="status" defaultValue={filter.status ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="view">Page view</option>
              <option value="ok">Success</option>
              <option value="error">Failure</option>
            </select>
          </label>
          <input type="hidden" name="sort" value={filter.sort} />
          <input type="hidden" name="dir" value={filter.desc ? 'desc' : 'asc'} />
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
          <Link href={PATH} className="px-2 py-1.5 text-label-md text-primary hover:underline">
            Reset
          </Link>
        </form>

        {/* Own table (not <Table>): the headers are sort links. */}
        <div className="overflow-x-auto">
          <table className="w-full text-start text-body-sm">
            <thead>
              <tr className="border-b border-hairline text-label-sm text-on-surface-variant">
                {head.map(([label, key]) => (
                  <th
                    key={label}
                    className="px-2 py-2 text-start font-medium whitespace-nowrap"
                    aria-sort={
                      key && key === filter.sort ? (filter.desc ? 'descending' : 'ascending') : undefined
                    }
                  >
                    {key ? (
                      <Link
                        href={sortHref(key)}
                        className={cn('hover:text-on-surface', key === filter.sort && 'text-primary')}
                      >
                        {label}
                        {key === filter.sort ? (filter.desc ? ' ↓' : ' ↑') : ''}
                      </Link>
                    ) : (
                      label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {rows.length ? (
                rows.map((r) => (
                  <tr key={r.id}>
                    <Td className="whitespace-nowrap tabular-nums">{fmtTime(r.at)}</Td>
                    <Td className="font-mono text-label-md break-all">{r.ip ?? 'Unknown'}</Td>
                    <Td className="whitespace-nowrap">{countryLabel(r.country)}</Td>
                    <Td>{r.userId ? 'Registered' : 'Guest'}</Td>
                    <Td className="break-all">
                      {r.userId ? (
                        <Link href={`/admin/users/${r.userId}`} className="text-primary hover:underline">
                          {r.email ?? `deleted account (${r.userId.slice(0, 8)}…)`}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </Td>
                    <Td>{r.userId ? PLAN_LABEL[PLAN_ORDER.find((p) => p === r.plan) ?? 'free'] : '—'}</Td>
                    <Td className="whitespace-nowrap">
                      {r.tool ? (getTool(r.tool)?.name ?? r.tool) : r.page}
                    </Td>
                    <Td>
                      <Badge tone={r.status === 'ok' ? 'ok' : r.status === 'error' ? 'bad' : 'neutral'}>
                        {STATUS[r.status]}
                      </Badge>
                    </Td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={head.length} className="px-2 py-6 text-center text-on-surface-variant">
                    No visitor activity matches these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager path={PATH} page={filter.page} pageSize={PAGE_SIZE} total={total} params={params} />
        <p className="mt-3 text-label-sm text-on-surface-variant">
          Only the IP address Apache received the request from is used (never a header the browser can set).{' '}
          <a href="https://db-ip.com" className="text-primary hover:underline" rel="noopener" target="_blank">
            IP Geolocation by DB-IP
          </a>
          .
        </p>
      </Card>
    </>
  );
}
