import { toolTier } from '@/features/tools/registry';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, RangeTabs, Table, Td } from '@/features/admin/ui';
import { parseRange, RANGES, usageMetrics } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';
import { isToolAvailable } from '@/lib/seo/indexing';

const SETTINGS = '/api/admin/settings';

export default async function AdminTools({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('tools.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-ops');
  const tools = await getLocalizedTools(locale);
  const range = parseRange((await searchParams).range);
  const usage = usageMetrics(admin.db, RANGES[range], ['ai', 'convert', 'process']);
  const stats = new Map(usage.byTool.map((row) => [row.tool, row]));
  const settings = readSettings(admin.db);
  const write = can(admin.role, 'tools.write');
  const disabled = Object.entries(settings.disabledTools);
  return (
    <>
      <PageHeader
        title={t.tools.title}
        intro={t.tools.intro}
        actions={<RangeTabs path="/admin/tools" current={range} />}
      />
      {write && (
        <Card title={t.tools.maintenance.title} className="mb-4">
          <p className="mb-3 text-body-sm text-on-surface-variant">{t.tools.maintenance.body}</p>
          <ActionForm
            endpoint={SETTINGS}
            base={{ key: 'disabledTools', op: 'set' }}
            submit={t.tools.maintenance.submit}
            confirm={t.tools.maintenance.confirm}
            fields={[
              {
                name: 'slug',
                label: t.tools.maintenance.tool,
                type: 'select',
                options: tools.list.map((tool) => ({
                  value: tool.slug,
                  label: `${tool.name} (/${tool.slug})`,
                })),
              },
              {
                name: 'message',
                label: t.tools.maintenance.message,
                type: 'text',
                placeholder: t.tools.maintenance.placeholder,
              },
            ]}
          />
          {disabled.length > 0 && (
            <ul className="mt-3 space-y-2">
              {disabled.map(([slug, message]) => (
                <li key={slug} className="flex flex-wrap items-center gap-2 text-body-sm">
                  <Badge tone="bad">{t.tools.maintenance.badge}</Badge> <strong dir="ltr">/{slug}</strong>
                  {message && <> — {message}</>}
                  <ActionButton
                    endpoint={SETTINGS}
                    body={{ key: 'disabledTools', op: 'clear', slug }}
                    label={t.tools.maintenance.backOnline}
                    confirm={fmt(t.tools.maintenance.confirmOnline, { slug })}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
      <Card>
        <Table
          head={[
            t.tools.head.tool,
            t.tools.head.category,
            t.tools.head.status,
            t.tools.head.plan,
            t.tools.head.processing,
            t.tools.head.runs,
            t.tools.head.failures,
            t.tools.head.avgTime,
            a.ui.actions,
          ]}
        >
          {tools.list.map((tool) => {
            const s = stats.get(tool.slug);
            const off = Object.hasOwn(settings.disabledTools, tool.slug)
              ? settings.disabledTools[tool.slug]
              : undefined;
            return (
              <tr key={tool.slug}>
                <Td>
                  {tool.name}
                  <span dir="ltr" className="block text-start text-label-sm text-on-surface-variant">
                    /{tool.slug}
                  </span>
                </Td>
                <Td>{tools.category(tool.category).name}</Td>
                <Td>
                  {off !== undefined ? (
                    <Badge tone="bad">{t.tools.maintenance.badge}</Badge>
                  ) : isToolAvailable(tool) ? (
                    <Badge tone="ok">{t.tools.live}</Badge>
                  ) : (
                    <Badge tone="warn">
                      {fmt(t.tools.notAvailable, { status: t.tools.toolStatus[tool.status] })}
                    </Badge>
                  )}
                </Td>
                <Td>{toolTier(tool) === 'pro' ? <Badge tone="brand">{t.tools.pro}</Badge> : t.tools.free}</Td>
                <Td>
                  {t.tools.processingMode[tool.processing]}
                  {tool.backend && (
                    <span className="block text-label-sm text-on-surface-variant">
                      {fmt(t.tools.needs, { backend: t.tools.backend[tool.backend] })}
                    </span>
                  )}
                </Td>
                <Td>{tool.processing === 'local' ? '—' : f.num(s?.n ?? 0)}</Td>
                <Td>
                  {tool.processing === 'local'
                    ? '—'
                    : s?.n
                      ? fmt(t.tools.failures, { count: f.num(s.errors), pct: f.pct(s.errors / s.n) })
                      : f.num(0)}
                </Td>
                <Td>{s ? f.ms(s.avgMs) : '—'}</Td>
                <Td>
                  {!write ? (
                    a.ui.none
                  ) : off === undefined ? (
                    <ActionButton
                      endpoint={SETTINGS}
                      body={{ key: 'disabledTools', op: 'set', slug: tool.slug, message: '' }}
                      label={t.tools.rowActions.deactivate}
                      confirm={fmt(t.tools.rowActions.deactivateConfirm, { slug: tool.slug })}
                      tone="danger"
                    />
                  ) : (
                    <ActionButton
                      endpoint={SETTINGS}
                      body={{ key: 'disabledTools', op: 'clear', slug: tool.slug }}
                      label={t.tools.rowActions.activate}
                      confirm={fmt(t.tools.rowActions.activateConfirm, { slug: tool.slug })}
                      tone="primary"
                    />
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
