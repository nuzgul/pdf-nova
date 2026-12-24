import { withBasePath } from '@/config/base-path';
import { localizePath } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import Link from '@/i18n/Link';
import { PLAN_ORDER, PLANS, parsePlanId } from '@/lib/entitlements/plans';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, Pager, pageParam, Table, Td } from '@/features/admin/ui';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { UserActions } from '@/features/admin/UserActions';
import { isEmailBlocked, listBlockedEmails } from '@/services/admin/blocklist';
import { can } from '@/services/admin/rbac';
import { searchUsers, USER_STATUSES, type UserStatus } from '@/services/admin/users';

const PAGE_SIZE = 25;

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; plan?: string; status?: string; from?: string; page?: string }>;
}) {
  const admin = await adminPage('users.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-overview');
  const sp = await searchParams;
  const plan = PLAN_ORDER.includes(sp.plan as never) ? parsePlanId(sp.plan) : undefined;
  const status = (USER_STATUSES as readonly string[]).includes(sp.status ?? '')
    ? (sp.status as UserStatus)
    : undefined;
  const page = pageParam(sp.page);
  const { rows, total } = searchUsers(admin.db, {
    q: sp.q,
    plan,
    status,
    from: sp.from,
    page,
    pageSize: PAGE_SIZE,
  });
  const blocked = listBlockedEmails(admin.db);
  const canBlock = can(admin.role, 'users.suspend');
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  return (
    <>
      <PageHeader title={t.users.title} intro={t.users.intro} />
      <Card>
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, '/admin/users'))}
        >
          <label className="flex-1 text-label-md">
            {t.users.search}
            <input
              name="q"
              defaultValue={sp.q}
              placeholder={t.users.searchPlaceholder}
              className={`${input} mt-1 block w-full`}
            />
          </label>
          <label className="text-label-md">
            {t.users.plan}
            <select name="plan" defaultValue={plan ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.users.all}</option>
              {PLAN_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PLANS[p].name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            {t.users.status}
            <select name="status" defaultValue={status ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.users.all}</option>
              <option value="active">{t.users.statusActive}</option>
              <option value="suspended">{t.users.statusSuspended}</option>
              <option value="unverified">{t.users.statusUnverified}</option>
            </select>
          </label>
          <label className="text-label-md">
            {t.users.since}
            <input type="date" name="from" defaultValue={sp.from} className={`${input} mt-1 block`} />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {t.users.apply}
          </button>
        </form>
        <Table
          head={[
            t.users.head.user,
            t.users.head.plan,
            t.users.head.status,
            t.users.head.security,
            t.users.head.registered,
            t.users.head.lastActivity,
            a.ui.actions,
          ]}
          empty={t.users.empty}
        >
          {rows.map((u) => (
            <tr key={u.id}>
              <Td>
                <Link href={`/admin/users/${u.id}`} className="font-medium text-primary hover:underline">
                  <bdi>{u.email}</bdi>
                </Link>
                <span className="block text-label-sm text-on-surface-variant">{u.name}</span>
              </Td>
              <Td>{PLANS[u.plan].name}</Td>
              <Td>
                {u.suspended ? (
                  <Badge tone="bad">{t.users.statusSuspended}</Badge>
                ) : (
                  <Badge tone="ok">{t.users.statusActive}</Badge>
                )}{' '}
                {u.adminRole && <Badge tone="brand">{a.roles[u.adminRole]}</Badge>}
              </Td>
              <Td>
                {u.emailVerified ? t.users.verified : <Badge tone="warn">{t.users.unverified}</Badge>}
                {u.twoFactorEnabled && (
                  <span className="block text-label-sm text-on-surface-variant">{t.users.twoFactorOn}</span>
                )}
              </Td>
              <Td className="whitespace-nowrap">{f.date(u.createdAt)}</Td>
              <Td className="whitespace-nowrap">{f.date(u.lastActiveAt)}</Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  <UserActions
                    role={admin.role}
                    adminUserId={admin.userId}
                    user={u}
                    blocked={isEmailBlocked(admin.db, u.email)}
                    t={t.user}
                  />
                </div>
              </Td>
            </tr>
          ))}
        </Table>
        <Pager
          path="/admin/users"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          params={{ q: sp.q, plan, status, from: sp.from }}
        />
      </Card>
      <Card title={t.users.blocked.title} className="mt-4">
        <p className="mb-3 max-w-3xl text-body-sm text-on-surface-variant">{t.users.blocked.intro}</p>
        {canBlock && (
          <div className="mb-3">
            <ActionForm
              endpoint="/api/admin/blocklist"
              base={{ action: 'block' }}
              submit={t.users.blocked.submit}
              resetOnSuccess
              fields={[
                { name: 'email', label: t.users.blocked.email, type: 'email', required: true },
                { name: 'reason', label: t.users.blocked.reason, type: 'text', required: true },
              ]}
            />
          </div>
        )}
        <Table head={t.users.blocked.head} empty={t.users.blocked.empty}>
          {blocked.map((b) => (
            <tr key={b.email}>
              <Td>
                <bdi>{b.email}</bdi>
              </Td>
              <Td className="max-w-80 break-words">
                <span dir="auto">{b.reason ?? a.ui.none}</span>
              </Td>
              <Td>
                <bdi>{b.blockedBy ?? a.ui.none}</bdi>
              </Td>
              <Td className="whitespace-nowrap">{f.date(b.createdAt)}</Td>
              <Td>
                {canBlock && (
                  <ActionButton
                    endpoint="/api/admin/blocklist"
                    body={{ action: 'unblock', email: b.email }}
                    label={t.users.blocked.unblock}
                    confirm={fmt(t.users.blocked.unblockConfirm, { email: b.email })}
                  />
                )}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
      <p className="mt-3 text-label-sm text-on-surface-variant">{t.users.footnote}</p>
    </>
  );
}
