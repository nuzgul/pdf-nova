import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import { Card, fmtNum, NoAccess, NotAvailable, PageHeader, Table, Td } from '@/features/admin/ui';
import { userMetrics } from '@/services/admin/metrics';

export default async function AdminSubscriptions() {
  const admin = await adminPage('billing.read');
  if (!admin) return <NoAccess />;
  const users = userMetrics(admin.db, 30);
  return (
    <>
      <PageHeader
        title="Subscriptions & billing"
        intro="Plan catalogue as configured in the code (src/lib/entitlements/plans.ts), and accounts per plan."
      />
      <div className="mb-4">
        <NotAvailable title="Payment provider: configuration required">
          <p>
            Stripe is not integrated yet: there is no checkout, no subscriptions, no invoices, no payments, no
            refunds and no webhook endpoint. STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are reserved names in
            the server .env but nothing uses them. Nobody can buy a plan today.
          </p>
          <p>
            When billing is built, this page will read subscriptions, invoices, failed payments, refunds and
            webhook deliveries from Stripe (provider-confirmed state) — a plan will never be activated by a
            local switch.
          </p>
        </NotAvailable>
      </div>
      <Card title="Plan catalogue">
        <Table head={['Plan', 'Price', 'AI / day', 'Server file', 'Storage', 'Sessions', 'Accounts']}>
          {PLAN_ORDER.map((p) => {
            const plan = PLANS[p];
            return (
              <tr key={p}>
                <Td>
                  {plan.name}
                  <span className="block text-label-sm text-on-surface-variant">{plan.tagline}</span>
                </Td>
                <Td className="whitespace-nowrap">
                  {plan.annualMonthlyPrice === 0
                    ? 'Free'
                    : plan.annualMonthlyPrice === null
                      ? 'Contact sales'
                      : `$${plan.annualMonthlyPrice}/mo billed yearly${plan.perSeat ? ` per seat (min ${plan.minimumSeats})` : ''}`}
                </Td>
                <Td>
                  {plan.limits.aiDailyRequests === null ? 'Fair use' : fmtNum(plan.limits.aiDailyRequests)}
                </Td>
                <Td>{fmtNum(plan.limits.cloudFileMb)} MB</Td>
                <Td>{plan.limits.storageGb ? `${fmtNum(plan.limits.storageGb)} GB` : '—'}</Td>
                <Td>{plan.limits.maxSessions ?? 'Unlimited'}</Td>
                <Td>{fmtNum(users.byPlan[p])}</Td>
              </tr>
            );
          })}
          <tr>
            <Td>Lifetime</Td>
            <Td colSpan={6} className="text-on-surface-variant">
              Not in the plan catalogue yet (planned launch price in docs; no entitlements defined).
            </Td>
          </tr>
        </Table>
        <p className="mt-3 text-label-sm text-on-surface-variant">
          Prices and entitlements are edited in code and shipped with a deploy, so a price never changes
          silently. Paid accounts listed above were granted manually (Users → Complimentary plan).
        </p>
      </Card>
    </>
  );
}
