import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { adminPage } from '@/features/admin/server';
import { Card, fmtNum, NoAccess, NotAvailable, PageHeader, Table, Td } from '@/features/admin/ui';
import { getServerEnv } from '@/lib/env';
import { userMetrics } from '@/services/admin/metrics';

export default async function AdminStorage() {
  const admin = await adminPage('storage.read');
  if (!admin) return <NoAccess />;
  const users = userMetrics(admin.db, 30);
  const ttl = Number(getServerEnv().TEMP_STORAGE_TTL_MINUTES) || 30;
  return (
    <>
      <PageHeader
        title="Cloud storage"
        intro="PDF NOVA-managed storage only. Users' own Google Drive, Dropbox and OneDrive are never accessible here."
      />
      <div className="mb-4">
        <NotAvailable title="PDF NOVA cloud storage does not exist yet">
          <p>
            No document is stored by PDF NOVA: browser tools never upload files, and server tools keep an
            upload only in a private temporary folder during the request (deleted right after, and swept after{' '}
            {ttl} minutes at the latest). There is therefore no used capacity, no orphaned files and no sync
            jobs to show.
          </p>
          <p>
            The plan catalogue already reserves storage quotas (below). Building PDF NOVA storage needs a
            storage provider (e.g. S3-compatible object storage), per-account accounting and a retention
            policy first.
          </p>
        </NotAvailable>
      </div>
      <Card title="Storage quota by plan (entitlement configuration)">
        <Table head={['Plan', 'Quota', 'Accounts', 'Allocated if built']}>
          {PLAN_ORDER.map((p) => (
            <tr key={p}>
              <Td>{PLANS[p].name}</Td>
              <Td>{PLANS[p].limits.storageGb ? `${fmtNum(PLANS[p].limits.storageGb)} GB` : '—'}</Td>
              <Td>{fmtNum(users.byPlan[p])}</Td>
              <Td>{fmtNum(PLANS[p].limits.storageGb * users.byPlan[p])} GB</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
