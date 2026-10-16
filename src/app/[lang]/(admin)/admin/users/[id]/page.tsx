import { notFound } from 'next/navigation';
import Link from '@/i18n/Link';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, fmtNum, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { can, ROLE_LABELS } from '@/services/admin/rbac';
import { getUser } from '@/services/admin/users';
import { formatAmount } from '@/services/billing/catalog';
import { billingSummary } from '@/services/billing/summary';

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const admin = await adminPage('users.read');
  if (!admin) return <NoAccess />;
  const { id } = await params;
  const user = getUser(admin.db, decodeURIComponent(id));
  if (!user) notFound();
  const endpoint = `/api/admin/users/${encodeURIComponent(user.id)}`;
  const self = user.id === admin.userId;
  const limits = user.limits;
  const billing = billingSummary(admin.db, user.id);
  return (
    <>
      <p className="mb-2 text-label-md">
        <Link href="/admin/users" className="text-primary hover:underline">
          ← Users
        </Link>
      </p>
      <PageHeader
        title={user.email}
        intro={`${user.name || 'No name'} · user id ${user.id}`}
        actions={
          <div className="flex flex-wrap gap-2">
            {can(admin.role, 'users.sessions.revoke') && user.sessions.length > 0 && (
              <ActionButton
                endpoint={endpoint}
                body={{ action: 'revoke-sessions' }}
                label="Sign out everywhere"
                confirm={`End all ${user.sessions.length} active session(s) of ${user.email}?`}
              />
            )}
            {can(admin.role, 'users.suspend') &&
              !self &&
              (user.suspended ? (
                <ActionButton
                  endpoint={endpoint}
                  body={{ action: 'reactivate' }}
                  label="Reactivate"
                  confirm={`Allow ${user.email} to sign in again?`}
                  tone="primary"
                />
              ) : (
                <ActionButton
                  endpoint={endpoint}
                  body={{ action: 'suspend' }}
                  label="Suspend"
                  confirm={`Suspend ${user.email}? They are signed out everywhere and cannot sign in until reactivated.`}
                  reason="Reason (kept in the audit log)"
                  tone="danger"
                />
              ))}
          </div>
        }
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <Card title="Account">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-on-surface-variant">Status</dt>
            <dd>{user.suspended ? <Badge tone="bad">Suspended</Badge> : <Badge tone="ok">Active</Badge>}</dd>
            <dt className="text-on-surface-variant">Email</dt>
            <dd>{user.emailVerified ? 'Verified' : <Badge tone="warn">Not verified</Badge>}</dd>
            <dt className="text-on-surface-variant">Sign-in methods</dt>
            <dd>{user.providers.join(', ') || '—'}</dd>
            <dt className="text-on-surface-variant">Two-factor</dt>
            <dd>{user.twoFactorEnabled ? 'On' : 'Off'}</dd>
            <dt className="text-on-surface-variant">Registered</dt>
            <dd>{fmtDate(user.createdAt)}</dd>
            <dt className="text-on-surface-variant">Last activity</dt>
            <dd>{fmtDate(user.lastActiveAt)}</dd>
            <dt className="text-on-surface-variant">Admin role</dt>
            <dd>{user.adminRole ? ROLE_LABELS[user.adminRole] : '—'}</dd>
          </dl>
        </Card>
        <Card title="Plan & quotas">
          <p className="text-body-md">{PLANS[user.plan].name}</p>
          <p className="mb-2 text-label-sm text-on-surface-variant">
            {billing.source === 'subscription' && billing.subscription
              ? `Subscription ${billing.subscription.product}: ${billing.subscription.status}${billing.subscription.cancelAtPeriodEnd ? ' (cancels at period end)' : ''}${billing.subscription.currentPeriodEnd ? `, period ends ${fmtDate(billing.subscription.currentPeriodEnd).slice(0, 10)}` : ''}`
              : billing.source === 'lifetime'
                ? 'Lifetime purchase (paid through Stripe)'
                : billing.source === 'grant'
                  ? 'Complimentary plan granted by an admin'
                  : 'No paid plan'}
            {billing.payments.length > 0 &&
              ` · ${billing.payments.length} payment(s), last ${formatAmount(billing.payments[0].amount, billing.payments[0].currency)} ${billing.payments[0].status}`}
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-on-surface-variant">AI requests / day</dt>
            <dd>{limits.aiDailyRequests === null ? 'Fair use' : fmtNum(limits.aiDailyRequests)}</dd>
            <dt className="text-on-surface-variant">Server file size</dt>
            <dd>{fmtNum(limits.cloudFileMb)} MB</dd>
            <dt className="text-on-surface-variant">Sessions</dt>
            <dd>{limits.maxSessions ?? 'Unlimited'}</dd>
            <dt className="text-on-surface-variant">AI requests (30 d)</dt>
            <dd>{fmtNum(user.aiRequests30d)}</dd>
            <dt className="text-on-surface-variant">Server jobs (30 d)</dt>
            <dd>{fmtNum(user.serverJobs30d)}</dd>
          </dl>
          {can(admin.role, 'users.plan.grant') && (
            <div className="mt-3 border-t border-hairline pt-3">
              <p className="mb-2 text-label-md">Complimentary plan (Super Admin, audited)</p>
              <ActionForm
                endpoint={endpoint}
                base={{ action: 'set-plan' }}
                submit="Set plan"
                confirm="Change this account's plan? This is a manual grant, not a payment."
                fields={[
                  {
                    name: 'plan',
                    label: 'Plan',
                    type: 'select',
                    defaultValue: user.plan,
                    options: PLAN_ORDER.map((p) => ({ value: p, label: PLANS[p].name })),
                  },
                  { name: 'reason', label: 'Reason', type: 'text', required: true },
                ]}
              />
            </div>
          )}
        </Card>
        <Card title={`Active sessions (${user.sessions.length})`}>
          <Table head={['Device', 'Last active', '']} empty="No active sessions.">
            {user.sessions.map((s) => (
              <tr key={s.id}>
                <Td>
                  {s.device}
                  <span className="block text-label-sm text-on-surface-variant">
                    {s.ipAddress ?? 'IP hidden'}
                  </span>
                </Td>
                <Td className="whitespace-nowrap">{fmtDate(s.lastActiveAt)}</Td>
                <Td>
                  {can(admin.role, 'users.sessions.revoke') && (
                    <ActionButton
                      endpoint={endpoint}
                      body={{ action: 'revoke-session', sessionId: s.id }}
                      label="End"
                      confirm="End this session?"
                    />
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">
        Admins cannot open a user&apos;s documents, drives or account (no impersonation). PDF NOVA does not
        store documents: browser tools never upload them and server tools delete them after each request.
      </p>
    </>
  );
}
