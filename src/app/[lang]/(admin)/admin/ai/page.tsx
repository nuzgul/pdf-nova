import Link from '@/i18n/Link';
import { getLocalizedTools } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, BarChart, Card, NoAccess, PageHeader, RangeTabs, Stat, Table, Td } from '@/features/admin/ui';
import { estimateCost, parseRange, RANGES, topAiUsers, usageMetrics } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';
import { aiEngineInfo } from '@/services/ai/provider';

const SETTINGS = '/api/admin/settings';

export default async function AdminAi({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('ai.read');
  if (!admin) return <NoAccess />;
  const { t, a, f, locale } = await getAdminText('admin-ops');
  const tools = await getLocalizedTools(locale);
  const range = parseRange((await searchParams).range);
  const days = RANGES[range];
  const usage = usageMetrics(admin.db, days, ['ai']);
  const settings = readSettings(admin.db);
  const engine = aiEngineInfo();
  const write = can(admin.role, 'ai.write');
  const costs = usage.byModel.map((m) => ({
    ...m,
    cost: estimateCost(settings.aiPrices, m.model, m.inTok, m.outTok),
  }));
  const priced = costs.filter((c) => c.cost !== null);
  const totalCost = priced.length ? priced.reduce((sum, c) => sum + (c.cost ?? 0), 0) : null;
  const models = [
    ...new Set([engine.documentModel, engine.translateModel, ...usage.byModel.map((m) => m.model)]),
  ].filter(Boolean);
  return (
    <>
      <PageHeader
        title={t.ai.title}
        intro={t.ai.intro}
        actions={<RangeTabs path="/admin/ai" current={range} />}
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={t.ai.stats.requests}
          value={f.num(usage.requests)}
          hint={fmt(t.ai.stats.failed, { count: f.num(usage.errors) })}
        />
        <Stat
          label={t.ai.stats.tokens}
          value={<bdi>{`${f.num(usage.inputTokens)} / ${f.num(usage.outputTokens)}`}</bdi>}
        />
        <Stat label={t.ai.stats.avgDuration} value={f.ms(usage.avgMs)} />
        <Stat
          label={t.ai.stats.estimatedCost}
          value={f.usd(totalCost)}
          hint={priced.length < costs.length ? t.ai.stats.someUnpriced : t.ai.stats.fromPriceTable}
        />
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-3">
        <Card title={t.ai.daily.title} className="lg:col-span-2">
          <BarChart data={usage.daily} secondary={usage.dailyErrors} label={t.ai.daily.chartLabel} />
        </Card>
        <Card title={t.ai.engine.title}>
          {engine.provider ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">{t.ai.engine.provider}</dt>
              <dd>{engine.provider === 'groq' ? 'Groq' : 'Anthropic (Claude)'}</dd>
              <dt className="text-on-surface-variant">{t.ai.engine.documentTools}</dt>
              <dd className="break-all">
                <bdi>{engine.documentModel}</bdi>
              </dd>
              <dt className="text-on-surface-variant">{t.ai.engine.translate}</dt>
              <dd className="break-all">
                <bdi>{engine.translateModel}</bdi>
              </dd>
              <dt className="text-on-surface-variant">{t.ai.engine.status}</dt>
              <dd>
                {settings.aiEnabled ? (
                  <Badge tone="ok">{t.ai.engine.enabled}</Badge>
                ) : (
                  <Badge tone="bad">{t.ai.engine.switchedOff}</Badge>
                )}
              </dd>
            </dl>
          ) : (
            <p className="text-body-sm">{t.ai.engine.noKey}</p>
          )}
          <p className="mt-2 text-label-sm text-on-surface-variant">{t.ai.engine.note}</p>
          {write && (
            <div className="mt-3">
              <ActionButton
                endpoint={SETTINGS}
                body={{ key: 'aiEnabled', value: !settings.aiEnabled }}
                label={settings.aiEnabled ? t.ai.engine.switchOff : t.ai.engine.switchOn}
                confirm={settings.aiEnabled ? t.ai.engine.confirmOff : t.ai.engine.confirmOn}
                tone={settings.aiEnabled ? 'danger' : 'primary'}
              />
            </div>
          )}
        </Card>
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.ai.byModel.title}>
          <Table
            head={[
              t.ai.byModel.head.model,
              t.ai.byModel.head.requests,
              t.ai.byModel.head.errors,
              t.ai.byModel.head.tokensIn,
              t.ai.byModel.head.tokensOut,
              t.ai.byModel.head.cost,
            ]}
            empty={t.ai.byModel.empty}
          >
            {costs.map((m) => (
              <tr key={`${m.provider}/${m.model}`}>
                <Td className="break-all">
                  <bdi>{m.model || '—'}</bdi>
                  <span className="block text-label-sm text-on-surface-variant">{m.provider}</span>
                </Td>
                <Td>{f.num(m.n)}</Td>
                <Td>{f.num(m.errors)}</Td>
                <Td>{f.num(m.inTok)}</Td>
                <Td>{f.num(m.outTok)}</Td>
                <Td>{f.usd(m.cost)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={t.ai.byTool.title}>
          <Table
            head={[
              t.ai.byTool.head.tool,
              t.ai.byTool.head.requests,
              t.ai.byTool.head.errors,
              t.ai.byTool.head.avg,
            ]}
            empty={t.ai.byTool.empty}
          >
            {usage.byTool.map((row) => (
              <tr key={row.tool}>
                <Td>{tools.get(row.tool)?.name ?? row.tool}</Td>
                <Td>{f.num(row.n)}</Td>
                <Td>{f.num(row.errors)}</Td>
                <Td>{f.ms(row.avgMs)}</Td>
              </tr>
            ))}
          </Table>
          {usage.errorCodes.length > 0 && (
            <p className="mt-2 text-label-sm text-on-surface-variant">
              {fmt(t.ai.byTool.errors, {
                codes: usage.errorCodes.map((e) => `${e.code} ${f.num(e.n)}`).join(' · '),
              })}
            </p>
          )}
        </Card>
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.ai.topAccounts.title}>
          <Table
            head={[
              t.ai.topAccounts.head.account,
              t.ai.topAccounts.head.requests,
              t.ai.topAccounts.head.tokens,
            ]}
            empty={t.ai.topAccounts.empty}
          >
            {topAiUsers(admin.db, days).map((u) => (
              <tr key={u.userId}>
                <Td>
                  <Link href={`/admin/users/${u.userId}`} className="text-primary hover:underline">
                    {u.email ? <bdi>{u.email}</bdi> : t.ai.topAccounts.deleted}
                  </Link>
                </Td>
                <Td>{f.num(u.n)}</Td>
                <Td>{f.num(u.tokens)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title={t.ai.quotas.title}>
          <Table head={[t.ai.quotas.head.plan, t.ai.quotas.head.requests]}>
            {PLAN_ORDER.map((p) => (
              <tr key={p}>
                <Td>{t.plans[p]}</Td>
                <Td>
                  {PLANS[p].limits.aiDailyRequests === null
                    ? t.ai.quotas.fairUse
                    : PLANS[p].limits.aiDailyRequests === 0
                      ? t.ai.quotas.noAi
                      : f.num(PLANS[p].limits.aiDailyRequests)}
                </Td>
              </tr>
            ))}
          </Table>
          <p className="mt-2 text-label-sm text-on-surface-variant">{t.ai.quotas.note}</p>
          {write && (
            <div className="mt-3">
              <ActionForm
                endpoint={SETTINGS}
                base={{ key: 'aiDailyCapPerUser' }}
                submit={t.ai.quotas.saveCap}
                fields={[
                  {
                    name: 'value',
                    label: t.ai.quotas.capLabel,
                    type: 'number',
                    defaultValue:
                      settings.aiDailyCapPerUser === null ? '' : String(settings.aiDailyCapPerUser),
                  },
                ]}
              />
            </div>
          )}
        </Card>
      </div>
      <Card title={t.ai.prices.title}>
        <Table
          head={[t.ai.prices.head.model, t.ai.prices.head.input, t.ai.prices.head.output, a.ui.actions]}
          empty={t.ai.prices.empty}
        >
          {Object.entries(settings.aiPrices).map(([model, p]) => (
            <tr key={model}>
              <Td className="break-all">
                <bdi>{model}</bdi>
              </Td>
              <Td>${f.num(p.input, { maximumFractionDigits: 6 })}</Td>
              <Td>${f.num(p.output, { maximumFractionDigits: 6 })}</Td>
              <Td>
                {write && (
                  <ActionButton
                    endpoint={SETTINGS}
                    body={{ key: 'aiPrices', op: 'clear', model }}
                    label={t.ai.prices.remove}
                  />
                )}
              </Td>
            </tr>
          ))}
        </Table>
        {write && (
          <div className="mt-3">
            <ActionForm
              endpoint={SETTINGS}
              base={{ key: 'aiPrices', op: 'set' }}
              submit={t.ai.prices.save}
              fields={[
                {
                  name: 'model',
                  label: t.ai.prices.model,
                  type: 'select',
                  options: models.map((m) => ({ value: m, label: m })),
                },
                {
                  name: 'input',
                  label: t.ai.prices.inputLabel,
                  type: 'number',
                  step: '0.0001',
                  required: true,
                },
                {
                  name: 'output',
                  label: t.ai.prices.outputLabel,
                  type: 'number',
                  step: '0.0001',
                  required: true,
                },
              ]}
            />
          </div>
        )}
        <p className="mt-2 text-label-sm text-on-surface-variant">{t.ai.prices.note}</p>
      </Card>
    </>
  );
}
