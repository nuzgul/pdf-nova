import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader } from '@/features/admin/ui';
import { fmt } from '@/i18n/format';
import { can } from '@/services/admin/rbac';
import { readSettings } from '@/services/admin/settings';

const ENDPOINT = '/api/admin/settings';

export default async function AdminSettings() {
  const admin = await adminPage('settings.read');
  if (!admin) return <NoAccess />;
  const { t } = await getAdminText('admin-system');
  const settings = readSettings(admin.db);
  const write = can(admin.role, 'settings.write');
  const switches = [
    {
      key: 'registrationsOpen',
      title: t.settings.signups.title,
      on: settings.registrationsOpen,
      describe: t.settings.signups.describe,
    },
    {
      key: 'serverProcessingEnabled',
      title: t.settings.serverProcessing.title,
      on: settings.serverProcessingEnabled,
      describe: t.settings.serverProcessing.describe,
    },
  ] as const;
  return (
    <>
      <PageHeader title={t.settings.title} intro={t.settings.intro} />
      <div className="grid gap-3 lg:grid-cols-2">
        {switches.map((s) => (
          <Card key={s.key} title={s.title}>
            <p className="mb-3 text-body-sm text-on-surface-variant">{s.describe}</p>
            <div className="flex items-center gap-3">
              {s.on ? <Badge tone="ok">{t.settings.on}</Badge> : <Badge tone="bad">{t.settings.off}</Badge>}
              {write && (
                <ActionButton
                  endpoint={ENDPOINT}
                  body={{ key: s.key, value: !s.on }}
                  label={s.on ? t.settings.switchOff : t.settings.switchOn}
                  confirm={fmt(s.on ? t.settings.confirmOff : t.settings.confirmOn, { title: s.title })}
                  tone={s.on ? 'danger' : 'primary'}
                />
              )}
            </div>
          </Card>
        ))}
        <Card title={t.settings.notice.title} className="lg:col-span-2">
          <p className="mb-3 text-body-sm text-on-surface-variant">{t.settings.notice.describe}</p>
          {write ? (
            <ActionForm
              endpoint={ENDPOINT}
              base={{ key: 'notice' }}
              submit={t.settings.notice.submit}
              confirm={t.settings.notice.confirm}
              fields={[
                {
                  name: 'value',
                  label: t.settings.notice.label,
                  type: 'textarea',
                  defaultValue: settings.notice ?? '',
                },
              ]}
            />
          ) : (
            <p className="text-body-sm">{settings.notice ?? t.settings.notice.none}</p>
          )}
        </Card>
      </div>
      <p className="mt-4 text-label-sm text-on-surface-variant">{t.settings.footer}</p>
    </>
  );
}
