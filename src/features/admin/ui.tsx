import Link from '@/i18n/Link';
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { localeDir } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { getLocale } from '@/i18n/server';
import { cn } from '@/lib/utils/cn';
import type { TicketStatus } from '@/services/support/tickets';
import { getAdminText } from './i18n';

/**
 * Small server-rendered building blocks of the admin dashboard, in the admin language (en/fr/ar): pages get
 * their text and formatters from `getAdminText()` (./i18n.ts); the components here read the shared strings.
 */

/** A link styled like the neutral action buttons, for the Actions column of the tables ("Open"). */
export const ROW_LINK =
  'inline-flex items-center justify-center rounded-full border border-outline-variant px-3.5 py-1.5 text-label-md text-on-surface transition-colors hover:border-transparent hover:bg-primary hover:text-on-primary';

/** Letters or bidi marks: in a right-to-left page the browser's own ordering of such a value must be kept. */
const NEEDS_BIDI = /[\p{L}؜‎‏‪-‮⁦-⁩]/u;

/**
 * A formatted number whose digits roll into place (admin.css `.adm-digit`): up from 0 on the first render, from
 * the old digit when the value changes. The text stays the real value; anything that is not 0-9 stays still.
 * Each digit is its own box, which the bidi algorithm would reorder in Arabic: there the value is isolated
 * left-to-right (digits and symbols only, which display the same either way), or left plain when it has letters.
 */
export async function RollingValue({ text }: { text: string }) {
  const rtl = localeDir(await getLocale()) === 'rtl';
  if (rtl && NEEDS_BIDI.test(text)) return <span className="tabular-nums">{text}</span>;
  const chars = [...text];
  const digits = chars.filter((c) => c >= '0' && c <= '9').length;
  let seen = 0;
  const boxes = chars.map((c, i) => {
    // Keyed from the right so the units digit stays the same element when the value gains a digit.
    const key = chars.length - i;
    if (c < '0' || c > '9') return <span key={`c${key}`}>{c}</span>;
    const k = digits - 1 - seen++;
    return (
      <span key={`d${key}`} className="adm-digit" style={{ '--d': c, '--k': k } as CSSProperties}>
        {c}
      </span>
    );
  });
  // Each digit is an inline-block, which a line could break between: keep every word whole, but let a long value
  // ("3 min 20 s") wrap at its spaces instead of pushing a phone-width card (and the page) sideways.
  const words: ReactNode[][] = [[]];
  chars.forEach((c, i) => (c === ' ' ? words.push([]) : words[words.length - 1]!.push(boxes[i])));
  return (
    <bdi dir="ltr" className="tabular-nums">
      {words.map((word, i) => (
        <Fragment key={`w${words.length - i}`}>
          {i > 0 && ' '}
          <span className="whitespace-nowrap">{word}</span>
        </Fragment>
      ))}
    </bdi>
  );
}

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
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-headline-lg tracking-[-0.03em] text-on-surface">{title}</h1>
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
        'surface-card min-w-0 p-5',
        className,
      )}
    >
      {(title || actions) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-title-md text-on-surface">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="surface-card min-w-0 p-4">
      <p className="text-label-md text-on-surface-variant">{label}</p>
      <p className="mt-2 font-display text-[1.375rem] leading-7 font-semibold tracking-[-0.02em] text-on-surface tabular-nums sm:text-[1.625rem] sm:leading-8">
        {typeof value === 'string' ? <RollingValue text={value} /> : value}
      </p>
      {hint && <p className="mt-1.5 text-label-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

/** Change against the previous period, or nothing when there is no previous value. */
export async function Trend({ now, before }: { now: number; before: number }) {
  if (!before && !now) return null;
  const { a, f } = await getAdminText('admin');
  const chip = 'inline-flex rounded-full px-2 py-0.5 font-semibold whitespace-nowrap';
  if (!before) return <span className={`${chip} bg-tertiary/12 text-tertiary`}>{a.ui.newThisPeriod}</span>;
  const pct = Math.round(((now - before) / before) * 100);
  return (
    <span className={cn(chip, pct >= 0 ? 'bg-tertiary/12 text-tertiary' : 'bg-error/12 text-error')}>
      {pct >= 0 ? '▲' : '▼'} {fmt(a.ui.vsPrevious, { pct: f.num(Math.abs(pct)) })}
    </span>
  );
}

/** Daily bars (inline SVG, no chart library). Values are real counts; an all-zero series says so. */
export async function BarChart({
  data,
  label,
  secondary,
}: {
  data: { day: string; value: number }[];
  label: string;
  /** Optional overlay (e.g. errors) drawn in the error colour. */
  secondary?: { day: string; value: number }[];
}) {
  const { a, f } = await getAdminText('admin');
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const w = 100 / data.length;
  return (
    // Time runs left to right in every language (the caption's first/last day must sit under the bars).
    <figure dir="ltr">
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="h-40 w-full"
        role="img"
        aria-label={fmt(a.ui.chartLabel, { label, total: f.num(total) })}
      >
        {[10, 20, 30].map((y) => (
          <line
            key={y}
            x1="0"
            x2="100"
            y1={y}
            y2={y}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="3 4"
            className="stroke-hairline"
          />
        ))}
        {data.map((d, i) => {
          const h = (d.value / max) * 38;
          // Bars rise once when the chart appears; the whole run takes at most 320 ms.
          const delay = { '--delay': `${Math.round((i / data.length) * 320)}ms` } as CSSProperties;
          const e = secondary ? ((secondary[i]?.value ?? 0) / max) * 38 : 0;
          return (
            <g key={d.day}>
              <title>
                {fmt(secondary ? a.ui.barTitleErrors : a.ui.barTitle, {
                  day: f.day(d.day),
                  value: f.num(d.value),
                  errors: f.num(secondary?.[i]?.value ?? 0),
                })}
              </title>
              <rect
                x={i * w + w * 0.18}
                y={40 - h}
                width={w * 0.64}
                height={h}
                style={delay}
                className="adm-bar fill-primary-container"
              />
              {e > 0 && (
                <rect
                  x={i * w + w * 0.18}
                  y={40 - e}
                  width={w * 0.64}
                  height={e}
                  style={delay}
                  className="adm-bar fill-error"
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex justify-between text-label-sm text-on-surface-variant">
        <span>{data[0] && f.day(data[0].day)}</span>
        <span>
          {total === 0 ? a.ui.chartEmpty : fmt(a.ui.chartTotal, { total: f.num(total), peak: f.num(max) })}
        </span>
        <span>{data.length > 0 && f.day(data.at(-1)!.day)}</span>
      </figcaption>
    </figure>
  );
}

export async function Table({
  head,
  children,
  empty,
}: {
  head: string[];
  children: ReactNode;
  empty?: string;
}) {
  const { a } = await getAdminText('admin');
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start text-body-sm">
        <thead>
          <tr className="border-b border-hairline text-label-sm text-on-surface-variant">
            {head.map((h) => (
              <th key={h} className="px-3 py-2.5 text-start font-semibold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline [&>tr]:transition-colors [&>tr:hover]:bg-surface-container-low">
          {hasRows ? (
            children
          ) : (
            <tr>
              <td colSpan={head.length} className="px-3 py-8 text-center text-on-surface-variant">
                {empty ?? a.ui.nothingYet}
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
  <td colSpan={colSpan} className={cn('px-3 py-2.5 align-top', className)}>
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
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-label-sm font-semibold whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Truthful placeholder for something not built or not configured yet. */
export function NotAvailable({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[22px] border border-dashed border-outline-variant bg-surface-container-low/80 p-5">
      <p className="text-title-sm text-on-surface">{title}</p>
      <div className="mt-2 max-w-3xl space-y-2 text-body-sm text-on-surface-variant">{children}</div>
    </div>
  );
}

export async function NoAccess() {
  const { a } = await getAdminText('admin');
  return (
    <NotAvailable title={a.ui.noAccessTitle}>
      <p>{a.ui.noAccessBody}</p>
    </NotAvailable>
  );
}

/** Range tabs (7/30/90 days) as plain links, so the page stays server-rendered. */
export async function RangeTabs({ path, current }: { path: string; current: string }) {
  const { a } = await getAdminText('admin');
  const labels = { '7d': a.ui.range7, '30d': a.ui.range30, '90d': a.ui.range90 };
  return (
    <nav
      aria-label={a.ui.dateRange}
      className="flex flex-wrap gap-1 rounded-full border border-[var(--card-border)] bg-surface-container-lowest p-1 shadow-card"
    >
      {(['7d', '30d', '90d'] as const).map((r) => (
        <Link
          key={r}
          href={`${path}?range=${r}`}
          aria-current={r === current ? 'page' : undefined}
          className={cn(
            'inline-flex min-h-9 items-center rounded-full px-4 text-label-md transition-colors',
            r === current
              ? 'bg-primary font-semibold text-on-primary'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
          )}
        >
          {labels[r]}
        </Link>
      ))}
    </nav>
  );
}

export async function Pager({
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
  const { a, f } = await getAdminText('admin');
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
        {f.plural(a.ui.results, total)} · {fmt(a.ui.pageOf, { page: f.num(page), pages: f.num(pages) })}
      </span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link
            href={href(page - 1)}
            className="inline-flex min-h-9 items-center rounded-full border border-outline-variant px-4 hover:bg-surface-container"
          >
            {a.ui.previous}
          </Link>
        )}
        {page < pages && (
          <Link
            href={href(page + 1)}
            className="inline-flex min-h-9 items-center rounded-full border border-outline-variant px-4 hover:bg-surface-container"
          >
            {a.ui.next}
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

/** Badge tone of each support ticket status (labels: `a.ticketStatus[status]`). */
export const TICKET_TONE: Record<TicketStatus, 'ok' | 'warn' | 'bad' | 'neutral' | 'brand'> = {
  open: 'bad',
  in_progress: 'brand',
  waiting_customer: 'warn',
  resolved: 'ok',
  closed: 'neutral',
};
