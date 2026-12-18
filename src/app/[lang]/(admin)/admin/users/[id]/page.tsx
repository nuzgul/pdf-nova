import { notFound } from 'next/navigation';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { UserActions } from '@/features/admin/UserActions';
import { getWorkspaceText } from '@/i18n/server';
import { deviceLabel } from '@/lib/auth/devices';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { can } from '@/services/admin/rbac';
import { isEmailBlocked } from '@/services/admin/blocklist';
import { getUser } from '@/services/admin/users';
import { billingSummary } from '@/services/billing/summary';
import { aiTokensThisMonth } from '@/services/admin/usage';

export default async function AdminUser({ params }: { params: Promise<{ id: string }> }) {
  const admin = await adminPage('users.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-overview');
  const accountText = await getWorkspaceText(locale, 'account-forms');
  const { id } = await params;
  const user = getUser(admin.db, decodeURIComponent(id));
  if (!user) notFound();
  const endpoint = `/api/admin/users/${encodeURIComponent(user.id)}`;
  const blocked = isEmailBlocked(admin.db, user.email);
  const limits = user.limits;
  const billing = billingSummary(admin.db, user.id);
  const money = (cents: number, currency: string) =>
    f.num(cents / 100, { style: 'currency', currency: currency.toUpperCase() });
  const sub = billing.subscription;
  const planLine =
    billing.source === 'subscription' && sub
      ? [
          fmt(t.user.plan.subscription, { product: sub.product, status: sub.status }),
          sub.cancelAtPeriodEnd ? ` ${t.user.plan.cancelsAtEnd}` : '',
          sub.currentPeriodEnd
            ? `${t.user.plan.comma}${fmt(t.user.plan.periodEnds, { date: f.day(sub.currentPeriodEnd) })}`
            : '',
        ].join('')
      : billing.source === 'lifetime'
        ? t.user.plan.lifetime
        : billing.source === 'grant'
          ? t.user.plan.grant
          : t.user.plan.none;
  const lastPayment = billing.payments[0];
  return (
    <>
      <p className="mb-2 text-label-md">
        <Link href="/admin/users" className="text-primary hover:underline">
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
            ←
          </span>{' '}
          {t.user.back}
        </Link>
      </p>
      <PageHeader
        title={user.email}
        intro={fmt(t.user.intro, { name: user.name || t.user.noName, id: user.id })}
        actions={
          <div className="flex flex-wrap gap-2">
            {can(admin.role, 'users.sessions.revoke') && user.sessions.length > 0 && (
              <ActionButton
                endpoint={endpoint}
                body={{ action: 'revoke-sessions' }}
                label={t.user.signOutAll}
                confirm={f.plural(t.user.signOutAllConfirm, user.sessions.length, { email: user.email })}
              />
            )}
            {can(admin.role, 'billing.read') && billing.hasBillingAccount && (
              <ActionButton
                endpoint="/api/admin/billing/reconcile"
                body={{ userId: user.id }}
                label={t.user.resyncStripe}
                confirm={fmt(t.user.resyncConfirm, { email: user.email })}
              />
            )}
            <UserActions
              role={admin.role}
              adminUserId={admin.userId}
              user={user}
              blocked={blocked}
              t={t.user}
              afterDelete="/admin/users"
            />
          </div>
        }
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <Card title={t.user.account.title}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-on-surface-variant">{t.user.account.status}</dt>
            <dd>
              {user.suspended ? (
                <Badge tone="bad">{t.user.account.suspended}</Badge>
              ) : (
                <Badge tone="ok">{t.user.account.active}</Badge>
              )}{' '}
              {blocked && <Badge tone="bad">{t.user.emailBlocked}</Badge>}
            </dd>
            <dt className="text-on-surface-variant">{t.user.account.email}</dt>
            <dd>
              {user.emailVerified ? (
                t.user.account.verified
              ) : (
                <Badge tone="warn">{t.user.account.notVerified}</Badge>
              )}
            </dd>
            <dt className="text-on-surface-variant">{t.user.account.signInMethods}</dt>
            <dd>{user.providers.join(', ') || a.ui.none}</dd>
            <dt className="text-on-surface-variant">{t.user.account.twoFactor}</dt>
            <dd>{user.twoFactorEnabled ? t.user.account.on : t.user.account.off}</dd>
            <dt className="text-on-surface-variant">{t.user.account.registered}</dt>
            <dd>{f.date(user.createdAt)}</dd>
            <dt className="text-on-surface-variant">{t.user.account.lastActivity}</dt>
            <dd>{f.date(user.lastActiveAt)}</dd>
            <dt className="text-on-surface-variant">{t.user.account.adminRole}</dt>
            <dd>{user.adminRole ? a.roles[user.adminRole] : a.ui.none}</dd>
          </dl>
        </Card>
        <Card title={t.user.plan.title}>
          <p className="text-body-md">{PLANS[user.plan].name}</p>
          <p className="mb-2 text-label-sm text-on-surface-variant">
            {planLine}
            {lastPayment &&
              ` · ${fmt(t.user.plan.payments, {
                payments: f.plural(t.user.plan.paymentCount, billing.payments.length),
                amount: money(lastPayment.amount, lastPayment.currency),
                status: lastPayment.status,
              })}`}
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            <dt className="text-on-surface-variant">{t.user.plan.aiMonth}</dt>
            <dd>
              {limits.aiMonthlyTokens === 0
                ? a.ui.none
                : fmt(t.user.plan.aiMonthValue, {
                    used: f.num(await aiTokensThisMonth(user.id)),
                    limit: f.num(limits.aiMonthlyTokens),
                  })}
            </dd>
            <dt className="text-on-surface-variant">{t.user.plan.fileSize}</dt>
            <dd>{fmt(t.user.plan.fileSizeValue, { mb: f.num(limits.cloudFileMb) })}</dd>
            <dt className="text-on-surface-variant">{t.user.plan.sessions}</dt>
            <dd>{limits.maxSessions === null ? t.user.plan.unlimited : f.num(limits.maxSessions)}</dd>
            <dt className="text-on-surface-variant">{t.user.plan.ai30d}</dt>
            <dd>{f.num(user.aiRequests30d)}</dd>
            <dt className="text-on-surface-variant">{t.user.plan.jobs30d}</dt>
            <dd>{f.num(user.serverJobs30d)}</dd>
          </dl>
          {can(admin.role, 'users.plan.grant') && (
            <div className="mt-3 border-t border-hairline pt-3">
              <p className="text-label-md">{t.user.plan.grantTitle}</p>
              <p className="mb-2 text-label-sm text-on-surface-variant">{t.user.plan.grantHint}</p>
              <ActionForm
                endpoint={endpoint}
                base={{ action: 'set-plan' }}
                submit={t.user.plan.setPlan}
                confirm={t.user.plan.setPlanConfirm}
                fields={[
                  {
                    name: 'plan',
                    label: t.user.plan.planField,
                    type: 'select',
                    defaultValue: user.plan,
                    options: PLAN_ORDER.map((p) => ({ value: p, label: PLANS[p].name })),
                  },
                  { name: 'reason', label: t.user.plan.reasonField, type: 'text', required: true },
                ]}
              />
            </div>
          )}
        </Card>
        <Card title={fmt(t.user.sessions.title, { count: f.num(user.sessions.length) })}>
          <Table
            head={[t.user.sessions.head.device, t.user.sessions.head.lastActive, '']}
            empty={t.user.sessions.empty}
          >
            {user.sessions.map((s) => (
              <tr key={s.id}>
                <Td>
                  {deviceLabel(s.device, accountText)}
                  <span className="block text-label-sm text-on-surface-variant">
                    <bdi>{s.ipAddress ?? t.user.sessions.ipHidden}</bdi>
                  </span>
                </Td>
                <Td className="whitespace-nowrap">{f.date(s.lastActiveAt)}</Td>
                <Td>
                  {can(admin.role, 'users.sessions.revoke') && (
                    <ActionButton
                      endpoint={endpoint}
                      body={{ action: 'revoke-session', sessionId: s.id }}
                      label={t.user.sessions.end}
                      confirm={t.user.sessions.endConfirm}
                    />
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">{t.user.footnote}</p>
    </>
  );
}
