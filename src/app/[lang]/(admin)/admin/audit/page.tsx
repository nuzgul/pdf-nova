import { withBasePath } from '@/config/base-path';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, NoAccess, PageHeader, Pager, pageParam, Table, Td } from '@/features/admin/ui';
import { listAudit } from '@/services/admin/audit';

const PAGE_SIZE = 50;

export default async function AdminAudit({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; actor?: string; page?: string }>;
}) {
  const admin = await adminPage('audit.read');
  if (!admin) return <NoAccess />;
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const action = sp.action?.slice(0, 60) || undefined;
  const actor = sp.actor?.slice(0, 100) || undefined;
  const { rows, total } = listAudit(admin.db, { page, pageSize: PAGE_SIZE, action, actor });
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  return (
    <>
      <PageHeader
        title="Audit log"
        intro="Every admin change and every refused admin request. The log is append-only: the database refuses edits and deletions."
      />
      <Card>
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath('/admin/audit')}>
          <label className="text-label-md">
            Action starts with
            <input
              name="action"
              defaultValue={action}
              placeholder="user. / team. / setting."
              className={`${input} mt-1 block`}
            />
          </label>
          <label className="text-label-md">
            Admin email
            <input name="actor" defaultValue={actor} className={`${input} mt-1 block`} />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
        </form>
        <Table
          head={['Time', 'Admin', 'Action', 'Target', 'Result', 'Summary']}
          empty="No admin activity yet."
        >
          {rows.map((r) => (
            <tr key={r.id}>
              <Td className="whitespace-nowrap">{fmtDate(r.at)}</Td>
              <Td>{r.actorEmail ?? '—'}</Td>
              <Td className="font-mono text-label-sm">{r.action}</Td>
              <Td className="text-label-sm break-all">
                {r.targetType ? `${r.targetType}:${r.targetId}` : '—'}
              </Td>
              <Td>
                <Badge tone={r.result === 'ok' ? 'ok' : r.result === 'denied' ? 'warn' : 'bad'}>
                  {r.result}
                </Badge>
              </Td>
              <Td className="text-label-sm">{r.summary ?? ''}</Td>
            </tr>
          ))}
        </Table>
        <Pager
          path="/admin/audit"
          page={page}
          pageSize={PAGE_SIZE}
          total={total}
          params={{ action, actor }}
        />
      </Card>
    </>
  );
}
