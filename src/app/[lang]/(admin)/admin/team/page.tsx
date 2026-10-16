import Link from '@/i18n/Link';
import { ActionButton, ActionForm } from '@/features/admin/AdminActions';
import { adminPage } from '@/features/admin/server';
import { Badge, Card, fmtDate, NoAccess, PageHeader, Table, Td } from '@/features/admin/ui';
import { ADMIN_ROLES, can, ROLE_LABELS, ROLE_PERMISSIONS } from '@/services/admin/rbac';
import { listMembers } from '@/services/admin/team';

const ENDPOINT = '/api/admin/team';

export default async function AdminTeam() {
  const admin = await adminPage('team.read');
  if (!admin) return <NoAccess />;
  const members = listMembers(admin.db);
  const write = can(admin.role, 'team.write');
  return (
    <>
      <PageHeader
        title="Admin team"
        intro="Access is granted to an existing account with a confirmed email. Every admin must turn on two-factor sign-in before the dashboard opens for them. Nobody can change their own access, and the last Super Admin cannot be removed."
      />
      <Card title="Members" className="mb-4">
        <Table head={['Account', 'Role', 'Status', '2FA', 'Since', 'Last activity', '']}>
          {members.map((m) => (
            <tr key={m.userId}>
              <Td>
                <Link href={`/admin/users/${m.userId}`} className="text-primary hover:underline">
                  {m.email}
                </Link>
              </Td>
              <Td>{ROLE_LABELS[m.role]}</Td>
              <Td>
                {m.status === 'active' ? <Badge tone="ok">Active</Badge> : <Badge tone="bad">Disabled</Badge>}
              </Td>
              <Td>{m.twoFactorEnabled ? 'On' : <Badge tone="warn">Off — no access</Badge>}</Td>
              <Td className="whitespace-nowrap">{fmtDate(m.createdAt)}</Td>
              <Td className="whitespace-nowrap">{fmtDate(m.lastActiveAt)}</Td>
              <Td>
                {write && m.userId !== admin.userId && (
                  <span className="flex flex-wrap gap-1">
                    {m.status === 'active' ? (
                      <ActionButton
                        endpoint={ENDPOINT}
                        body={{ action: 'disable', userId: m.userId }}
                        label="Disable"
                        confirm={`Disable admin access for ${m.email} and sign them out everywhere?`}
                        tone="danger"
                      />
                    ) : (
                      <ActionButton
                        endpoint={ENDPOINT}
                        body={{ action: 'enable', userId: m.userId }}
                        label="Enable"
                        confirm={`Give ${m.email} admin access again?`}
                      />
                    )}
                    <ActionButton
                      endpoint={ENDPOINT}
                      body={{ action: 'remove', userId: m.userId }}
                      label="Remove"
                      confirm={`Remove ${m.email} from the admin team? Their customer account stays.`}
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
        <Card title="Grant or change a role" className="mb-4">
          <ActionForm
            endpoint={ENDPOINT}
            base={{ action: 'grant' }}
            submit="Grant role"
            confirm="Give this account admin access with the selected role?"
            fields={[
              { name: 'email', label: 'Account email', type: 'email', required: true },
              {
                name: 'role',
                label: 'Role',
                type: 'select',
                defaultValue: 'READ_ONLY_ANALYST',
                options: ADMIN_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })),
              },
            ]}
          />
        </Card>
      )}
      <Card title="What each role can do">
        <Table head={['Role', 'Permissions']}>
          {ADMIN_ROLES.map((r) => (
            <tr key={r}>
              <Td className="whitespace-nowrap">{ROLE_LABELS[r]}</Td>
              <Td className="font-mono text-label-sm">{ROLE_PERMISSIONS[r].join(' · ')}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
