import Link from '@/i18n/Link';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { getAdminText } from '@/features/admin/i18n';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { fmt } from '@/i18n/format';
import { ADMIN_ROLES, can, ROLE_PERMISSIONS } from '@/services/admin/rbac';
import { listMembers } from '@/services/admin/team';

const ENDPOINT = '/api/admin/team';

export default async function AdminTeam() {
  const admin = await adminPage('team.read');
  if (!admin) return <NoAccess />;
  const { t, a, f } = await getAdminText('admin-system');
  const members = listMembers(admin.db);
  const write = can(admin.role, 'team.write');
  return (
    <>
      <PageHeader title={t.team.title} intro={t.team.intro} />
      <Card title={t.team.members} className="mb-4">
        <Table head={t.team.head}>
          {members.map((m) => (
            <tr key={m.userId}>
              <Td>
                <Link href={`/admin/users/${m.userId}`} className="text-primary hover:underline">
                  <bdi>{m.email}</bdi>
                </Link>
              </Td>
              <Td>{a.roles[m.role]}</Td>
              <Td>
                {m.status === 'active' ? (
                  <Badge tone="ok">{t.team.active}</Badge>
                ) : (
                  <Badge tone="bad">{t.team.disabledStatus}</Badge>
                )}
              </Td>
              <Td>
                {m.twoFactorEnabled ? t.team.twoFactorOn : <Badge tone="warn">{t.team.twoFactorOff}</Badge>}
              </Td>
              <Td className="whitespace-nowrap">{f.date(m.createdAt)}</Td>
              <Td className="whitespace-nowrap">{f.date(m.lastActiveAt)}</Td>
              <Td>
                {write && m.userId !== admin.userId && (
                  <span className="flex flex-wrap gap-1">
                    {m.status === 'active' ? (
                      <ActionButton
                        endpoint={ENDPOINT}
                        body={{ action: 'disable', userId: m.userId }}
                        label={t.team.disable}
                        confirm={fmt(t.team.confirmDisable, { email: m.email })}
                        tone="danger"
                      />
                    ) : (
                      <ActionButton
                        endpoint={ENDPOINT}
                        body={{ action: 'enable', userId: m.userId }}
                        label={t.team.enable}
                        confirm={fmt(t.team.confirmEnable, { email: m.email })}
                      />
                    )}
                    <ActionButton
                      endpoint={ENDPOINT}
                      body={{ action: 'remove', userId: m.userId }}
                      label={t.team.remove}
                      confirm={fmt(t.team.confirmRemove, { email: m.email })}
                      tone="danger"
                    />
                  </span>
                )}
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
      {write && (
        <Card title={t.team.grantTitle} className="mb-4">
          <ActionForm
            endpoint={ENDPOINT}
            base={{ action: 'grant' }}
            submit={t.team.grantSubmit}
            confirm={t.team.grantConfirm}
            fields={[
              { name: 'email', label: t.team.accountEmail, type: 'email', required: true },
              {
                name: 'role',
                label: t.team.role,
                type: 'select',
                defaultValue: 'READ_ONLY_ANALYST',
                options: ADMIN_ROLES.map((r) => ({ value: r, label: a.roles[r] })),
              },
            ]}
          />
        </Card>
      )}
      <Card title={t.team.rolesTitle}>
        <Table head={t.team.rolesHead}>
          {ADMIN_ROLES.map((r) => (
            <tr key={r}>
              <Td className="whitespace-nowrap">{a.roles[r]}</Td>
              <Td className="font-mono text-label-sm">
                <bdi>{ROLE_PERMISSIONS[r].join(' · ')}</bdi>
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
