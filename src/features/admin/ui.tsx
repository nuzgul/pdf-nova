import Link from '@/i18n/Link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import type { TicketStatus } from '@/services/support/tickets';

/** Small server-rendered building blocks of the admin dashboard (English-only internal tool). */

export const fmtNum = (n: number | null | undefined) =>
  n === null || n === undefined ? '—' : new Intl.NumberFormat('en-US').format(n);
export const fmtDate = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === ''
    ? '—'
    : new Date(value).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
export const fmtUsd = (n: number | null) => (n === null ? '—' : `$${n < 1 ? n.toFixed(4) : n.toFixed(2)}`);
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
/** "🇫🇷 France" for an ISO country code; "Unknown" when there is none. */
export const countryLabel = (code: string | null | undefined) => {
  if (!code || !/^[A-Z]{2}$/.test(code)) return 'Unknown';
  const flag = String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0)));
  return `${flag} ${regionNames.of(code) ?? code}`;
};
export const fmtMs = (ms: number | null | undefined) =>
  ms === null || ms === undefined ? '—' : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;

export function PageHeader({
  title,
  intro,
  actions,
}: {
  title: string;
  intro?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-headline-sm text-on-surface">{title}</h1>
        {intro && <p className="mt-1 max-w-3xl text-body-sm text-on-surface-variant">{intro}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({
  title,
  children,
  className,
  actions,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section
      className={cn(
        // min-w-0: inside a grid, a wide table scrolls in its own box instead of widening the page.
        'min-w-0 rounded-xl border border-hairline bg-surface-container-lowest p-4 shadow-sm',
        className,
      )}
    >
      {(title || actions) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-title-sm text-on-surface">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface-container-lowest p-4 shadow-sm">
      <p className="text-label-sm tracking-wide text-on-surface-variant uppercase">{label}</p>
      <p className="mt-1 text-headline-sm text-on-surface tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-label-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

/** Change against the previous period, or nothing when there is no previous value. */
export function Trend({ now, before }: { now: number; before: number }) {
  if (!before && !now) return null;
  if (!before) return <span className="text-tertiary">new this period</span>;
  const pct = Math.round(((now - before) / before) * 100);
  return (
    <span className={pct >= 0 ? 'text-tertiary' : 'text-error'}>
      {pct >= 0 ? '▲' : '▼'} {Math.abs(pct)}% vs previous period
    </span>
  );
}

/** Daily bars (inline SVG, no chart library). Values are real counts; an all-zero series says so. */
export function BarChart({
  data,
  label,
  secondary,
}: {
  data: { day: string; value: number }[];
  label: string;
  /** Optional overlay (e.g. errors) drawn in the error colour. */
  secondary?: { day: string; value: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const w = 100 / data.length;
  return (
    <figure>
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="h-36 w-full"
        role="img"
        aria-label={`${label}: ${total} in total`}
      >
        {data.map((d, i) => {
          const h = (d.value / max) * 38;
          const e = secondary ? ((secondary[i]?.value ?? 0) / max) * 38 : 0;
          return (
            <g key={d.day}>
              <title>{`${d.day}: ${d.value}${secondary ? ` (${secondary[i]?.value ?? 0} errors)` : ''}`}</title>
              <rect
                x={i * w + w * 0.15}
                y={40 - h}
                width={w * 0.7}
                height={h}
                className="fill-primary-container"
              />
              {e > 0 && (
                <rect x={i * w + w * 0.15} y={40 - e} width={w * 0.7} height={e} className="fill-error" />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex justify-between text-label-sm text-on-surface-variant">
        <span>{data[0]?.day}</span>
        <span>
          {total === 0 ? 'No data in this range' : `${fmtNum(total)} total · peak ${fmtNum(max)}/day`}
        </span>
        <span>{data.at(-1)?.day}</span>
      </figcaption>
    </figure>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: string }) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start text-body-sm">
        <thead>
          <tr className="border-b border-hairline text-label-sm text-on-surface-variant">
            {head.map((h) => (
              <th key={h} className="px-2 py-2 text-start font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {hasRows ? (
            children
          ) : (
            <tr>
              <td colSpan={head.length} className="px-2 py-6 text-center text-on-surface-variant">
                {empty ?? 'Nothing yet.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export const Td = ({
  children,
  className,
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) => (
  <td colSpan={colSpan} className={cn('px-2 py-2 align-top', className)}>
    {children}
  </td>
);

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'ok' | 'warn' | 'bad' | 'neutral' | 'brand';
  children: ReactNode;
}) {
  const tones = {
    ok: 'bg-tertiary/15 text-tertiary',
    warn: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
    bad: 'bg-error/15 text-error',
    neutral: 'bg-surface-container-high text-on-surface-variant',
    brand: 'bg-primary-fixed text-primary',
  };
  return (
    <span className={cn('inline-flex rounded-full px-2 py-0.5 text-label-sm whitespace-nowrap', tones[tone])}>
      {children}
    </span>
  );
}

/** Truthful placeholder for something not built or not configured yet. */
export function NotAvailable({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-5">
      <p className="text-title-sm text-on-surface">{title}</p>
      <div className="mt-2 max-w-3xl space-y-2 text-body-sm text-on-surface-variant">{children}</div>
    </div>
  );
}

export function NoAccess() {
  return (
    <NotAvailable title="No access">
      <p>Your admin role does not include this module. Ask a Super Admin if you need it.</p>
    </NotAvailable>
  );
}

/** Range tabs (7/30/90 days) as plain links, so the page stays server-rendered. */
export function RangeTabs({ path, current }: { path: string; current: string }) {
  return (
    <nav aria-label="Date range" className="flex gap-1 rounded-lg bg-surface-container p-1">
      {(['7d', '30d', '90d'] as const).map((r) => (
        <Link
          key={r}
          href={`${path}?range=${r}`}
          aria-current={r === current ? 'page' : undefined}
          className={cn(
            'rounded-md px-3 py-1 text-label-md',
            r === current
              ? 'bg-surface-container-lowest text-primary shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface',
          )}
        >
          {r === '7d' ? '7 days' : r === '30d' ? '30 days' : '90 days'}
        </Link>
      ))}
    </nav>
  );
}

export function Pager({
  path,
  page,
  pageSize,
  total,
  params,
}: {
  path: string;
  page: number;
  pageSize: number;
  total: number;
  params: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const q = new URLSearchParams(
      Object.entries({ ...params, page: String(p) }).filter(([, v]) => v) as [string, string][],
    );
    return `${path}?${q}`;
  };
  return (
    <div className="mt-3 flex items-center justify-between text-label-md text-on-surface-variant">
      <span>
        {fmtNum(total)} result{total === 1 ? '' : 's'} · page {page} of {pages}
      </span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link
            href={href(page - 1)}
            className="rounded-md border border-hairline px-3 py-1 hover:bg-surface-container"
          >
            Previous
          </Link>
        )}
        {page < pages && (
          <Link
            href={href(page + 1)}
            className="rounded-md border border-hairline px-3 py-1 hover:bg-surface-container"
          >
            Next
          </Link>
        )}
      </span>
    </div>
  );
}

export const pageParam = (value: unknown) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 100_000 ? n : 1;
};

/** Support ticket statuses as the team sees them. */
export const TICKET_STATUS: Record<
  TicketStatus,
  { label: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' | 'brand' }
> = {
  open: { label: 'Open', tone: 'bad' },
  in_progress: { label: 'In progress', tone: 'brand' },
  waiting_customer: { label: 'Waiting for customer', tone: 'warn' },
  resolved: { label: 'Resolved', tone: 'ok' },
  closed: { label: 'Closed', tone: 'neutral' },
};
