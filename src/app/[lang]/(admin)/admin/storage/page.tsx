import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { fmt } from '@/i18n/format';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Card, NoAccess, NotAvailable, PageHeader, Table, Td } from '@/features/admin/ui';
import { getServerEnv } from '@/lib/env';
import { userMetrics } from '@/services/admin/metrics';

export default async function AdminStorage() {
  const admin = await adminPage('storage.read');
  if (!admin) return <NoAccess />;
  const { t, f } = await getAdminText('admin-ops');
  const users = userMetrics(admin.db, 30);
  const ttl = Number(getServerEnv().TEMP_STORAGE_TTL_MINUTES) || 30;
  const gb = (n: number) => fmt(t.storage.quota.gb, { n: f.num(n) });
  return (
    <>
      <PageHeader title={t.storage.title} intro={t.storage.intro} />
      <div className="mb-4">
        <NotAvailable title={t.storage.none.title}>
          <p>{fmt(t.storage.none.body1, { minutes: f.num(ttl) })}</p>
          <p>{t.storage.none.body2}</p>
        </NotAvailable>
      </div>
      <Card title={t.storage.quota.title}>
        <Table
          head={[
            t.storage.quota.head.plan,
            t.storage.quota.head.quota,
            t.storage.quota.head.accounts,
            t.storage.quota.head.allocated,
          ]}
        >
          {PLAN_ORDER.map((p) => (
            <tr key={p}>
              <Td>{t.plans[p]}</Td>
              <Td>{PLANS[p].limits.storageGb ? gb(PLANS[p].limits.storageGb) : '—'}</Td>
              <Td>{f.num(users.byPlan[p])}</Td>
              <Td>{gb(PLANS[p].limits.storageGb * users.byPlan[p])}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
