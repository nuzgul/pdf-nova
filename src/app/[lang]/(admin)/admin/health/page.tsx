import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtMs, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { runHealthChecks, type CheckState } from '@/services/admin/health';

const TONE: Record<CheckState, 'ok' | 'warn' | 'bad' | 'neutral'> = {
  ok: 'ok',
  degraded: 'warn',
  down: 'bad',
  'not-configured': 'neutral',
};

export default async function AdminHealth() {
  const admin = await adminPage('health.read');
  if (!admin) return <NoAccess />;
  const { checks, build } = await runHealthChecks(admin.db);
  const down = checks.filter((c) => c.state === 'down').length;
  const degraded = checks.filter((c) => c.state === 'degraded').length;
  return (
    <>
      <PageHeader
        title="System health"
        intro="Checks run now, from the server, each time this page loads. Not-configured services are shown as such, never as operational."
      />
      <p className="mb-4 text-body-md">
        {down ? (
          <Badge tone="bad">{down} check(s) failing</Badge>
        ) : degraded ? (
          <Badge tone="warn">{degraded} check(s) degraded</Badge>
        ) : (
          <Badge tone="ok">All configured checks passed</Badge>
        )}
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        <Card title="Checks" className="lg:col-span-2">
          <Table head={['Service', 'State', 'Detail', 'Time']}>
            {checks.map((c) => (
              <tr key={c.name}>
                <Td>{c.name}</Td>
                <Td>
                  <Badge tone={TONE[c.state]}>{c.state}</Badge>
                </Td>
                <Td>{c.detail}</Td>
                <Td>{fmtMs(c.ms)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Deployment">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            {Object.entries(build).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-on-surface-variant">{k}</dt>
                <dd className="break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
