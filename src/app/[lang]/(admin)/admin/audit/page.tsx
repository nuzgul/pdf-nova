import { withBasePath } from '@/config/base-path';
import { adminPage } from '@/features/admin/server';
import { getAdminText } from '@/features/admin/i18n';
import { Badge, Card, NoAccess, PageHeader, Pager, pageParam, Table, Td } from '@/features/admin/ui';
import { localizePath } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { listAudit } from '@/services/admin/audit';

const PAGE_SIZE = 50;

export default async function AdminAudit({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; actor?: string; page?: string }>;
}) {
  const admin = await adminPage('audit.read');
  if (!admin) return <NoAccess />;
  const { t, f, locale } = await getAdminText('admin-system');
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const action = sp.action?.slice(0, 60) || undefined;
  const actor = sp.actor?.slice(0, 100) || undefined;
  const { rows, total } = listAudit(admin.db, { page, pageSize: PAGE_SIZE, action, actor });
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  const labels: Record<string, string> = t.audit.actions;
  /** Plain-language label under the action id (other languages only: the id itself is the English text). */
  const label = (id: string) =>
    locale === 'en'
      ? undefined
      : (labels[id] ??
        (id.startsWith('denied.') ? fmt(t.audit.refused, { permission: id.slice(7) }) : undefined));
  const h = t.audit.head;
  return (
    <>
      <PageHeader title={t.audit.title} intro={t.audit.intro} />
      <Card>
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, '/admin/audit'))}
        >
          <label className="text-label-md">
            {t.audit.actionStartsWith}
            <input
              name="action"
              defaultValue={action}
              placeholder="user. / team. / setting."
              dir="ltr"
              className={`${input} mt-1 block`}
            />
          </label>
          <label className="text-label-md">
            {t.audit.adminEmail}
            <input name="actor" defaultValue={actor} dir="ltr" className={`${input} mt-1 block`} />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {t.audit.apply}
          </button>
        </form>
        <Table head={[h.time, h.admin, h.action, h.target, h.result, h.summary]} empty={t.audit.empty}>
          {rows.map((r) => (
            <tr key={r.id}>
              <Td className="whitespace-nowrap">{f.date(r.at)}</Td>
              <Td>{r.actorEmail ? <bdi>{r.actorEmail}</bdi> : '—'}</Td>
              <Td>
                <span className="font-mono text-label-sm" dir="ltr">
                  {r.action}
                </span>
                {label(r.action) && (
                  <span className="block text-label-sm text-on-surface-variant">{label(r.action)}</span>
                )}
              </Td>
              <Td className="text-label-sm break-all">
                {r.targetType ? <bdi>{`${r.targetType}:${r.targetId}`}</bdi> : '—'}
              </Td>
              <Td>
                <Badge tone={r.result === 'ok' ? 'ok' : r.result === 'denied' ? 'warn' : 'bad'}>
                  {t.audit.result[r.result]}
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
