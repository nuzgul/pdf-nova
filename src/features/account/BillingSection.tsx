import Link from '@/i18n/Link';
import { ic_receipt_long } from '@/components/icons/paths';
import { Badge } from '@/components/ui/Badge';
import type { Locale } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { formatNumber, intlLocale } from '@/i18n/intl';
import type { Messages } from '@/i18n/messages/en';
import type { PlanId } from '@/lib/entitlements/plans';
import type { BillingErrorTexts } from '@/features/pricing/billing-client';
import type { BillingSummary } from '@/services/billing/summary';
import { CheckoutReturn, ManageBillingButton } from './BillingActions';
import { Card } from './Card';

type Text = Messages['account']['page'];
type Payment = BillingSummary['payments'][number];

const money = (locale: Locale, cents: number, currency: string) =>
  formatNumber(locale, cents / 100, { style: 'currency', currency: currency.toUpperCase() });

function paymentStatus(p: Payment, t: Text['billing']['paymentStatuses']) {
  if (p.status === 'processing') return t.processing;
  if (p.status !== 'succeeded') return t.notCompleted;
  if (p.amountRefunded >= p.amount) return t.refunded;
  return p.amountRefunded > 0 ? t.partlyRefunded : t.paid;
}

/** One line for where the plan comes from (also shown on the Plan card). */
export function planSourceText(
  summary: BillingSummary | null,
  billingOn: boolean,
  t: Text,
  locale?: string,
): string {
  const b = t.billing;
  if (summary?.source === 'lifetime') return b.lifetime;
  if (summary?.source === 'pass' && summary.passUntil)
    return fmt(b.pass, {
      date: new Date(summary.passUntil).toLocaleDateString(
        locale ? intlLocale(locale as Locale) : undefined,
        { day: 'numeric', month: 'long' },
      ),
    });
  if (summary?.source === 'grant') return b.grant;
  if (summary?.source === 'subscription' && summary.subscription)
    return b.products[summary.subscription.product];
  return billingOn ? b.none : t.plan.noSubscription;
}

/**
 * Billing & subscription on the account page: only what Stripe confirmed (rows written by the webhook or the
 * server-side checkout check). No card data exists on our side.
 */
export function BillingSection({
  summary,
  planId,
  billingOn,
  checkoutOpen,
  locale,
  t,
  planNames,
  planBadges,
  errors,
}: {
  /** null when there is no billing database. */
  summary: BillingSummary | null;
  planId: PlanId;
  /** Stripe configured on the server (portal and checkout check work). */
  billingOn: boolean;
  /** Visitors can buy (live keys): the "Upgrade to Pro" wording. */
  checkoutOpen: boolean;
  locale: Locale;
  t: Text;
  planNames: Record<PlanId, string>;
  planBadges: Record<PlanId, string>;
  errors: BillingErrorTexts;
}) {
  const b = t.billing;
  const sub = summary?.subscription ?? null;
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'medium' });
  const payments = summary?.payments ?? [];

  return (
    <Card
      id="billing"
      title={b.title}
      description={b.description}
      icon={ic_receipt_long}
      badge={billingOn ? undefined : t.notAvailable}
    >
      {/* Also without Stripe: a forged return URL then gets an honest error. */}
      <CheckoutReturn text={b.checkout} planNames={planNames} errors={errors} />
      {(sub?.status === 'past_due' || sub?.status === 'unpaid') && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
        >
          {sub.status === 'past_due' ? b.paymentProblem.pastDue : b.paymentProblem.unpaid}
        </p>
      )}
      <dl className="grid grid-cols-1 gap-3 text-body-md sm:grid-cols-2">
        <div className="flex flex-col gap-0.5">
          <dt className="text-label-md text-on-surface-variant">{t.plan.current}</dt>
          <dd className="flex flex-wrap items-center gap-2 text-title-md text-on-surface">
            {planNames[planId]}
            <Badge tone={planId === 'free' ? 'neutral' : 'pro'}>{planBadges[planId]}</Badge>
          </dd>
          <dd className="text-body-sm text-on-surface-variant">
            {planSourceText(summary, billingOn, t, locale)}
          </dd>
        </div>
        {sub && (
          <>
            <div className="flex flex-col gap-0.5">
              <dt className="text-label-md text-on-surface-variant">{b.status}</dt>
              <dd className={sub.status === 'past_due' ? 'text-error' : 'text-on-surface'}>
                {b.statuses[sub.status as keyof typeof b.statuses] ?? sub.status}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-label-md text-on-surface-variant">{b.price}</dt>
              <dd className="text-on-surface">
                {fmt(sub.product === 'pro-annual' ? b.perYear : b.perMonth, {
                  amount: money(locale, sub.amount, sub.currency),
                })}
              </dd>
            </div>
            {sub.currentPeriodEnd && sub.status !== 'canceled' && (
              <div className="flex flex-col gap-0.5">
                <dt className="text-label-md text-on-surface-variant">{b.renewal}</dt>
                <dd className="text-on-surface">
                  {sub.cancelAtPeriodEnd
                    ? fmt(b.ends, { date: date.format(sub.currentPeriodEnd) })
                    : date.format(sub.currentPeriodEnd)}
                </dd>
              </div>
            )}
          </>
        )}
      </dl>

      {!billingOn && !payments.length && (
        <p className="mt-3 text-body-md text-on-surface-variant">{b.body}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {billingOn && summary?.hasBillingAccount && (
          <div className="flex flex-col gap-1">
            <ManageBillingButton label={b.manage} busyLabel={b.opening} errors={errors} />
            <p className="text-body-sm text-on-surface-variant">{b.manageHint}</p>
          </div>
        )}
        {planId === 'free' && (
          <Link href="/pricing" className="text-label-md text-primary underline underline-offset-2">
            {checkoutOpen ? b.upgrade : t.plan.compare}
          </Link>
        )}
      </div>

      {(billingOn || payments.length > 0) && (
        <section aria-labelledby="billing-history-heading" className="mt-5">
          <h3 id="billing-history-heading" className="mb-2 text-title-sm text-on-surface">
            {b.history}
          </h3>
          {payments.length === 0 ? (
            <p className="text-body-sm text-on-surface-variant">{b.noPayments}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-start text-body-sm">
                <thead>
                  <tr className="border-b border-surface-container text-label-md text-on-surface-variant">
                    <th scope="col" className="py-2 pe-3 text-start font-medium">
                      {b.columns.date}
                    </th>
                    <th scope="col" className="py-2 pe-3 text-start font-medium">
                      {b.columns.product}
                    </th>
                    <th scope="col" className="py-2 pe-3 text-end font-medium">
                      {b.columns.amount}
                    </th>
                    <th scope="col" className="py-2 pe-3 text-start font-medium">
                      {b.columns.status}
                    </th>
                    <th scope="col" className="py-2 text-start font-medium">
                      {b.columns.documents}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-surface-container-low last:border-0">
                      <td className="py-2 pe-3 whitespace-nowrap text-on-surface">
                        {date.format(p.createdAt)}
                      </td>
                      <td className="py-2 pe-3 text-on-surface">{b.products[p.product]}</td>
                      <td className="py-2 pe-3 text-end whitespace-nowrap text-on-surface">
                        {money(locale, p.amount, p.currency)}
                      </td>
                      <td className="py-2 pe-3 text-on-surface">{paymentStatus(p, b.paymentStatuses)}</td>
                      <td className="flex gap-3 py-2">
                        {p.receiptUrl && (
                          <a
                            href={p.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-2"
                          >
                            {b.receipt}
                          </a>
                        )}
                        {p.invoiceUrl && (
                          <a
                            href={p.invoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary underline underline-offset-2"
                          >
                            {b.invoice}
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </Card>
  );
}
