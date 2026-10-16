import { getTool } from '@/features/tools/registry';
import { adminPage } from '@/features/admin/server';
import {
  BarChart,
  Card,
  fmtMs,
  fmtNum,
  NoAccess,
  PageHeader,
  RangeTabs,
  Table,
  Td,
} from '@/features/admin/ui';
import { parseRange, RANGES, usageByPlan, usageMetrics } from '@/services/admin/metrics';

export default async function AdminAnalytics({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const admin = await adminPage('jobs.read');
  if (!admin) return <NoAccess />;
  const range = parseRange((await searchParams).range);
  const all = usageMetrics(admin.db, RANGES[range], ['ai', 'convert', 'process']);
  const byPlan = usageByPlan(admin.db, RANGES[range]);
  return (
    <>
      <PageHeader
        title="Analytics"
        intro="Server usage by tool and plan, from privacy-safe telemetry (no content, no file names). Page views are not tracked: the site has no analytics script."
        actions={<RangeTabs path="/admin/analytics" current={range} />}
      />
      <Card title="Server requests per day (errors in red)" className="mb-4">
        <BarChart data={all.daily} secondary={all.dailyErrors} label="Server requests" />
      </Card>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="Most used server tools">
          <Table head={['Tool', 'Requests', 'Failures', 'Avg time']} empty="No server usage in this range.">
            {all.byTool.map((t) => (
              <tr key={t.tool}>
                <Td>{getTool(t.tool)?.name ?? t.tool}</Td>
                <Td>{fmtNum(t.n)}</Td>
                <Td>{fmtNum(t.errors)}</Td>
                <Td>{fmtMs(t.avgMs)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Requests by plan">
          <Table head={['Plan', 'Requests']} empty="No server usage in this range.">
            {byPlan.map((p) => (
              <tr key={p.plan}>
                <Td>{p.plan}</Td>
                <Td>{fmtNum(p.n)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </>
  );
}
