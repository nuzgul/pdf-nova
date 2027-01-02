import { headers } from 'next/headers';
import Link from '@/i18n/Link';
import { withBasePath } from '@/config/base-path';
import { getTool } from '@/features/tools/registry';
import { adminPage } from '@/features/admin/server';
import { getAdminText } from '@/features/admin/i18n';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { localizePath } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { ActionButton } from '@/features/admin/AdminActions';
import { Badge, Card, NoAccess, PageHeader, Pager, pageParam, Td } from '@/features/admin/ui';
import { PLAN_ORDER } from '@/lib/entitlements/plans';
import {
  LOG_RETENTION_DAYS,
  hiddenAddresses,
  LOG_SORTS,
  logCountries,
  type LogFilter,
  type LogSort,
  REPORT_TZ,
  resolvePeriod,
  visitorLog,
} from '@/services/analytics/analytics';
import { cn } from '@/lib/utils/cn';
import { addressOf, clientIp } from '@/services/api/rate-limit';

const PAGE_SIZE = 50;
const PATH = '/admin/visitors';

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
  const { t: m, f, locale } = await getAdminText('admin-analytics');
  const tools = await getLocalizedTools(locale);
  const text = m.logs;
  const STATUS = { view: text.statusView, ok: text.statusOk, error: text.statusError } as const;
  const PLAN_LABEL = { free: m.segment.free, pro: m.segment.pro, enterprise: m.segment.enterprise } as const;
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
  const hidden = hiddenAddresses(admin.db);
  const myIp = clientIp({ headers: await headers() });
  const myAddress = myIp ? addressOf(myIp) : null;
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
    [fmt(text.colDate, { tz: REPORT_TZ }), 'at'],
    [text.colIp, 'ip'],
    [text.colCountry, 'country'],
    [text.colDevice, null],
    [text.colOs, null],
    [text.colBrowser, null],
    [text.colSource, null],
    [text.colUserType, null],
    [text.colAccount, null],
    [text.colPlan, 'plan'],
    [text.colPage, 'page'],
    [text.colStatus, 'status'],
  ];
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';

  return (
    <>
      <PageHeader title={text.title} intro={fmt(text.intro, { days: f.num(LOG_RETENTION_DAYS) })} />
      <Card title={text.hiddenTitle} className="mb-4">
        <p className="text-body-sm text-on-surface-variant">{text.hiddenIntro}</p>
        {myAddress && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-body-sm">
            <span>
              {text.yourAddress}{' '}
              <bdi dir="ltr" className="font-mono">
                {myAddress}
              </bdi>
            </span>
            {!hidden.includes(myAddress) && (
              <ActionButton
                endpoint="/api/admin/visitors"
                body={{ action: 'hide' }}
                label={text.hideMine}
                tone="primary"
              />
            )}
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-body-sm">
          {text.hiddenList} {!hidden.length && text.hiddenNone}
          {hidden.map((address) => (
            <span key={address} className="inline-flex items-center gap-1">
              <bdi dir="ltr" className="font-mono">
                {address}
              </bdi>
              <ActionButton
                endpoint="/api/admin/visitors"
                body={{ action: 'show', address }}
                label={text.showAgain}
              />
            </span>
          ))}
        </div>
      </Card>
      <Card>
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, PATH))}
        >
          <input type="hidden" name="range" value="custom" />
          <label className="text-label-md">
            {text.from}
            <input type="date" name="from" defaultValue={period.from} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            {text.to}
            <input type="date" name="to" defaultValue={period.to} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            {text.ip}
            <input
              name="ip"
              defaultValue={filter.ip ?? ''}
              placeholder={text.ipPlaceholder}
              inputMode="text"
              className={`${input} mt-1 block w-40`}
            />
          </label>
          <label className="text-label-md">
            {text.country}
            <select name="country" defaultValue={filter.country ?? ''} className={`${input} mt-1 block`}>
              <option value="">{text.all}</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {f.country(c)}
                </option>
              ))}
              <option value="unknown">{text.unknown}</option>
            </select>
          </label>
          <label className="text-label-md">
            {text.userType}
            <select name="type" defaultValue={filter.type ?? ''} className={`${input} mt-1 block`}>
              <option value="">{text.all}</option>
              <option value="guest">{text.guest}</option>
              <option value="registered">{text.registered}</option>
            </select>
          </label>
          <label className="text-label-md">
            {text.plan}
            <select name="plan" defaultValue={filter.plan ?? ''} className={`${input} mt-1 block`}>
              <option value="">{text.all}</option>
              {PLAN_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PLAN_LABEL[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            {text.tool}
            <select name="tool" defaultValue={filter.tool ?? ''} className={`${input} mt-1 block max-w-48`}>
              <option value="">{text.all}</option>
              {[...tools.list]
                .sort((a, b) => a.name.localeCompare(b.name, locale))
                .map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-label-md">
            {text.status}
            <select name="status" defaultValue={filter.status ?? ''} className={`${input} mt-1 block`}>
              <option value="">{text.all}</option>
              <option value="view">{text.statusView}</option>
              <option value="ok">{text.statusOk}</option>
              <option value="error">{text.statusError}</option>
            </select>
          </label>
          <input type="hidden" name="sort" value={filter.sort} />
          <input type="hidden" name="dir" value={filter.desc ? 'desc' : 'asc'} />
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {text.apply}
          </button>
          <Link href={PATH} className="px-2 py-1.5 text-label-md text-primary hover:underline">
            {text.reset}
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
                    <Td className="whitespace-nowrap tabular-nums">
                      <bdi dir="ltr">{fmtTime(r.at)}</bdi>
                    </Td>
                    <Td className="font-mono text-label-md break-all">
                      {r.ip ? (
                        <span className="inline-flex flex-wrap items-center gap-1">
                          <bdi dir="ltr">{r.ip}</bdi>
                          <ActionButton
                            endpoint="/api/admin/visitors"
                            body={{ action: 'hide', ip: r.ip }}
                            label={text.hideIp}
                            confirm={fmt(text.hideIpConfirm, { address: addressOf(r.ip) })}
                          />
                        </span>
                      ) : (
                        text.unknown
                      )}
                    </Td>
                    <Td className="whitespace-nowrap">{f.country(r.country)}</Td>
                    <Td className="whitespace-nowrap">
                      {r.device ? (m.device[r.device as keyof typeof m.device] ?? r.device) : text.unknown}
                    </Td>
                    <Td className="whitespace-nowrap">{r.os ?? text.unknown}</Td>
                    <Td className="whitespace-nowrap">{r.browser ?? text.unknown}</Td>
                    <Td className="break-all">
                      {r.source === 'direct' ? (
                        m.directSource
                      ) : r.source ? (
                        <bdi dir="ltr">{r.source}</bdi>
                      ) : (
                        '—'
                      )}
                    </Td>
                    <Td>{r.userId ? text.registered : text.guest}</Td>
                    <Td className="break-all">
                      {r.userId ? (
                        <Link href={`/admin/users/${r.userId}`} className="text-primary hover:underline">
                          <bdi dir="ltr">
                            {r.email ?? fmt(text.deletedAccount, { id: r.userId.slice(0, 8) })}
                          </bdi>
                        </Link>
                      ) : (
                        '—'
                      )}
                    </Td>
                    <Td>{r.userId ? PLAN_LABEL[PLAN_ORDER.find((p) => p === r.plan) ?? 'free'] : '—'}</Td>
                    <Td className="whitespace-nowrap">
                      {r.tool ? (tools.get(r.tool)?.name ?? r.tool) : <bdi dir="ltr">{r.page}</bdi>}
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
                    {text.empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager path={PATH} page={filter.page} pageSize={PAGE_SIZE} total={total} params={params} />
        <p className="mt-3 text-label-sm text-on-surface-variant">
          {text.footer}{' '}
          <a href="https://db-ip.com" className="text-primary hover:underline" rel="noopener" target="_blank">
            {m.geo.attribution}
          </a>
          .
        </p>
      </Card>
    </>
  );
}
