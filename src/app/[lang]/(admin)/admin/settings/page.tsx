import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader } from '@/features/admin/ui';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';

const ENDPOINT = '/api/admin/settings';

export default async function AdminSettings() {
  const admin = await adminPage('settings.read');
  if (!admin) return <NoAccess />;
  const settings = readSettings(admin.db);
  const write = can(admin.role, 'settings.write');
  const switches = [
    {
      key: 'registrationsOpen',
      title: 'New sign-ups',
      on: settings.registrationsOpen,
      describe: 'New accounts (email sign-up and first social sign-in). Existing accounts always sign in.',
    },
    {
      key: 'serverProcessingEnabled',
      title: 'Server processing',
      on: settings.serverProcessingEnabled,
      describe:
        'Conversions and processing that run on the server. Browser tools keep working when this is off.',
    },
  ] as const;
  return (
    <>
      <PageHeader
        title="Settings"
        intro="Site switches stored in the database and enforced by the server. Secrets (API keys, passwords) are not here: they live only in the server .env."
      />
      <div className="grid gap-3 lg:grid-cols-2">
        {switches.map((s) => (
          <Card key={s.key} title={s.title}>
            <p className="mb-3 text-body-sm text-on-surface-variant">{s.describe}</p>
            <div className="flex items-center gap-3">
              {s.on ? <Badge tone="ok">On</Badge> : <Badge tone="bad">Off</Badge>}
              {write && (
                <ActionButton
                  endpoint={ENDPOINT}
                  body={{ key: s.key, value: !s.on }}
                  label={s.on ? 'Switch off' : 'Switch on'}
                  confirm={`${s.on ? 'Switch off' : 'Switch on'} “${s.title}” on the live site?`}
                  tone={s.on ? 'danger' : 'primary'}
                />
              )}
            </div>
          </Card>
        ))}
        <Card title="Operational notice" className="lg:col-span-2">
          <p className="mb-3 text-body-sm text-on-surface-variant">
            A short message shown at the top of every tool page (for example planned maintenance). Leave empty
            to hide it.
          </p>
          {write ? (
            <ActionForm
              endpoint={ENDPOINT}
              base={{ key: 'notice' }}
              submit="Save notice"
              confirm="Publish this notice on every tool page?"
              fields={[
                { name: 'value', label: 'Notice', type: 'textarea', defaultValue: settings.notice ?? '' },
              ]}
            />
          ) : (
            <p className="text-body-sm">{settings.notice ?? 'No notice.'}</p>
          )}
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">
        AI switches and the AI fair-use cap are on the AI &amp; APIs page; tool maintenance is on the PDF
        Tools page.
      </p>
    </>
  );
}
