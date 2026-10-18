import { withBasePath } from '@/config/base-path';
import { localizePath } from '@/i18n/config';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, Pager, pageParam, Table, Td } from '@/features/admin/ui';
import { listJobs } from '@/services/admin/metrics';

const PAGE_SIZE = 50;

export default async function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<{ outcome?: string; kind?: string; page?: string }>;
}) {
  const admin = await adminPage('jobs.read');
  if (!admin) return <NoAccess />;
  const { t, f, locale } = await getAdminText('admin-ops');
  const tools = await getLocalizedTools(locale);
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const outcome = sp.outcome === 'ok' || sp.outcome === 'error' ? sp.outcome : undefined;
  const kind = sp.kind === 'ai' || sp.kind === 'convert' || sp.kind === 'process' ? sp.kind : undefined;
  const { rows, total } = listJobs(admin.db, { page, pageSize: PAGE_SIZE, outcome, kind });
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  const kindLabel = (k: string) => (k in t.jobs.kind ? t.jobs.kind[k as keyof typeof t.jobs.kind] : k);
  return (
    <>
      <PageHeader title={t.jobs.title} intro={t.jobs.intro} />
      <Card>
        <form
          className="mb-3 flex flex-wrap items-end gap-2"
          action={withBasePath(localizePath(locale, '/admin/jobs'))}
        >
          <label className="text-label-md">
            {t.jobs.filter.type}
            <select name="kind" defaultValue={kind ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.jobs.filter.all}</option>
              <option value="ai">{t.jobs.kind.ai}</option>
              <option value="convert">{t.jobs.kind.convert}</option>
              <option value="process">{t.jobs.kind.process}</option>
            </select>
          </label>
          <label className="text-label-md">
            {t.jobs.filter.outcome}
            <select name="outcome" defaultValue={outcome ?? ''} className={`${input} mt-1 block`}>
              <option value="">{t.jobs.filter.all}</option>
              <option value="ok">{t.jobs.outcome.ok}</option>
              <option value="error">{t.jobs.outcome.error}</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            {t.jobs.filter.apply}
          </button>
        </form>
        <Table
          head={[
            t.jobs.head.job,
            t.jobs.head.time,
            t.jobs.head.type,
            t.jobs.head.tool,
            t.jobs.head.provider,
            t.jobs.head.state,
            t.jobs.head.duration,
          ]}
          empty={t.jobs.empty}
        >
          {rows.map((j) => (
            <tr key={j.id}>
              <Td className="tabular-nums">
                <bdi>#{j.id}</bdi>
              </Td>
              <Td className="whitespace-nowrap">{f.date(j.at)}</Td>
              <Td>{kindLabel(j.kind)}</Td>
              <Td>{tools.get(j.tool)?.name ?? j.tool}</Td>
              <Td className="break-all">
                <bdi>{[j.provider, j.model].filter(Boolean).join(' / ') || '—'}</bdi>
              </Td>
              <Td>
                {j.outcome === 'ok' ? (
                  <Badge tone="ok">{t.jobs.outcome.ok}</Badge>
                ) : (
                  <Badge tone="bad">{j.errorCode ?? t.jobs.outcome.error}</Badge>
                )}
              </Td>
              <Td>{f.ms(j.durationMs)}</Td>
            </tr>
          ))}
        </Table>
        <Pager path="/admin/jobs" page={page} pageSize={PAGE_SIZE} total={total} params={{ kind, outcome }} />
      </Card>
    </>
  );
}
