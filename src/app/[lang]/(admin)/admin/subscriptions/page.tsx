import { withBasePath } from '@/config/base-path';
import Link from '@/i18n/Link';
import { ActionButton } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  Card,
  fmtDate,
  fmtNum,
  NoAccess,
  NotAvailable,
  PageHeader,
  Pager,
  pageParam,
  Stat,
  Table,
  Td,
} from '@/features/admin/ui';
import {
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
import { formatAmount, PRODUCT_KEYS, PRODUCTS } from '@/services/billing/catalog';

const PAGE_SIZE = 25;
const money = (cents: number, currency = 'usd') => formatAmount(cents, currency);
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
      stripeError = error instanceof Error ? error.message.slice(0, 200) : 'Stripe did not answer.';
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
  const users = userMetrics(admin.db, 30);
  const refund = can(admin.role, 'billing.refund');
  const env = billingEnv();
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  const activeSubs = subscriptions.filter((s) => ['active', 'trialing', 'past_due'].includes(s.status));

  return (
    <>
      <PageHeader
        title="Subscriptions & billing"
        intro="Payments and subscriptions come from verified Stripe events. Merchant status, balance and payouts are read live from Stripe."
        actions={
          mode ? (
            <Badge tone={mode === 'live' ? 'bad' : 'warn'}>
              {mode === 'live' ? 'Stripe LIVE mode' : 'Stripe TEST mode'}
            </Badge>
          ) : undefined
        }
      />

      {!stripe && (
        <div className="mb-4">
          <NotAvailable title="Stripe: configuration required">
            <p>Add these to the server .env, then rebuild (docs/BILLING.md explains each step):</p>
            <ul className="list-inside list-disc font-mono text-label-sm">
              <li>STRIPE_SECRET_KEY (sk_test_… first, sk_live_… after verification)</li>
              <li>STRIPE_WEBHOOK_SECRET (endpoint https://pdf-nova.com/api/billing/webhook)</li>
              <li>STRIPE_PRICE_PRO_MONTHLY · STRIPE_PRICE_LIFETIME · STRIPE_PRICE_ENTERPRISE_MONTHLY</li>
            </ul>
          </NotAvailable>
        </div>
      )}
      {stripe && !configured && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-body-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          Stripe key found, but checkout stays off until STRIPE_WEBHOOK_SECRET and at least one Price id are
          set.
        </p>
      )}
      {mode === 'test' && configured && (
        <Card title="Sandbox checkout (test mode — admins only)" className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            Buys for your own account with Stripe test cards (4242 4242 4242 4242, any future date, any CVC;
            4000 0000 0000 0341 fails). Visitors cannot check out while the keys are test keys.
          </p>
          <TestCheckout
            products={availableProducts().map((k) => ({
              key: k,
              label: `${k} (${formatAmount(PRODUCTS[k].amount, 'usd')}${PRODUCTS[k].interval ? '/mo' : ''})`,
            }))}
          />
        </Card>
      )}
      {stripeError && (
        <p role="alert" className="mb-4 rounded-xl bg-error/10 p-3 text-body-sm text-error">
          Stripe API error: {stripeError}
        </p>
      )}

      {overview && (
        <div className="mb-4 grid gap-3 lg:grid-cols-3">
          <Card title="Merchant account (Stripe)">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">Account</dt>
              <dd>
                {overview.account.name ?? '—'}{' '}
                <span className="text-label-sm text-on-surface-variant">{overview.account.id}</span>
              </dd>
              <dt className="text-on-surface-variant">Country / currency</dt>
              <dd>
                {overview.account.country ?? '—'} / {overview.account.currency?.toUpperCase() ?? '—'}
              </dd>
              <dt className="text-on-surface-variant">Details submitted</dt>
              <dd>
                {overview.account.detailsSubmitted ? (
                  <Badge tone="ok">Yes</Badge>
                ) : (
                  <Badge tone="bad">No</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">Can accept payments</dt>
              <dd>
                {overview.account.chargesEnabled ? (
                  <Badge tone="ok">Yes</Badge>
                ) : (
                  <Badge tone="bad">No</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">Payouts enabled</dt>
              <dd>
                {overview.account.payoutsEnabled ? (
                  <Badge tone="ok">Yes</Badge>
                ) : (
                  <Badge tone="bad">No</Badge>
                )}
              </dd>
              <dt className="text-on-surface-variant">Payout schedule</dt>
              <dd>{overview.account.payoutSchedule ?? '—'}</dd>
            </dl>
            {overview.account.currentlyDue.length > 0 && (
              <p className="mt-2 text-label-sm text-error">
                Stripe still needs: {overview.account.currentlyDue.join(', ')}
                {overview.account.disabledReason ? ` (${overview.account.disabledReason})` : ''}. Complete
                them in the Stripe dashboard.
              </p>
            )}
          </Card>
          <Card title="Stripe balance (not yet in your bank)">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">Pending</dt>
              <dd>{overview.balance.pending.map((b) => money(b.amount, b.currency)).join(' · ') || '—'}</dd>
              <dt className="text-on-surface-variant">Available</dt>
              <dd>{overview.balance.available.map((b) => money(b.amount, b.currency)).join(' · ') || '—'}</dd>
            </dl>
            <p className="mt-2 text-label-sm text-on-surface-variant">
              Payment received → pending → available → payout initiated → paid to your bank.
            </p>
          </Card>
          <Card title="Recent payouts">
            <Table head={['Created', 'Amount', 'Status', 'Arrives']} empty="No payouts yet.">
              {overview.payouts.map((p) => (
                <tr key={p.id}>
                  <Td className="whitespace-nowrap">{fmtDate(p.created).slice(0, 10)}</Td>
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
                      {p.status}
                    </Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{fmtDate(p.arrivalDate).slice(0, 10)}</Td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
      )}

      <h2 className="mb-2 text-title-sm text-on-surface-variant">Revenue (USD, from verified payments)</h2>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        {periods.map((p) => (
          <Stat
            key={p.label}
            label={p.label}
            value={money(p.gross)}
            hint={`${fmtNum(p.payments)} paid · refunds ${money(p.refunded)} · fees ${money(p.fees)} · net ${money(p.net)} · ${fmtNum(p.failed)} failed`}
          />
        ))}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat
          label="Active Pro subscriptions"
          value={fmtNum(activeSubs.filter((s) => s.product === 'pro-monthly').length)}
        />
        <Stat
          label="Active Enterprise"
          value={fmtNum(activeSubs.filter((s) => s.product === 'enterprise-monthly').length)}
        />
        <Stat label="Lifetime customers" value={fmtNum(lifetimeCount(admin.db))} />
        <Stat
          label="Cancelling / past due"
          value={`${fmtNum(activeSubs.filter((s) => s.canceling).length)} / ${fmtNum(activeSubs.filter((s) => s.status === 'past_due').length)}`}
        />
        <Stat label="Free accounts" value={fmtNum(users.byPlan.free)} />
      </div>

      <Card title="Payments" className="mb-4">
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath('/admin/subscriptions')}>
          <label className="text-label-md">
            From
            <input type="date" name="from" defaultValue={sp.from} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            To
            <input type="date" name="to" defaultValue={sp.to} className={`${input} mt-1 block`} />
          </label>
          <label className="text-label-md">
            Product
            <select name="product" defaultValue={sp.product ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              {PRODUCT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            Status
            <select name="status" defaultValue={sp.status ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="succeeded">Paid</option>
              <option value="refunded">Refunded</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
              <option value="disputed">Disputed</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
        </form>
        <Table
          head={['Date', 'Customer', 'Product', 'Amount', 'Status', 'Fee', 'Subscription', 'Stripe', '']}
          empty="No payments recorded yet."
        >
          {rows.map((p) => {
            const paid = p.status === 'succeeded';
            return (
              <tr key={p.id}>
                <Td className="whitespace-nowrap">{fmtDate(p.createdAt)}</Td>
                <Td>
                  {p.userId ? (
                    <Link href={`/admin/users/${p.userId}`} className="text-primary hover:underline">
                      {p.email ?? p.userId}
                    </Link>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{p.product}</Td>
                <Td className="whitespace-nowrap">{money(p.amount, p.currency)}</Td>
                <Td>
                  {p.disputed ? (
                    <Badge tone="bad">disputed</Badge>
                  ) : p.amountRefunded >= p.amount && paid ? (
                    <Badge tone="warn">refunded</Badge>
                  ) : p.amountRefunded > 0 ? (
                    <Badge tone="warn">partly refunded {money(p.amountRefunded, p.currency)}</Badge>
                  ) : (
                    <Badge tone={paid ? 'ok' : p.status === 'processing' ? 'neutral' : 'bad'}>
                      {paid ? 'paid' : p.status.replaceAll('_', ' ')}
                    </Badge>
                  )}
                </Td>
                <Td>{p.fee === null ? '—' : money(p.fee, p.currency)}</Td>
                <Td>{p.subscriptionStatus ?? (p.kind === 'one_time' ? 'one-time' : '—')}</Td>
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
                      {p.invoiceUrl ? 'invoice' : 'receipt'}
                    </a>
                  )}
                </Td>
                <Td>
                  {refund && paid && p.amountRefunded < p.amount && (
                    <ActionButton
                      endpoint="/api/admin/billing/refund"
                      body={{ paymentId: p.id }}
                      label="Refund"
                      confirm={`Refund ${money(p.amount - p.amountRefunded, p.currency)} to ${p.email ?? 'this customer'} through Stripe? This cannot be undone.`}
                      reason="Reason (kept in the audit log)"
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
        <Card title="Subscriptions">
          <Table
            head={['Customer', 'Product', 'Status', 'Renews / ends', 'Amount']}
            empty="No subscriptions yet."
          >
            {subscriptions.map((s) => (
              <tr key={s.id}>
                <Td>
                  {s.userId ? (
                    <Link href={`/admin/users/${s.userId}`} className="text-primary hover:underline">
                      {s.email ?? s.userId}
                    </Link>
                  ) : (
                    '—'
                  )}
                </Td>
                <Td>{s.product}</Td>
                <Td>
                  <Badge tone={s.status === 'active' ? 'ok' : s.status === 'past_due' ? 'warn' : 'neutral'}>
                    {s.status}
                  </Badge>
                  {s.canceling ? (
                    <span className="ms-1 text-label-sm text-on-surface-variant">cancels at period end</span>
                  ) : null}
                </Td>
                <Td className="whitespace-nowrap">{s.periodEnd ? fmtDate(s.periodEnd).slice(0, 10) : '—'}</Td>
                <Td>{money(s.amount, s.currency)}/mo</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Webhook deliveries (latest)">
          <Table head={['Received', 'Event', 'Result']} empty="No Stripe events received yet.">
            {events.map((e) => (
              <tr key={e.id}>
                <Td className="whitespace-nowrap">{fmtDate(e.processedAt)}</Td>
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

      <Card title="Plan catalogue (code + Stripe Price ids)">
        <Table head={['Product', 'Grants', 'Price', 'Stripe Price id', 'Check']}>
          {PRODUCT_KEYS.map((k) => {
            const product = PRODUCTS[k];
            const check = overview?.catalog.find((c) => c.key === k);
            return (
              <tr key={k}>
                <Td>{k}</Td>
                <Td>{product.plan}</Td>
                <Td>
                  {money(product.amount)}
                  {product.interval ? ' / month' : ' once'}
                </Td>
                <Td className="font-mono text-label-sm break-all">
                  {env.prices[product.priceEnv] ?? `${product.priceEnv} not set`}
                </Td>
                <Td>
                  {check ? (
                    <Badge tone={check.state === 'ok' ? 'ok' : check.state === 'not set' ? 'neutral' : 'bad'}>
                      {check.state}
                    </Badge>
                  ) : (
                    '—'
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          Prices are versioned in Stripe: to change a price, create a new Price in Stripe, update the Price id
          in the server .env and the amount in src/services/billing/catalog.ts, then deploy. Existing
          subscribers keep their price until moved in Stripe. Checkout refuses a Price whose amount does not
          match the catalogue.
        </p>
      </Card>
    </>
  );
}
