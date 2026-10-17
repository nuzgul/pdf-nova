import { fmt } from '@/i18n/format';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { runHealthChecks, type CheckDetail, type CheckState } from '@/services/admin/health';

const TONE: Record<CheckState, 'ok' | 'warn' | 'bad' | 'neutral'> = {
  ok: 'ok',
  degraded: 'warn',
  down: 'bad',
  'not-configured': 'neutral',
};

export default async function AdminHealth() {
  const admin = await adminPage('health.read');
  if (!admin) return <NoAccess />;
  const { t, f } = await getAdminText('admin-ops');
  const { checks, build } = await runHealthChecks(admin.db);
  const down = checks.filter((c) => c.state === 'down').length;
  const degraded = checks.filter((c) => c.state === 'degraded').length;
  const detail = ({ key, params = {} }: CheckDetail) =>
    fmt(
      t.health.detail[key],
      Object.fromEntries(
        Object.entries(params).map(([k, v]) => [
          k,
          typeof v === 'number'
            ? f.num(
                v,
                k === 'mb' || k === 'rate' ? { minimumFractionDigits: 1, maximumFractionDigits: 1 } : {},
              )
            : v,
        ]),
      ),
    );
  const buildValue = (k: keyof typeof build) => (k === 'startedAt' ? f.date(build[k]) : build[k]);
  return (
    <>
      <PageHeader title={t.health.title} intro={t.health.intro} />
      <p className="mb-4 text-body-md">
        {down ? (
          <Badge tone="bad">{f.plural(t.health.failing, down)}</Badge>
        ) : degraded ? (
          <Badge tone="warn">{f.plural(t.health.degraded, degraded)}</Badge>
        ) : (
          <Badge tone="ok">{t.health.allOk}</Badge>
        )}
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        <Card title={t.health.checksTitle} className="lg:col-span-2">
          <Table
            head={[t.health.head.service, t.health.head.state, t.health.head.detail, t.health.head.time]}
          >
            {checks.map((c) => (
              <tr key={c.id}>
                <Td>{t.health.checks[c.id]}</Td>
                <Td>
                  <Badge tone={TONE[c.state]}>{t.health.state[c.state]}</Badge>
                </Td>
                <Td>
                  <bdi>{detail(c.detail)}</bdi>
                </Td>
                <Td>{f.ms(c.ms)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={t.health.deployment}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
            {(Object.keys(build) as (keyof typeof build)[]).map((k) => (
              <div key={k} className="contents">
                <dt className="text-on-surface-variant">{t.health.build[k]}</dt>
                <dd className="break-all">
                  <bdi>{buildValue(k)}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
