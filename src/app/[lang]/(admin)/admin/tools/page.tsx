import { toolTier, TOOLS } from '@/features/tools/registry';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtMs, fmtNum, NoAccess, PageHeader, RangeTabs, Table, Td } from '@/features/admin/ui';
import { parseRange, RANGES, usageMetrics } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';
import { isToolAvailable } from '@/lib/seo/indexing';

const SETTINGS = '/api/admin/settings';

export default async function AdminTools({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('tools.read');
  if (!admin) return <NoAccess />;
  const range = parseRange((await searchParams).range);
  const usage = usageMetrics(admin.db, RANGES[range], ['ai', 'convert', 'process']);
  const stats = new Map(usage.byTool.map((t) => [t.tool, t]));
  const settings = readSettings(admin.db);
  const write = can(admin.role, 'tools.write');
  const disabled = Object.entries(settings.disabledTools);
  return (
    <>
      <PageHeader
        title="PDF Tools"
        intro="Every tool in the registry. Executions are counted for server tools (AI, conversion, processing); browser tools run on the visitor's device and are not tracked."
        actions={<RangeTabs path="/admin/tools" current={range} />}
      />
      {write && (
        <Card title="Maintenance" className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            A tool in maintenance shows your message instead of its workspace, and its server API (if any)
            refuses requests. Browser tools already loaded in an open tab keep working until the page is
            reloaded.
          </p>
          <ActionForm
            endpoint={SETTINGS}
            base={{ key: 'disabledTools', op: 'set' }}
            submit="Put in maintenance"
            confirm="Take this tool offline for visitors now?"
            fields={[
              {
                name: 'slug',
                label: 'Tool',
                type: 'select',
                options: TOOLS.map((t) => ({ value: t.slug, label: `${t.name} (/${t.slug})` })),
              },
              {
                name: 'message',
                label: 'Message shown to visitors (operational reason)',
                type: 'text',
                required: true,
                placeholder: 'This tool is temporarily unavailable for maintenance.',
              },
            ]}
          />
          {disabled.length > 0 && (
            <ul className="mt-3 space-y-2">
              {disabled.map(([slug, message]) => (
                <li key={slug} className="flex flex-wrap items-center gap-2 text-body-sm">
                  <Badge tone="bad">Maintenance</Badge> <strong>/{slug}</strong> — {message}
                  <ActionButton
                    endpoint={SETTINGS}
                    body={{ key: 'disabledTools', op: 'clear', slug }}
                    label="Bring back online"
                    confirm={`Bring /${slug} back online?`}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      <Card>
        <Table head={['Tool', 'Category', 'Status', 'Plan', 'Processing', 'Runs', 'Failures', 'Avg time']}>
          {TOOLS.map((t) => {
            const s = stats.get(t.slug);
            const off = settings.disabledTools[t.slug];
            return (
              <tr key={t.slug}>
                <Td>
                  {t.name}
                  <span className="block text-label-sm text-on-surface-variant">/{t.slug}</span>
                </Td>
                <Td>{t.category}</Td>
                <Td>
                  {off ? (
                    <Badge tone="bad">Maintenance</Badge>
                  ) : isToolAvailable(t) ? (
                    <Badge tone="ok">Live</Badge>
                  ) : (
                    <Badge tone="warn">Not available ({t.status})</Badge>
                  )}
                </Td>
                <Td>{toolTier(t) === 'pro' ? <Badge tone="brand">Pro</Badge> : 'Free'}</Td>
                <Td>
                  {t.processing}
                  {t.backend && (
                    <span className="block text-label-sm text-on-surface-variant">needs {t.backend}</span>
                  )}
                </Td>
                <Td>{t.processing === 'local' ? '—' : fmtNum(s?.n ?? 0)}</Td>
                <Td>
                  {t.processing === 'local'
                    ? '—'
                    : s?.n
                      ? `${fmtNum(s.errors)} (${Math.round((s.errors / s.n) * 100)}%)`
                      : '0'}
                </Td>
                <Td>{s ? fmtMs(s.avgMs) : '—'}</Td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
