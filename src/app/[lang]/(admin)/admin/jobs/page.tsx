import { withBasePath } from '@/config/base-path';
import { getTool } from '@/features/tools/registry';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  Card,
  fmtDate,
  fmtMs,
  NoAccess,
  PageHeader,
  Pager,
  pageParam,
  Table,
  Td,
} from '@/features/admin/ui';
import { listJobs } from '@/services/admin/metrics';

const PAGE_SIZE = 50;

export default async function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<{ outcome?: string; kind?: string; page?: string }>;
}) {
  const admin = await adminPage('jobs.read');
  if (!admin) return <NoAccess />;
  const sp = await searchParams;
  const page = pageParam(sp.page);
  const outcome = sp.outcome === 'ok' || sp.outcome === 'error' ? sp.outcome : undefined;
  const kind = sp.kind === 'ai' || sp.kind === 'convert' || sp.kind === 'process' ? sp.kind : undefined;
  const { rows, total } = listJobs(admin.db, { page, pageSize: PAGE_SIZE, outcome, kind });
  const input = 'rounded-lg border border-outline-variant bg-surface px-2 py-1.5 text-body-sm';
  return (
    <>
      <PageHeader
        title="Processing jobs"
        intro="One row per server request (AI, conversion, processing). Server jobs are synchronous: each finishes or fails inside its request, the file is deleted right after, and the visitor simply tries again — so there is no queue to retry or cancel. No file names or contents are recorded."
      />
      <Card>
        <form className="mb-3 flex flex-wrap items-end gap-2" action={withBasePath('/admin/jobs')}>
          <label className="text-label-md">
            Type
            <select name="kind" defaultValue={kind ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="ai">AI</option>
              <option value="convert">Conversion</option>
              <option value="process">Processing</option>
            </select>
          </label>
          <label className="text-label-md">
            Outcome
            <select name="outcome" defaultValue={outcome ?? ''} className={`${input} mt-1 block`}>
              <option value="">All</option>
              <option value="ok">Succeeded</option>
              <option value="error">Failed</option>
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-primary-container px-3 py-1.5 text-label-md text-on-primary"
          >
            Apply
          </button>
        </form>
        <Table
          head={['Job', 'Time', 'Type', 'Tool', 'Provider / model', 'State', 'Duration']}
          empty="No server jobs recorded yet."
        >
          {rows.map((j) => (
            <tr key={j.id}>
              <Td className="tabular-nums">#{j.id}</Td>
              <Td className="whitespace-nowrap">{fmtDate(j.at)}</Td>
              <Td>{j.kind}</Td>
              <Td>{getTool(j.tool)?.name ?? j.tool}</Td>
              <Td className="break-all">{[j.provider, j.model].filter(Boolean).join(' / ') || '—'}</Td>
              <Td>
                {j.outcome === 'ok' ? (
                  <Badge tone="ok">Succeeded</Badge>
                ) : (
                  <Badge tone="bad">{j.errorCode ?? 'Failed'}</Badge>
                )}
              </Td>
              <Td>{fmtMs(j.durationMs)}</Td>
            </tr>
          ))}
        </Table>
        <Pager path="/admin/jobs" page={page} pageSize={PAGE_SIZE} total={total} params={{ kind, outcome }} />
      </Card>
    </>
  );
}
