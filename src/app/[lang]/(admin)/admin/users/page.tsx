import { withBasePath } from '@/config/base-path';
import Link from '@/i18n/Link';
import { PLAN_ORDER, PLANS, parsePlanId } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, NoAccess, PageHeader, Pager, pageParam, Table, Td } from '@/features/admin/ui';
import { ROLE_LABELS } from '@/services/admin/rbac';
import { searchUsers, USER_STATUSES, type UserStatus } from '@/services/admin/users';

const PAGE_SIZE = 25;

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; plan?: string; status?: string; from?: string; page?: string }>;
}) {
  const admin = await adminPage('users.read');
  if (!admin) return <NoAccess />;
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
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  return (
    <>
      <PageHeader
        title="Users"
        intro="Search runs on the server; passwords, OAuth tokens and documents are never shown."
      />
      <Card>
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath('/admin/users')}>
          <label className="flex-1 text-label-md">
            Search
            <input
              name="q"
              defaultValue={sp.q}
              placeholder="Email, name or user id"
              className={`${input} mt-1 block w-full`}
            />
          </label>
          <label className="text-label-md">
            Plan
            <select name="plan" defaultValue={plan ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              {PLAN_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PLANS[p].name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-label-md">
            Status
            <select name="status" defaultValue={status ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="unverified">Email not verified</option>
            </select>
          </label>
          <label className="text-label-md">
            Registered since
            <input type="date" name="from" defaultValue={sp.from} className={`${input} mt-1 block`} />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
        </form>
        <Table
          head={['User', 'Plan', 'Status', 'Security', 'Registered', 'Last activity']}
          empty="No users match."
        >
          {rows.map((u) => (
            <tr key={u.id}>
              <Td>
                <Link href={`/admin/users/${u.id}`} className="font-medium text-primary hover:underline">
                  {u.email}
                </Link>
                <span className="block text-label-sm text-on-surface-variant">{u.name}</span>
              </Td>
              <Td>{PLANS[u.plan].name}</Td>
              <Td>
                {u.suspended ? <Badge tone="bad">Suspended</Badge> : <Badge tone="ok">Active</Badge>}{' '}
                {u.adminRole && <Badge tone="brand">{ROLE_LABELS[u.adminRole]}</Badge>}
              </Td>
              <Td>
                {u.emailVerified ? 'Verified' : <Badge tone="warn">Unverified</Badge>}
                {u.twoFactorEnabled && (
                  <span className="block text-label-sm text-on-surface-variant">2FA on</span>
                )}
              </Td>
              <Td className="whitespace-nowrap">{fmtDate(u.createdAt)}</Td>
              <Td className="whitespace-nowrap">{fmtDate(u.lastActiveAt)}</Td>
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
      <p className="mt-3 text-label-sm text-on-surface-variant">
        Account deletion is self-service and immediate (Account page → Delete account), so there is no queue
        of deletion requests to review.
      </p>
    </>
  );
}
