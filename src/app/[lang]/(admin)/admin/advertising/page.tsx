import { headers } from 'next/headers';
import { Fragment, type ReactNode } from 'react';
import { AD_PLACEMENTS, adsensePublisherId } from '@/config/ads';
import { siteConfig } from '@/config/site';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, BarChart, Card, NoAccess, PageHeader, RangeTabs, Stat, Table, Td } from '@/features/admin/ui';
import { getServerEnv } from '@/lib/env';
import { fmt } from '@/i18n/format';
import { adCounts } from '@/services/ads/ads';
import { fillDays, parseRange, RANGES } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';

const ENDPOINT = '/api/admin/settings';

/** "A {x} b" + { x: <b>…</b> } → text with the placeholders replaced by elements. */
function rich(template: string, parts: Record<string, ReactNode>): ReactNode[] {
  return template
    .split(/(\{\w+\})/)
    .map((piece, i) => <Fragment key={i}>{parts[piece.slice(1, -1)] ?? piece}</Fragment>);
}

/** What crawlers see at the domain root's /ads.txt (AdSense checks the root, not a sub-folder). */
async function checkAdsTxt(
  expected: string | null,
  text: { httpError: string; found: string; noLine: string; unreachable: string },
): Promise<{ ok: boolean; text: string }> {
  const site = new URL(siteConfig.url);
  // A local build has no public origin: check this server through the address the admin used.
  const origin = site.hostname === 'localhost' ? `http://${(await headers()).get('host')}` : site.origin;
  try {
    const res = await fetch(`${origin}/ads.txt`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    const body = res.ok ? (await res.text()).slice(0, 2000) : '';
    if (!res.ok) return { ok: false, text: fmt(text.httpError, { origin, status: res.status }) };
    return expected && body.includes(expected)
      ? { ok: true, text: fmt(text.found, { origin }) }
      : { ok: false, text: fmt(text.noLine, { origin }) };
  } catch {
    return { ok: false, text: fmt(text.unreachable, { origin }) };
  }
}

export default async function AdminAdvertising({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const admin = await adminPage('ads.read');
  if (!admin) return <NoAccess />;
  const { t: all, f } = await getAdminText('admin-system');
  const t = all.advertising;
  const write = can(admin.role, 'ads.write');
  const range = parseRange((await searchParams).range);
  const { ads } = readSettings(admin.db);
  const publisherId = adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID);
  const rawId = getServerEnv().ADSENSE_PUBLISHER_ID;
  const expectedLine = publisherId
    ? `google.com, ${publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`
    : null;
  const adsTxt = await checkAdsTxt(expectedLine, t.adsTxt);
  const configured = AD_PLACEMENTS.filter((p) => ads.placements[p].enabled && ads.placements[p].slot);
  const live = Boolean(publisherId && ads.enabled && configured.length);

  const days = fillDays(RANGES[range], new Map());
  const rows = adCounts(admin.db, days[0].day);
  const series = (status: string) =>
    fillDays(
      RANGES[range],
      rows
        .filter((r) => r.status === status)
        .reduce((m, r) => m.set(r.day, (m.get(r.day) ?? 0) + r.count), new Map<string, number>()),
    );
  const total = (status: string, placement?: string) =>
    rows
      .filter((r) => r.status === status && (!placement || r.placement === placement))
      .reduce((sum, r) => sum + r.count, 0);
  const fillRate = (placement?: string) => {
    const filled = total('filled', placement);
    const known = filled + total('unfilled', placement);
    return known ? f.pct(filled / known) : '—';
  };
  const c = t.checklist;
  const code = (s: string) => <code dir="ltr">{s}</code>;

  const checklist: { item: string; state: 'ok' | 'todo' | 'owner'; note: string }[] = [
    { item: c.approved.item, state: 'owner', note: c.approved.note },
    { item: c.siteAdded.item, state: 'owner', note: c.siteAdded.note },
    {
      item: c.publisherSet.item,
      state: publisherId ? 'ok' : 'todo',
      note: publisherId ? c.publisherSet.noteOk : c.publisherSet.noteTodo,
    },
    { item: c.adsTxt.item, state: adsTxt.ok ? 'ok' : 'todo', note: adsTxt.text },
    { item: c.consent.item, state: 'owner', note: c.consent.note },
    { item: c.privacy.item, state: 'owner', note: c.privacy.note },
    {
      item: c.placements.item,
      state: configured.length ? 'ok' : 'todo',
      note: configured.length
        ? fmt(c.placements.noteActive, { count: f.num(configured.length) })
        : c.placements.noteNone,
    },
  ];

  return (
    <>
      <PageHeader
        title={t.title}
        intro={t.intro}
        actions={<RangeTabs path="/admin/advertising" current={range} />}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label={t.stats.publisherId}
          value={
            publisherId ? <bdi>{`ca-pub-${publisherId.slice(7, 11)}••••${publisherId.slice(-4)}`}</bdi> : '—'
          }
          hint={
            publisherId ? t.stats.publisherHint : rawId ? t.stats.publisherInvalid : t.stats.publisherMissing
          }
        />
        <Stat
          label={t.stats.adsTxt}
          value={adsTxt.ok ? t.stats.found : t.stats.missing}
          hint={publisherId ? <bdi>{adsTxt.text}</bdi> : t.stats.adsTxtHint}
        />
        <Stat
          label={t.stats.adsOnSite}
          value={live ? t.stats.serving : t.off}
          hint={
            live
              ? f.plural(t.stats.servingHint, configured.length)
              : !publisherId
                ? t.stats.configRequired
                : !ads.enabled
                  ? t.stats.globalOff
                  : t.stats.noPlacement
          }
        />
        <Stat label={fmt(t.stats.fillRate, { range })} value={fillRate()} hint={t.stats.fillRateHint} />
      </div>

      {!publisherId && (
        <Card title={t.configCard.title} className="mb-4">
          <p className="text-body-sm text-on-surface-variant">
            {rich(t.configCard.body, {
              code: code('ADSENSE_PUBLISHER_ID=ca-pub-…'),
              docs: code('docs/ADVERTISING.md'),
            })}
          </p>
        </Card>
      )}

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.whoSees.title}>
          <p className="text-body-sm text-on-surface-variant">
            {rich(t.whoSees.body, { free: <strong>Free</strong>, api: code('/api/ads/config') })}
          </p>
        </Card>
        <Card title={t.global.title}>
          <p className="mb-3 text-body-sm text-on-surface-variant">{t.global.describe}</p>
          <div className="flex items-center gap-3">
            {ads.enabled ? <Badge tone="ok">{t.on}</Badge> : <Badge tone="bad">{t.off}</Badge>}
            {write && (
              <ActionButton
                endpoint={ENDPOINT}
                body={{ key: 'ads', op: 'set', enabled: !ads.enabled }}
                label={ads.enabled ? t.global.switchOff : t.global.switchOn}
                confirm={ads.enabled ? t.global.confirmOff : t.global.confirmOn}
                tone={ads.enabled ? 'danger' : 'primary'}
              />
            )}
          </div>
        </Card>
      </div>

      <Card title={t.placements.title} className="mb-4">
        <p className="mb-3 text-body-sm text-on-surface-variant">
          {rich(t.placements.body, { attr: code('data-ad-slot') })}
        </p>
        <div className="space-y-4">
          {AD_PLACEMENTS.map((p) => {
            const s = ads.placements[p];
            return (
              <div key={p} className="border-t border-hairline pt-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-title-sm" dir="ltr">
                    {p}
                  </span>
                  {s.enabled ? <Badge tone="ok">{t.on}</Badge> : <Badge>{t.off}</Badge>}
                  <span className="text-body-sm text-on-surface-variant">{t.where[p]}</span>
                </div>
                {write ? (
                  <ActionForm
                    endpoint={ENDPOINT}
                    base={{ key: 'ads', op: 'set', placement: p }}
                    submit={fmt(t.placements.save, { placement: p })}
                    fields={[
                      {
                        name: 'enabled',
                        label: fmt(t.placements.statusOf, { placement: p }),
                        type: 'select',
                        defaultValue: String(s.enabled),
                        options: [
                          { value: 'true', label: t.on },
                          { value: 'false', label: t.off },
                        ],
                      },
                      {
                        name: 'slot',
                        label: fmt(t.placements.slotOf, { placement: p }),
                        type: 'text',
                        defaultValue: s.slot ?? '',
                        placeholder: '1234567890',
                      },
                    ]}
                  />
                ) : (
                  <p className="text-body-sm">{fmt(t.placements.slotLine, { id: s.slot ?? '—' })}</p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.charts.requestsTitle}>
          <BarChart data={series('requested')} label={t.charts.requestsLabel} />
        </Card>
        <Card title={t.charts.filledTitle}>
          <BarChart data={series('filled')} label={t.charts.filledLabel} />
        </Card>
      </div>
      <Card title={t.byPlacement.title} className="mb-4">
        <Table head={t.byPlacement.head}>
          {AD_PLACEMENTS.map((p) => (
            <tr key={p}>
              <Td>
                <bdi>{p}</bdi>
              </Td>
              <Td>{f.num(total('requested', p))}</Td>
              <Td>{f.num(total('filled', p))}</Td>
              <Td>{f.num(total('unfilled', p))}</Td>
              <Td>{fillRate(p)}</Td>
            </tr>
          ))}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">{t.byPlacement.note}</p>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title={t.revenue.title}>
          <p className="text-body-sm text-on-surface-variant">
            {t.revenue.body}{' '}
            <a
              href="https://www.google.com/adsense"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              {t.revenue.open}
            </a>
          </p>
        </Card>
        <Card title={t.android.title}>
          <p className="text-body-sm text-on-surface-variant">{t.android.body}</p>
        </Card>
      </div>

      <Card title={c.title}>
        <ul className="space-y-2">
          {checklist.map((item) => (
            <li key={item.item} className="flex flex-wrap items-start gap-2 text-body-sm">
              {item.state === 'ok' ? (
                <Badge tone="ok">{c.done}</Badge>
              ) : item.state === 'todo' ? (
                <Badge tone="warn">{c.todo}</Badge>
              ) : (
                <Badge>{c.owner}</Badge>
              )}
              <span className="font-medium">{item.item}</span>
              <span className="text-on-surface-variant">— {item.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
