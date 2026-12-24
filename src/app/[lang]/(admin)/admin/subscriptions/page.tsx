import { withBasePath } from '@/config/base-path';
import { localizePath } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { getAdminText } from '@/features/admin/i18n';
import Link from '@/i18n/Link';
import { ActionButton } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  Card,
  NoAccess,
  NotAvailable,
  PageHeader,
  Pager,
  pageParam,
  ROW_LINK,
  Stat,
  Table,
  Td,
} from '@/features/admin/ui';
import {
  billingHealth,
  lifetimeCount,
  listPayments,
  listSubscriptions,
  recentEvents,
  revenuePeriods,
  stripeOverview,
} from '@/services/admin/billing';
import { userMetrics } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import {
  availableProducts,
  billingEnv,
  billingMode,
  getStripe,
  isBillingConfigured,
} from '@/services/billing';
import { TestCheckout } from '@/features/admin/TestCheckout';
import { PRODUCT_KEYS, PRODUCTS } from '@/services/billing/catalog';

const PAGE_SIZE = 25;
const dayStart = (value?: string) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : undefined;
const stripeLink = (id: string, live: boolean) =>
  `https://dashboard.stripe.com/${live ? '' : 'test/'}payments/${id}`;

export default async function AdminPayments({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string; product?: string; status?: string; page?: string }>;
}) {
  const admin = await adminPage('billing.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-billing');
  const money = (cents: number, currency = 'usd') =>
    f.num(cents / 100, { style: 'currency', currency: currency.toUpperCase() });
  const st = (status: string) => t.state[status] ?? status.replaceAll('_', ' ');
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const from = dayStart(sp.from);
  const toStart = dayStart(sp.to);
  const to = toStart ? toStart + 86_400_000 : undefined;
  const stripe = getStripe();
  const mode = billingMode();
  const configured = isBillingConfigured();
  let overview: Awaited<ReturnType<typeof stripeOverview>> | null = null;
  let stripeError: string | null = null;
  if (stripe) {
    try {
      overview = await stripeOverview(stripe);
    } catch (error) {
      stripeError = error instanceof Error ? error.message.slice(0, 200) : t.stripeNoAnswer;
    }
  }
  const periods = revenuePeriods(admin.db, from && to ? { from, to } : undefined);
  const { rows, total } = listPayments(admin.db, {
    page,
    pageSize: PAGE_SIZE,
    from,
    to,
    product: sp.product,
    status: sp.status,
  });
  const subscriptions = listSubscriptions(admin.db);
  const events = recentEvents(admin.db);
  const health = billingHealth(admin.db);
  const users = userMetrics(admin.db, 30);
  const refund = can(admin.role, 'billing.refund');
  const env = billingEnv();
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  const activeSubs = subscriptions.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status));

  return (
    <>
      <PageHeader
        title={t.title}
        intro={t.intro}
        actions={
          mode ? (
            <Badge tone={mode === 'live' ? 'bad' : 'warn'}>{mode === 'live' ? t.modeLive : t.modeTest}</Badge>
          ) : undefined
        }
      />

      {!stripe && (
        <div className="mb-4">
          <NotAvailable title={t.setup.title}>
            <p>{t.setup.intro}</p>
            <ul className="list-inside list-disc font-mono text-label-sm">
              <li>{t.setup.secretKey}</li>
              <li>{t.setup.webhook}</li>
              <li>{t.setup.prices}</li>
            </ul>
          </NotAvailable>
        </div>
      )}
      {stripe && !configured && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-body-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          {t.setup.partial}
        </p>
      )}
      {mode === 'test' && configured && (
        <Card title={t.sandbox.title} className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">{t.sandbox.intro}</p>
          <TestCheckout
            products={availableProducts().map((k) => ({
              key: k,
              label: fmt(t.sandbox.option, {
                product: k,
                price: `${money(PRODUCTS[k].amount)}${PRODUCTS[k].interval === 'year' ? t.sandbox.perYearShort : PRODUCTS[k].interval ? t.sandbox.perMonthShort : ''}`,
              }),
            }))}
          />
        </Card>
      )}
      {stripeError && (
        <p role="alert" className="mb-4 rounded-xl bg-error/10 p-3 text-body-sm text-error">
          {fmt(t.stripeError, { message: stripeError })}
        </p>
      )}

      {overview && (
        <div className="mb-4 grid gap-3 lg:grid-cols-3">
          <Card title={t.account.title}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">{t.account.account}</dt>
              <dd>
                {overview.account.name ?? '—'}{' '}
                <span className="text-label-sm text-on-surface-variant">{overview.account.id}</span>
              </dd>
              <dt className="text-on-surface-variant">{t.account.countryCurrency}</dt>
              <dd>
                {overview.account.country ?? '—'} / {overview.account.currency?.toUpperCase() ?? '—'}
              </dd>
              <dt className="text-on-surface-variant">{t.account.detailsSubmitted}</dt>
              <dd>
                {overview.account.detailsSubmitted ? (
                  <Badge tone="ok">{t.account.yes}</Badge>
                ) : (
                  <Badge tone="bad">{t.account.no}</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">{t.account.chargesEnabled}</dt>
              <dd>
                {overview.account.chargesEnabled ? (
                  <Badge tone="ok">{t.account.yes}</Badge>
                ) : (
                  <Badge tone="bad">{t.account.no}</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">{t.account.payoutsEnabled}</dt>
              <dd>
                {overview.account.payoutsEnabled ? (
                  <Badge tone="ok">{t.account.yes}</Badge>
                ) : (
                  <Badge tone="bad">{t.account.no}</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">{t.account.payoutSchedule}</dt>
              <dd>{overview.account.payoutSchedule ?? '—'}</dd>
            </dl>
            {overview.account.currentlyDue.length > 0 && (
              <p className="mt-2 text-label-sm text-error">
                {fmt(t.account.stillNeeds, {
                  due: overview.account.currentlyDue.join(', '),
                  reason: overview.account.disabledReason ? ` (${overview.account.disabledReason})` : '',
                })}
              </p>
            )}
          </Card>
          <Card title={t.balance.title}>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">{t.balance.pending}</dt>
              <dd>{overview.balance.pending.map((b) => money(b.amount, b.currency)).join(' · ') || '—'}</dd>
              <dt className="text-on-surface-variant">{t.balance.available}</dt>
              <dd>{overview.balance.available.map((b) => money(b.amount, b.currency)).join(' · ') || '—'}</dd>
            </dl>
            <p className="mt-2 text-label-sm text-on-surface-variant">{t.balance.flow}</p>
          </Card>
          <Card title={t.payouts.title}>
            <Table head={t.payouts.head} empty={t.payouts.empty}>
              {overview.payouts.map((p) => (
                <tr key={p.id}>
                  <Td className="whitespace-nowrap">{f.day(p.created)}</Td>
                  <Td>{money(p.amount, p.currency)}</Td>
                  <Td>
                    <Badge
                      tone={
                        p.status === 'paid'
                          ? 'ok'
                          : p.status === 'failed' || p.status === 'canceled'
                            ? 'bad'
                            : 'neutral'
                      }
                    >
                      {st(p.status)}
                    </Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{f.day(p.arrivalDate)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">{t.revenue.title}</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        {periods.map((p) => (
          <Stat
            key={p.label}
            label={t.revenue.periods[p.label as keyof typeof t.revenue.periods]}
            value={money(p.gross)}
            hint={fmt(t.revenue.hint, {
              paid: f.num(p.payments),
              refunds: money(p.refunded),
              fees: money(p.fees),
              net: money(p.net),
              failed: f.num(p.failed),
            })}
          />
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat
          label={t.stats.activePro}
          value={f.num(
            activeSubs.filter((s) => s.product === 'pro-monthly' || s.product === 'pro-annual').length,
          )}
        />
        <Stat
          label={t.stats.activeEnterprise}
          value={f.num(activeSubs.filter((s) => s.product === 'enterprise-monthly').length)}
        />
        <Stat label={t.stats.lifetime} value={f.num(lifetimeCount(admin.db))} />
        <Stat
          label={t.stats.cancelingPastDue}
          value={`${f.num(activeSubs.filter((s) => s.canceling).length)} / ${f.num(activeSubs.filter((s) => s.status === 'past_due').length)}`}
        />
        <Stat label={t.stats.free} value={f.num(users.byPlan.free)} />
      </div>

      <Card title={t.health.title} className="mb-4">
        <p className="mb-3 text-body-sm text-on-surface-variant">{t.health.intro}</p>
        <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label={t.health.webhookErrors} value={f.num(health.webhookErrors)} />
          <Stat label={t.health.stuck} value={f.num(health.stuck)} />
          <Stat label={t.health.mismatches} value={f.num(health.mismatches.length)} />
          <Stat label={t.health.pastDue} value={f.num(health.pastDue.length)} />
        </div>
        <p className="text-body-sm">
          <span className="text-on-surface-variant">{t.health.lastRun}: </span>
          {health.last
            ? fmt(t.health.lastRunValue, {
                date: f.date(health.last.at),
                checked: f.num(health.last.checked),
                changed: f.num(health.last.changed),
                errors: f.num(health.last.errors),
              })
            : t.health.never}
        </p>
        {[
          ...health.mismatches.map((m) =>
            fmt(t.health.mismatch, { email: m.email, plan: m.plan, expected: m.expected }),
          ),
          ...health.pastDue.map((p) =>
            fmt(t.health.pastDueRow, {
              email: p.email ?? p.userId ?? '—',
              product: p.product,
              date: f.day(p.since),
            }),
          ),
        ].map((line) => (
          <p key={line} className="mt-1 text-label-sm text-error">
            <bdi>{line}</bdi>
          </p>
        ))}
        {health.last && health.last.detail.length > 0 && (
          <details className="mt-2 text-label-sm">
            <summary className="cursor-pointer text-on-surface-variant">{t.health.details}</summary>
            <ul className="mt-1 list-inside list-disc font-mono break-all">
              {health.last.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </details>
        )}
        {stripe && (
          <div className="mt-3">
            <ActionButton
              endpoint="/api/admin/billing/reconcile"
              body={{}}
              label={t.health.runNow}
              confirm={t.health.runConfirm}
            />
          </div>
        )}
      </Card>

      <Card title={t.payments.title} className="mb-4">
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, '/admin/subscriptions'))}
        >
          <label className="text-label-md">
            {t.payments.from}
            <input type="date" name="from" defaultValue={sp.from} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            {t.payments.to}
            <input type="date" name="to" defaultValue={sp.to} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            {t.payments.product}
            <select name="product" defaultValue={sp.product ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.payments.all}</option>
              {PRODUCT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            {t.payments.status}
            <select name="status" defaultValue={sp.status ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.payments.all}</option>
              <option value="succeeded">{t.payments.filter.succeeded}</option>
              <option value="refunded">{t.payments.filter.refunded}</option>
              <option value="failed">{t.payments.filter.failed}</option>
              <option value="pending">{t.payments.filter.pending}</option>
              <option value="disputed">{t.payments.filter.disputed}</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {t.payments.apply}
          </button>
        </form>
        <Table head={t.payments.head} empty={t.payments.empty}>
          {rows.map((p) => {
            const paid = p.status === 'succeeded';
            return (
              <tr key={p.id}>
                <Td className="whitespace-nowrap">{f.date(p.createdAt)}</Td>
                <Td>
                  {p.userId ? (
                    <Link href={`/admin/users/${p.userId}`} className="text-primary hover:underline">
                      <bdi>{p.email ?? p.userId}</bdi>
                    </Link>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{p.product}</Td>
                <Td className="whitespace-nowrap">{money(p.amount, p.currency)}</Td>
                <Td>
                  {p.disputed ? (
                    <Badge tone="bad">{t.payments.disputed}</Badge>
                  ) : p.amountRefunded >= p.amount && paid ? (
                    <Badge tone="warn">{t.payments.refunded}</Badge>
                  ) : p.amountRefunded > 0 ? (
                    <Badge tone="warn">
                      {fmt(t.payments.partlyRefunded, { amount: money(p.amountRefunded, p.currency) })}
                    </Badge>
                  ) : (
                    <Badge tone={paid ? 'ok' : p.status === 'processing' ? 'neutral' : 'bad'}>
                      {paid ? t.payments.paid : st(p.status)}
                    </Badge>
                  )}
                </Td>
                <Td>{p.fee === null ? '—' : money(p.fee, p.currency)}</Td>
                <Td>
                  {p.subscriptionStatus
                    ? st(p.subscriptionStatus)
                    : p.kind === 'one_time'
                      ? t.payments.oneTime
                      : '—'}
                </Td>
                <Td className="text-label-sm">
                  <a
                    href={stripeLink(p.id, p.livemode)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline"
                  >
                    {p.id.slice(0, 14)}…
                  </a>
                  {(p.invoiceUrl ?? p.receiptUrl) && (
                    <a
                      href={p.invoiceUrl ?? p.receiptUrl ?? undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="ms-2 underline"
                    >
                      {p.invoiceUrl ? t.payments.invoice : t.payments.receipt}
                    </a>
                  )}
                </Td>
                <Td>
                  {refund && paid && p.amountRefunded < p.amount && (
                    <ActionButton
                      endpoint="/api/admin/billing/refund"
                      body={{ paymentId: p.id }}
                      label={t.payments.refund}
                      confirm={fmt(t.payments.refundConfirm, {
                        amount: money(p.amount - p.amountRefunded, p.currency),
                        customer: p.email ?? t.payments.thisCustomer,
                      })}
                      reason={t.payments.refundReason}
                      tone="danger"
                    />
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
        <Pager
          path="/admin/subscriptions"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          params={{ from: sp.from, to: sp.to, product: sp.product, status: sp.status }}
        />
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.subscriptions.title}>
          <Table head={[...t.subscriptions.head, a.ui.actions]} empty={t.subscriptions.empty}>
            {subscriptions.map((s) => (
              <tr key={s.id}>
                <Td>
                  {s.userId ? (
                    <Link href={`/admin/users/${s.userId}`} className="text-primary hover:underline">
                      <bdi>{s.email ?? s.userId}</bdi>
                    </Link>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{s.product}</Td>
                <Td>
                  <Badge tone={s.status === 'active' ? 'ok' : s.status === 'past_due' ? 'warn' : 'neutral'}>
                    {st(s.status)}
                  </Badge>
                  {s.canceling ? (
                    <span className="ms-1 text-label-sm text-on-surface-variant">
                      {t.subscriptions.cancelsAtEnd}
                    </span>
                  ) : null}
                </Td>
                <Td className="whitespace-nowrap">{s.periodEnd ? f.day(s.periodEnd) : '—'}</Td>
                <Td>{fmt(t.subscriptions.perMonth, { amount: money(s.amount, s.currency) })}</Td>
                <Td>
                  {s.userId ? (
                    <Link href={`/admin/users/${s.userId}`} className={ROW_LINK}>
                      {a.ui.open}
                    </Link>
                  ) : (
                    a.ui.none
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={t.events.title}>
          <Table head={t.events.head} empty={t.events.empty}>
            {events.map((e) => (
              <tr key={e.id}>
                <Td className="whitespace-nowrap">{f.date(e.processedAt)}</Td>
                <Td className="font-mono text-label-sm">{e.type}</Td>
                <Td
                  className={
                    e.result.startsWith('error') ? 'text-error' : 'text-label-sm text-on-surface-variant'
                  }
                >
                  {e.result}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      <Card title={t.catalog.title}>
        <Table head={t.catalog.head}>
          {PRODUCT_KEYS.map((k) => {
            const product = PRODUCTS[k];
            const check = overview?.catalog.find((c) => c.key === k);
            return (
              <tr key={k}>
                <Td>{k}</Td>
                <Td>{product.plan}</Td>
                <Td>
                  {fmt(
                    product.interval === 'year'
                      ? t.catalog.perYear
                      : product.interval
                        ? t.catalog.perMonth
                        : t.catalog.once,
                    {
                      amount: money(product.amount),
                    },
                  )}
                </Td>
                <Td className="font-mono text-label-sm break-all">
                  {env.prices[product.priceEnv] ?? fmt(t.catalog.notSet, { env: product.priceEnv })}
                </Td>
                <Td>
                  {check ? (
                    <Badge tone={check.state === 'ok' ? 'ok' : check.state === 'not set' ? 'neutral' : 'bad'}>
                      {t.catalog.check[check.state]}
                    </Badge>
                  ) : (
                    '—'
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">{t.catalog.note}</p>
      </Card>
    </>
  );
}
