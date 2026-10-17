import { headers } from 'next/headers';
import { AD_PLACEMENTS, adsensePublisherId, type AdPlacement } from '@/config/ads';
import { siteConfig } from '@/config/site';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import {
  Badge,
  BarChart,
  Card,
  fmtNum,
  NoAccess,
  PageHeader,
  RangeTabs,
  Stat,
  Table,
  Td,
} from '@/features/admin/ui';
import { getServerEnv } from '@/lib/env';
import { adCounts } from '@/services/ads/ads';
import { fillDays, parseRange, RANGES } from '@/services/admin/metrics';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';

const ENDPOINT = '/api/admin/settings';

const WHERE: Record<AdPlacement, string> = {
  'tool-below': 'Tool pages, below the tool workspace (never inside it)',
  'tools-directory': 'All tools page, after the first category',
  'home-mid': 'Homepage, after the tool catalog',
  article: 'Blog articles (when the blog pages use it)',
};

/** What crawlers see at the domain root's /ads.txt (AdSense checks the root, not a sub-folder). */
async function checkAdsTxt(expected: string | null): Promise<{ ok: boolean; text: string }> {
  const site = new URL(siteConfig.url);
  // A local build has no public origin: check this server through the address the admin used.
  const origin = site.hostname === 'localhost' ? `http://${(await headers()).get('host')}` : site.origin;
  try {
    const res = await fetch(`${origin}/ads.txt`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
    const body = res.ok ? (await res.text()).slice(0, 2000) : '';
    if (!res.ok) return { ok: false, text: `${origin}/ads.txt answered HTTP ${res.status}` };
    return expected && body.includes(expected)
      ? { ok: true, text: `Found at ${origin}/ads.txt with the AdSense line` }
      : { ok: false, text: `${origin}/ads.txt exists but has no line for this publisher id` };
  } catch {
    return { ok: false, text: `${origin}/ads.txt could not be fetched from the server` };
  }
}

export default async function AdminAdvertising({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const admin = await adminPage('ads.read');
  if (!admin) return <NoAccess />;
  const write = can(admin.role, 'ads.write');
  const range = parseRange((await searchParams).range);
  const { ads } = readSettings(admin.db);
  const publisherId = adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID);
  const rawId = getServerEnv().ADSENSE_PUBLISHER_ID;
  const expectedLine = publisherId
    ? `google.com, ${publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`
    : null;
  const adsTxt = await checkAdsTxt(expectedLine);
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
    return known ? `${Math.round((filled / known) * 100)}%` : '—';
  };

  const checklist: { item: string; state: 'ok' | 'todo' | 'owner'; note: string }[] = [
    {
      item: 'AdSense account approved',
      state: 'owner',
      note: 'Shown in your AdSense account only (no API connected).',
    },
    {
      item: 'Site added and verified in AdSense (Sites)',
      state: 'owner',
      note: 'AdSense → Sites → add pdf-nova.com; verification uses the ads.txt line or the AdSense code.',
    },
    {
      item: 'ADSENSE_PUBLISHER_ID set and site rebuilt',
      state: publisherId ? 'ok' : 'todo',
      note: publisherId ? 'Set.' : 'Server .env, then rebuild (the CSP is built from it).',
    },
    { item: 'ads.txt found', state: adsTxt.ok ? 'ok' : 'todo', note: adsTxt.text },
    {
      item: 'Consent message published (Privacy & messaging → European regulations)',
      state: 'owner',
      note: "Google's certified CMP, configured in AdSense; no banner of our own.",
    },
    {
      item: 'Privacy policy text about ads and cookies approved',
      state: 'owner',
      note: 'Draft waiting for owner approval in docs/ADVERTISING.md. The current privacy page says the site has no advertising cookies: update it before switching ads on.',
    },
    {
      item: 'Placements configured',
      state: configured.length ? 'ok' : 'todo',
      note: configured.length ? `${configured.length} active` : 'None yet: add ad unit ids below.',
    },
  ];

  return (
    <>
      <PageHeader
        title="Advertising"
        intro="Google AdSense on the website. Every number here is counted by this site or read from its configuration; nothing is estimated."
        actions={<RangeTabs path="/admin/advertising" current={range} />}
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Publisher id"
          value={publisherId ? `ca-pub-${publisherId.slice(7, 11)}••••${publisherId.slice(-4)}` : '—'}
          hint={
            publisherId
              ? 'ADSENSE_PUBLISHER_ID (server .env)'
              : rawId
                ? 'Invalid format: expected ca-pub- and 16 digits'
                : 'Configuration required: ADSENSE_PUBLISHER_ID is not set'
          }
        />
        <Stat
          label="ads.txt"
          value={adsTxt.ok ? 'Found' : 'Missing'}
          hint={publisherId ? adsTxt.text : 'Served only once the publisher id is set'}
        />
        <Stat
          label="Ads on the site"
          value={live ? 'Serving' : 'Off'}
          hint={
            live
              ? `${configured.length} placement(s), Free plan only`
              : !publisherId
                ? 'Configuration required'
                : !ads.enabled
                  ? 'Global switch is off'
                  : 'No placement with an ad unit id is on'
          }
        />
        <Stat
          label={`Fill rate (${range})`}
          value={fillRate()}
          hint="Filled ÷ (filled + unfilled) as AdSense reported to the slots"
        />
      </div>

      {!publisherId && (
        <Card title="Configuration required" className="mb-4">
          <p className="text-body-sm text-on-surface-variant">
            No AdSense publisher id is configured, so no ad script, ads.txt line or ad slot exists on the
            site. Once AdSense approves the site, set <code>ADSENSE_PUBLISHER_ID=ca-pub-…</code> in the server
            .env and rebuild (steps in docs/ADVERTISING.md). The settings below can be prepared in the
            meantime.
          </p>
        </Card>
      )}

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Who sees ads">
          <p className="text-body-sm text-on-surface-variant">
            Only visitors on the <strong>Free</strong> plan (without an account, or signed in on Free). Pro,
            Lifetime and Enterprise accounts see none: &quot;no ads&quot; is a paid benefit, decided by the
            server on every request from the account&apos;s plan (<code>/api/ads/config</code>). Ads are shown
            below tool workspaces and between content, never over tool controls.
          </p>
        </Card>
        <Card title="Global switch">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            Turns every placement on or off at once (takes effect on the next page view).
          </p>
          <div className="flex items-center gap-3">
            {ads.enabled ? <Badge tone="ok">On</Badge> : <Badge tone="bad">Off</Badge>}
            {write && (
              <ActionButton
                endpoint={ENDPOINT}
                body={{ key: 'ads', op: 'set', enabled: !ads.enabled }}
                label={ads.enabled ? 'Switch ads off' : 'Switch ads on'}
                confirm={
                  ads.enabled
                    ? 'Stop showing ads on the website?'
                    : 'Show ads to Free-plan visitors on the configured placements?'
                }
                tone={ads.enabled ? 'danger' : 'primary'}
              />
            )}
          </div>
        </Card>
      </div>

      <Card title="Placements" className="mb-4">
        <p className="mb-3 text-body-sm text-on-surface-variant">
          Create one display ad unit per placement in AdSense (Ads → By ad unit → Display ads) and paste its
          ad unit id: the number in <code>data-ad-slot</code>.
        </p>
        <div className="space-y-4">
          {AD_PLACEMENTS.map((p) => {
            const s = ads.placements[p];
            return (
              <div key={p} className="border-t border-hairline pt-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-title-sm">{p}</span>
                  {s.enabled ? <Badge tone="ok">On</Badge> : <Badge>Off</Badge>}
                  <span className="text-body-sm text-on-surface-variant">{WHERE[p]}</span>
                </div>
                {write ? (
                  <ActionForm
                    endpoint={ENDPOINT}
                    base={{ key: 'ads', op: 'set', placement: p }}
                    submit={`Save ${p}`}
                    fields={[
                      {
                        name: 'enabled',
                        label: `Status of ${p}`,
                        type: 'select',
                        defaultValue: String(s.enabled),
                        options: [
                          { value: 'true', label: 'On' },
                          { value: 'false', label: 'Off' },
                        ],
                      },
                      {
                        name: 'slot',
                        label: `Ad unit id of ${p}`,
                        type: 'text',
                        defaultValue: s.slot ?? '',
                        placeholder: '1234567890',
                      },
                    ]}
                  />
                ) : (
                  <p className="text-body-sm">Ad unit id: {s.slot ?? '—'}</p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Ad requests per day (counted by this site)">
          <BarChart data={series('requested')} label="Ad requests" />
        </Card>
        <Card title="Filled ads per day (as reported by AdSense to the slot)">
          <BarChart data={series('filled')} label="Filled ads" />
        </Card>
      </div>
      <Card title="By placement" className="mb-4">
        <Table head={['Placement', 'Requested', 'Filled', 'Unfilled', 'Fill rate']}>
          {AD_PLACEMENTS.map((p) => (
            <tr key={p}>
              <Td>{p}</Td>
              <Td>{fmtNum(total('requested', p))}</Td>
              <Td>{fmtNum(total('filled', p))}</Td>
              <Td>{fmtNum(total('unfilled', p))}</Td>
              <Td>{fillRate(p)}</Td>
            </tr>
          ))}
        </Table>
        <p className="mt-2 text-label-sm text-on-surface-variant">
          A request is counted when a slot asks AdSense for an ad; filled/unfilled is what AdSense then wrote
          on the slot. These are not AdSense&apos;s billed impressions — those are in your AdSense reports.
        </p>
      </Card>

      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <Card title="Revenue">
          <p className="text-body-sm text-on-surface-variant">
            AdSense revenue is in your AdSense account (Management API not connected). This dashboard never
            estimates earnings.{' '}
            <a
              href="https://www.google.com/adsense"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              Open AdSense
            </a>
          </p>
        </Card>
        <Card title="Android app">
          <p className="text-body-sm text-on-surface-variant">
            The Android app&apos;s AdMob ad units belong to the app only: AdMob app units don&apos;t serve on
            the website, and these website settings don&apos;t change the app.
          </p>
        </Card>
      </div>

      <Card title="Launch checklist">
        <ul className="space-y-2">
          {checklist.map((c) => (
            <li key={c.item} className="flex flex-wrap items-start gap-2 text-body-sm">
              {c.state === 'ok' ? (
                <Badge tone="ok">Done</Badge>
              ) : c.state === 'todo' ? (
                <Badge tone="warn">To do</Badge>
              ) : (
                <Badge>Owner</Badge>
              )}
              <span className="font-medium">{c.item}</span>
              <span className="text-on-surface-variant">— {c.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
