import Link from '@/i18n/Link';
import { PLAN_ORDER, PLANS } from '@/lib/entitlements/plans';
import { getTool } from '@/features/tools/registry';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  BarChart,
  Card,
  fmtMs,
  fmtNum,
  fmtUsd,
  NoAccess,
  PageHeader,
  RangeTabs,
  Stat,
  Table,
  Td,
} from '@/features/admin/ui';
import { estimateCost, parseRange, RANGES, topAiUsers, usageMetrics } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';
import { aiEngineInfo } from '@/services/ai/provider';

const SETTINGS = '/api/admin/settings';

export default async function AdminAi({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await adminPage('ai.read');
  if (!admin) return <NoAccess />;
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
        title="AI & APIs"
        intro="Requests and tokens are measured on every AI call (provider-reported token counts). Costs are estimates from the prices you set below; the provider's invoice is the authority."
        actions={<RangeTabs path="/admin/ai" current={range} />}
      />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Requests" value={fmtNum(usage.requests)} hint={`${fmtNum(usage.errors)} failed`} />
        <Stat
          label="Tokens in / out"
          value={`${fmtNum(usage.inputTokens)} / ${fmtNum(usage.outputTokens)}`}
        />
        <Stat label="Avg duration" value={fmtMs(usage.avgMs)} />
        <Stat
          label="Estimated cost"
          value={fmtUsd(totalCost)}
          hint={priced.length < costs.length ? 'Some models have no price set' : 'From your price table'}
        />
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-3">
        <Card title="Requests per day (errors in red)" className="lg:col-span-2">
          <BarChart data={usage.daily} secondary={usage.dailyErrors} label="AI requests" />
        </Card>
        <Card title="Engine">
          {engine.provider ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body-sm">
              <dt className="text-on-surface-variant">Provider</dt>
              <dd>{engine.provider === 'groq' ? 'Groq' : 'Anthropic (Claude)'}</dd>
              <dt className="text-on-surface-variant">Document tools</dt>
              <dd className="break-all">{engine.documentModel}</dd>
              <dt className="text-on-surface-variant">Translate</dt>
              <dd className="break-all">{engine.translateModel}</dd>
              <dt className="text-on-surface-variant">Status</dt>
              <dd>
                {settings.aiEnabled ? (
                  <Badge tone="ok">Enabled</Badge>
                ) : (
                  <Badge tone="bad">Switched off</Badge>
                )}
              </dd>
            </dl>
          ) : (
            <p className="text-body-sm">
              No AI key is configured on the server (ANTHROPIC_API_KEY or GROQ_API_KEY).
            </p>
          )}
          <p className="mt-2 text-label-sm text-on-surface-variant">
            Provider and model come from the server .env (Claude when ANTHROPIC_API_KEY is set, otherwise
            Groq). Keys are never shown or sent to the browser; changing them is a server change.
          </p>
          {write && (
            <div className="mt-3">
              <ActionButton
                endpoint={SETTINGS}
                body={{ key: 'aiEnabled', value: !settings.aiEnabled }}
                label={settings.aiEnabled ? 'Emergency: switch AI off' : 'Switch AI back on'}
                confirm={
                  settings.aiEnabled
                    ? 'Switch every AI tool off now? Visitors see "temporarily unavailable" until you switch it back on.'
                    : 'Switch the AI tools back on?'
                }
                tone={settings.aiEnabled ? 'danger' : 'primary'}
              />
            </div>
          )}
        </Card>
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="By model">
          <Table
            head={['Model', 'Requests', 'Errors', 'Tokens in', 'Tokens out', 'Est. cost']}
            empty="No AI requests in this range."
          >
            {costs.map((m) => (
              <tr key={`${m.provider}/${m.model}`}>
                <Td className="break-all">
                  {m.model || '—'}
                  <span className="block text-label-sm text-on-surface-variant">{m.provider}</span>
                </Td>
                <Td>{fmtNum(m.n)}</Td>
                <Td>{fmtNum(m.errors)}</Td>
                <Td>{fmtNum(m.inTok)}</Td>
                <Td>{fmtNum(m.outTok)}</Td>
                <Td>{fmtUsd(m.cost)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="By tool">
          <Table head={['Tool', 'Requests', 'Errors', 'Avg']} empty="No AI requests in this range.">
            {usage.byTool.map((t) => (
              <tr key={t.tool}>
                <Td>{getTool(t.tool)?.name ?? t.tool}</Td>
                <Td>{fmtNum(t.n)}</Td>
                <Td>{fmtNum(t.errors)}</Td>
                <Td>{fmtMs(t.avgMs)}</Td>
              </tr>
            ))}
          </Table>
          {usage.errorCodes.length > 0 && (
            <p className="mt-2 text-label-sm text-on-surface-variant">
              Errors: {usage.errorCodes.map((e) => `${e.code} ${e.n}`).join(' · ')}
            </p>
          )}
        </Card>
      </div>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Top accounts by AI requests">
          <Table head={['Account', 'Requests', 'Tokens']} empty="No signed-in AI usage in this range.">
            {topAiUsers(admin.db, days).map((u) => (
              <tr key={u.userId}>
                <Td>
                  <Link href={`/admin/users/${u.userId}`} className="text-primary hover:underline">
                    {u.email ?? 'deleted account'}
                  </Link>
                </Td>
                <Td>{fmtNum(u.n)}</Td>
                <Td>{fmtNum(u.tokens)}</Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Quotas">
          <Table head={['Plan', 'AI requests per day']}>
            {PLAN_ORDER.map((p) => (
              <tr key={p}>
                <Td>{PLANS[p].name}</Td>
                <Td>
                  {PLANS[p].limits.aiDailyRequests === null
                    ? 'Fair use'
                    : PLANS[p].limits.aiDailyRequests === 0
                      ? 'No AI (Pro feature)'
                      : fmtNum(PLANS[p].limits.aiDailyRequests)}
                </Td>
              </tr>
            ))}
          </Table>
          <p className="mt-2 text-label-sm text-on-surface-variant">
            Plan quotas are part of the plan catalogue (code). The fair-use cap below applies to every
            signed-in account on top of it, enforced by /api/ai on the server.
          </p>
          {write && (
            <div className="mt-3">
              <ActionForm
                endpoint={SETTINGS}
                base={{ key: 'aiDailyCapPerUser' }}
                submit="Save cap"
                fields={[
                  {
                    name: 'value',
                    label: 'Fair-use cap: AI requests per account per day (empty = none)',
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
      <Card title="Price table for cost estimates (USD per 1M tokens)">
        <Table head={['Model', 'Input', 'Output', '']} empty="No prices set: costs are not estimated.">
          {Object.entries(settings.aiPrices).map(([model, p]) => (
            <tr key={model}>
              <Td className="break-all">{model}</Td>
              <Td>${p.input}</Td>
              <Td>${p.output}</Td>
              <Td>
                {write && (
                  <ActionButton
                    endpoint={SETTINGS}
                    body={{ key: 'aiPrices', op: 'clear', model }}
                    label="Remove"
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
              submit="Save price"
              fields={[
                {
                  name: 'model',
                  label: 'Model',
                  type: 'select',
                  options: models.map((m) => ({ value: m, label: m })),
                },
                { name: 'input', label: 'Input $/1M', type: 'number', step: '0.0001', required: true },
                { name: 'output', label: 'Output $/1M', type: 'number', step: '0.0001', required: true },
              ]}
            />
          </div>
        )}
        <p className="mt-2 text-label-sm text-on-surface-variant">
          Copy prices from the provider&apos;s pricing page. A free plan (Groq free tier) costs $0 — enter 0
          to say so.
        </p>
      </Card>
    </>
  );
}
